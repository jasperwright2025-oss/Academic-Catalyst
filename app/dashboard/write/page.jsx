"use client";

import Markdown from "@/components/app/Markdown";

import { useCallback, useEffect, useRef, useState } from "react";
import { cardAvailable, selarLink } from "@/lib/payments/selar";
import { useRouter } from "next/navigation";
import {
  generateDocument,
  waitForJob,
  getActiveJob,
  isJobInProgress,
  getBillingStatus,
  listDocuments,
  getDocument,
  deleteDocument,
  unlockDocument,
  startCheckout,
  startUsdtPayment,
  getUsdtPaymentStatus,
  startMomoPayment,
  submitMomoTransaction,
  getMomoPaymentStatus,
  verifyPesapalPayment,
  recordDocumentEvent,
  logout,
  isUnauthorized,
  isPaywall,
  isRateLimited,
  PAYWALL_OFFERS,
  listProjects,
  trackWhatsappClick,
} from "@/lib/api/client";
import { whatsappHref } from "@/lib/site/content";
import FileUpload from "@/components/app/FileUpload";
import ReportLink from "@/components/app/ReportLink";
import { splitClarity } from "@/lib/documents/clarity";
import CoverDetailsPanel from "@/components/CoverDetailsPanel";
import DissertationNextStep from "@/components/app/DissertationNextStep";
import { PRODUCTS, singleProductKey } from "@/lib/payments/catalog";
import { LEVELS, DEFAULT_LEVEL, LEVEL_LABELS, WORD_ALLOWANCE, KIND_FOR_ACTION } from "@/lib/payments/levels";

// ---------------------------------------------------------------------------
// Configuration
// ---------------------------------------------------------------------------
// Card payments (Pesapal) stay hidden until you are approved.
// To show them: in Vercel add NEXT_PUBLIC_SHOW_CARD_PAYMENTS = true, then redeploy.
const SHOW_CARD_PAYMENTS = process.env.NEXT_PUBLIC_SHOW_CARD_PAYMENTS === "true";

const PAGE_SIZE = 10;
const MAX_INPUT_BYTES = 400 * 1024; // keep in step with the limit in /api/generate

const ACTIONS = [
  {
    value: "generate_proposal",
    label: "Research Proposal",
    description: "A full, well-structured proposal with literature review, methodology, ethics, timeline, references and ready-to-use data tools.",
    paywall: "tier_1",
  },
  {
    value: "improve_draft",
    label: "Review or complete my draft",
    description: "Upload a proposal you are supervising, with the author's permission, or one you have started. Get a detailed supervisor-style review, or have the missing sections of your own draft written around your text.",
    paywall: "tier_1",
  },
  {
    value: "simulate_data",
    label: "Practice Data Pack",
    description: "A 12-part pack of clearly labelled practice data, with a guide to running the same analysis on your real data. Not for submission.",
    paywall: "tier_2_data",
  },
  {
    value: "compile_dissertation",
    label: "Dissertation Draft Report",
    description: "A structured 5 to 6 chapter draft from your proposal and data, with notes on where your own input must go.",
    paywall: "tier_3_dissertation",
  },
];

const DOC_TYPE_LABELS = {
  proposal: "Proposal",
  field_data: "Field data",
  dissertation: "Dissertation",
};

// Prices come from the server catalog (lib/payments/catalog.js); the server charges from it too.
const KIND_NAMES = {
  proposal: "Research Proposal",
  simulation: "Practice Data Pack",
  dissertation: "Dissertation Draft Report",
};
const KIND_FOR_TARGET = { tier_1: "proposal", tier_2_data: "simulation", tier_3_dissertation: "dissertation" };

// The single purchase of one kind of document at one academic level.
function singleOffer(kind, level) {
  const key = singleProductKey(kind, level);
  const cap = WORD_ALLOWANCE[kind]?.[level];
  return {
    key,
    name: KIND_NAMES[kind],
    price: PRODUCTS[key].amount,
    blurb: cap
      ? `Up to ${cap.toLocaleString("en-GB")} words in the main body.`
      : "One practice dataset sized for this level, with a guide to analysing your real data.",
  };
}

const MONTHLY_PLANS = [
  { key: "proposal_architect", name: "Proposal Architect", price: PRODUCTS.proposal_architect.amount, blurb: "5 proposals or draft reviews every month, at any level." },
  { key: "data_suite", name: "Data Suite", price: PRODUCTS.data_suite.amount, blurb: "5 proposals or draft reviews at any level, plus Practice Data Packs." },
  { key: "consultant_enterprise", name: "Consultant Enterprise", price: PRODUCTS.consultant_enterprise.amount, blurb: "20 proposals or draft reviews, 3 dissertation drafts a month and practice data, at any level." },
];

// Whether the user can get a document of this kind and level without paying again.
// A credit covers its own level and any lower level; plan credits cover every level.
const CREDIT_KEY = { proposal: "proposals", dissertation: "dissertations", simulation: "data_simulations" };
function hasCreditFor(credits, kind, level) {
  const c = credits?.[CREDIT_KEY[kind]];
  if (!c) return false;
  if (c.unlimited || c.included_in_plan) return true;
  const b = c.by_level;
  if (!b) return c.remaining > 0;
  const from = Math.max(0, LEVELS.indexOf(level));
  return b.general > 0 || LEVELS.slice(from).some((l) => b[l] > 0);
}

// Monthly allotments, used only to scale the credit gauges.
const ALLOTMENT = {
  proposals: { proposal_architect: 5, data_suite: 5, consultant_enterprise: 20 },
  dissertations: { consultant_enterprise: 3 },
};

const BANNER_STYLES = {
  info: "border-sky-200 bg-sky-50 text-sky-800",
  success: "border-emerald-200 bg-emerald-50 text-emerald-800",
  warning: "border-amber-200 bg-amber-50 text-amber-800",
};

const fieldClass =
  "mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-brand focus:ring-2 focus:ring-[#BFE0D6] disabled:opacity-60";

// ---------------------------------------------------------------------------
// Small helpers
// ---------------------------------------------------------------------------
function formatDate(value) {
  if (!value) return "";
  return new Date(value).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

// Downloads the formatted Word (.docx) version of a document. The server records the download.
function downloadWord(documentId, part = "document") {
  if (!documentId) return;
  const query = part === "clarity" ? "?part=clarity" : "";
  window.location.href = `/api/documents/${encodeURIComponent(documentId)}/export${query}`;
}

function downloadText(filename, text) {
  const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

function fileSlug(text) {
  return (
    (text || "document")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60) || "document"
  );
}

function useEscape(handler) {
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && handler();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [handler]);
}

// ---------------------------------------------------------------------------
// Credit gauge
// ---------------------------------------------------------------------------
function CreditGauge({ label, remaining, max, unlimited, unlimitedLabel = "Unlimited", note }) {
  const pct = unlimited
    ? 100
    : Math.min(100, Math.round((remaining / Math.max(max, remaining, 1)) * 100));
  const barColor = unlimited ? "bg-emerald-500" : remaining > 0 ? "bg-brand" : "bg-slate-300";

  return (
    <div>
      <div className="flex items-baseline justify-between">
        <span className="text-sm font-medium text-slate-700">{label}</span>
        <span className="text-sm font-semibold text-slate-900">
          {unlimited ? unlimitedLabel : remaining}
        </span>
      </div>
      <div
        className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-100"
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pct}
      >
        <div className={`h-full rounded-full transition-all ${barColor}`} style={{ width: `${pct}%` }} />
      </div>
      {note && <p className="mt-1 text-xs text-slate-500">{note}</p>}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Direct USDT payment: shows the address and the exact amount, then waits for the transfer
// ---------------------------------------------------------------------------
function UsdtPaymentPanel({ order, onPaid, onBack, onClose, onUnauthorized }) {
  const [state, setState] = useState("waiting"); // waiting | awaiting_review | expired | failed
  const [checking, setChecking] = useState(false);
  const [copied, setCopied] = useState("");
  const [secondsLeft, setSecondsLeft] = useState(() =>
    Math.max(0, Math.round((new Date(order.expires_at).getTime() - Date.now()) / 1000))
  );

  useEscape(onClose);

  // Counts down the time left for this order.
  useEffect(() => {
    const timer = setInterval(() => setSecondsLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(timer);
  }, []);

  // Checks for the payment every few seconds until it arrives.
  useEffect(() => {
    let active = true;
    let timer;
    const poll = async () => {
      try {
        const res = await getUsdtPaymentStatus(order.tx_ref);
        if (!active) return;
        if (res.state === "paid") {
          onPaid();
          return;
        }
        if (res.state === "expired" || res.state === "failed") {
          setState(res.state);
          return;
        }
        if (res.state === "awaiting_review") setState("awaiting_review");
      } catch (err) {
        if (!active) return;
        if (isUnauthorized(err)) {
          onUnauthorized();
          return;
        }
      }
      timer = setTimeout(poll, 8000);
    };
    timer = setTimeout(poll, 4000);
    return () => {
      active = false;
      clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [order.tx_ref]);

  async function checkNow() {
    if (checking) return;
    setChecking(true);
    try {
      const res = await getUsdtPaymentStatus(order.tx_ref);
      if (res.state === "paid") onPaid();
      else if (["awaiting_review", "expired", "failed"].includes(res.state)) setState(res.state);
    } catch (err) {
      if (isUnauthorized(err)) onUnauthorized();
    } finally {
      setChecking(false);
    }
  }

  async function copy(label, value) {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(label);
      setTimeout(() => setCopied(""), 2000);
    } catch {
      // The value is on screen, so it can still be copied by hand.
    }
  }

  const minutes = Math.floor(secondsLeft / 60);
  const seconds = String(secondsLeft % 60).padStart(2, "0");

  const row = (label, value, copyKey) => (
    <div className="rounded-lg border border-slate-200 p-3">
      <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</p>
      <div className="mt-1 flex items-center justify-between gap-3">
        <p className="break-all font-mono text-sm font-semibold text-slate-900">{value}</p>
        {copyKey && (
          <button
            type="button"
            onClick={() => copy(copyKey, value)}
            className="shrink-0 rounded-md border border-slate-300 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            {copied === copyKey ? "Copied" : "Copy"}
          </button>
        )}
      </div>
    </div>
  );

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 sm:items-center sm:p-4" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="usdt-title"
        className="max-h-[92vh] w-full overflow-y-auto rounded-t-2xl bg-white p-6 shadow-2xl sm:max-w-lg sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="usdt-title" className="text-xl font-semibold text-slate-900">
              Pay {order.amount} USDT
            </h2>
            <p className="mt-1 text-sm text-slate-600">{order.product?.name}</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100">
            ✕
          </button>
        </div>

        <div className="mt-5 space-y-3">
          {row("Network", "TRON (TRC20)", null)}
          {row("Send to this address", order.address, "address")}
          {row("Exact amount (USDT)", order.amount, "amount")}
        </div>

        <p className="mt-4 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-900">
          Send exactly {order.amount} USDT on the TRON (TRC20) network. Your payment is recognised by this exact
          amount. Any other network (such as BEP20 or ERC20) or a different amount will not be recognised, and money
          sent that way cannot be recovered. If you pay from an exchange, add its withdrawal fee on top so that
          exactly {order.amount} USDT arrives.{" "}
          <a href="/pay-with-usdt" target="_blank" rel="noopener noreferrer" className="font-semibold underline">
            New to USDT? Step-by-step guide
          </a>
        </p>

        <div aria-live="polite" className="mt-4">
          {state === "waiting" && (
            <div className="rounded-lg bg-mint px-3 py-3 text-sm text-brand-dark">
              <p className="font-semibold">Waiting for your payment...</p>
              <p className="mt-1 text-xs">
                This page checks automatically. Once the transfer is confirmed, usually within a few minutes, a person
                approves it and your credits appear. Time left for this order: {minutes}:{seconds}.
              </p>
            </div>
          )}
          {state === "awaiting_review" && (
            <div className="rounded-lg bg-mint px-3 py-3 text-sm text-brand-dark">
              <p className="font-semibold">Payment received. Thank you.</p>
              <p className="mt-1 text-xs">
                A person now approves it, usually within a few hours. You can close this page: your credits will appear
                in your account. Please do not pay again.
              </p>
            </div>
          )}
          {["expired", "failed"].includes(state) && (
            <p role="alert" className="rounded-lg bg-red-50 px-3 py-3 text-sm text-red-700">
              {state === "expired"
                ? "This order has expired. If you already sent the payment, contact support and include your transaction ID. Otherwise, go back and start a new order."
                : "This order could not be completed. Please go back and start a new order."}
            </p>
          )}
        </div>

        <div className="mt-5 flex flex-wrap justify-end gap-2">
          <button
            type="button"
            onClick={onBack}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Back to options
          </button>
          {state === "waiting" && (
            <button
              type="button"
              onClick={checkNow}
              disabled={checking}
              className="rounded-lg bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-60"
            >
              {checking ? "Checking..." : "I have paid, check now"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Card through Selar: pay on the Selar page, then enter the Selar order number (confirmed by us)
// ---------------------------------------------------------------------------
function SelarPaymentPanel({ product, onPaid, onBack, onClose, onUnauthorized }) {
  const [order, setOrder] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [orderNo, setOrderNo] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [state, setState] = useState("awaiting_review");

  useEscape(onClose);

  async function start() {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      const res = await startMomoPayment(product.key, "card");
      setOrder(res);
      if (res.card_url) window.open(res.card_url, "_blank", "noopener");
    } catch (err) {
      if (isUnauthorized(err)) {
        onUnauthorized();
        return;
      }
      setError(err.message || "Could not start the payment. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      await submitMomoTransaction(order.tx_ref, orderNo.trim());
      setSubmitted(true);
    } catch (err) {
      if (isUnauthorized(err)) {
        onUnauthorized();
        return;
      }
      setError(err.message || "Could not submit the order number. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    if (!submitted || !order) return;
    let active = true;
    let timer;
    const poll = async () => {
      try {
        const res = await getMomoPaymentStatus(order.tx_ref);
        if (!active) return;
        if (res.state === "paid") {
          onPaid();
          return;
        }
        if (res.state === "rejected" || res.state === "failed") {
          setState(res.state);
          return;
        }
      } catch (err) {
        if (!active) return;
        if (isUnauthorized(err)) {
          onUnauthorized();
          return;
        }
      }
      timer = setTimeout(poll, 15000);
    };
    timer = setTimeout(poll, 15000);
    return () => {
      active = false;
      clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [submitted, order?.tx_ref]);

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 sm:items-center sm:p-4" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="card-title"
        className="max-h-[92vh] w-full overflow-y-auto rounded-t-2xl bg-white p-6 shadow-2xl sm:max-w-lg sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="card-title" className="text-xl font-semibold text-slate-900">
              Pay by card
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              {product.name}: ${product.price}
            </p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100">
            ✕
          </button>
        </div>

        {!order && (
          <div className="mt-5 space-y-3 text-sm text-slate-700">
            <p>
              Card payments are taken securely by Selar, our card payment partner, in US dollars. The Selar page opens in a new tab.
              Pay there, then come back here and enter the order number from Selar&apos;s receipt.
            </p>
            <button
              type="button"
              onClick={start}
              disabled={busy}
              className="w-full rounded-lg bg-brand px-4 py-3 text-sm font-semibold text-white hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-60"
            >
              {busy ? "Opening..." : "Open the Selar payment page"}
            </button>
          </div>
        )}

        {order && !submitted && (
          <form onSubmit={submit} className="mt-5 space-y-3">
            <p className="text-sm text-slate-700">
              If the Selar page did not open,{" "}
              <a href={order.card_url || selarLink(product.key)} target="_blank" rel="noopener noreferrer" className="font-medium text-brand underline">
                open it here
              </a>
              . After paying, enter the order or reference number from Selar&apos;s receipt email.
            </p>
            <div>
              <label htmlFor="selar_order" className="block text-sm font-medium text-slate-700">
                Selar order number
              </label>
              <input
                id="selar_order"
                type="text"
                value={orderNo}
                onChange={(e) => setOrderNo(e.target.value)}
                disabled={busy}
                autoComplete="off"
                className={fieldClass}
              />
            </div>
            {error && (
              <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
                {error}
              </p>
            )}
            <button
              type="submit"
              disabled={busy || !orderNo.trim()}
              className="w-full rounded-lg bg-brand px-4 py-3 text-sm font-semibold text-white hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-60"
            >
              {busy ? "Submitting..." : "I have paid, submit order number"}
            </button>
          </form>
        )}

        {order && submitted && (
          <div aria-live="polite" className="mt-5">
            {state === "awaiting_review" ? (
              <div className="rounded-lg bg-mint px-3 py-3 text-sm text-brand-dark">
                <p className="font-semibold">Thank you. We are confirming your payment.</p>
                <p className="mt-1 text-xs">
                  Card payments through Selar are confirmed by a person, so this can take some time. You can close this window.
                  Your credits appear on your dashboard as soon as the payment is approved.
                </p>
              </div>
            ) : (
              <p role="alert" className="rounded-lg bg-red-50 px-3 py-3 text-sm text-red-700">
                We could not confirm this payment. If you did pay, please contact support and include your Selar order number.
              </p>
            )}
          </div>
        )}

        {error && !order && (
          <p role="alert" className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </p>
        )}

        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={submitted ? onClose : onBack}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            {submitted ? "Close" : "Back to options"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Mobile money (MTN or Airtel): send the amount, then enter the transaction ID
// ---------------------------------------------------------------------------
function MomoPaymentPanel({ product, onPaid, onBack, onClose, onUnauthorized }) {
  const [order, setOrder] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [txId, setTxId] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [state, setState] = useState("awaiting_review"); // awaiting_review | rejected | failed
  const [copied, setCopied] = useState("");

  useEscape(onClose);

  async function choose(network) {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      setOrder(await startMomoPayment(product.key, network));
    } catch (err) {
      if (isUnauthorized(err)) {
        onUnauthorized();
        return;
      }
      setError(err.message || "Could not start the payment. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      await submitMomoTransaction(order.tx_ref, txId.trim());
      setSubmitted(true);
    } catch (err) {
      if (isUnauthorized(err)) {
        onUnauthorized();
        return;
      }
      setError(err.message || "Could not submit the transaction ID. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  // After the transaction ID is sent, wait for the owner to approve it.
  useEffect(() => {
    if (!submitted || !order) return;
    let active = true;
    let timer;
    const poll = async () => {
      try {
        const res = await getMomoPaymentStatus(order.tx_ref);
        if (!active) return;
        if (res.state === "paid") {
          onPaid();
          return;
        }
        if (res.state === "rejected" || res.state === "failed") {
          setState(res.state);
          return;
        }
      } catch (err) {
        if (!active) return;
        if (isUnauthorized(err)) {
          onUnauthorized();
          return;
        }
      }
      timer = setTimeout(poll, 15000);
    };
    timer = setTimeout(poll, 15000);
    return () => {
      active = false;
      clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [submitted, order?.tx_ref]);

  async function copy(label, value) {
    try {
      await navigator.clipboard.writeText(String(value));
      setCopied(label);
      setTimeout(() => setCopied(""), 2000);
    } catch {
      // The value is on screen, so it can still be copied by hand.
    }
  }

  const networkLabel = order?.network === "mtn" ? "MTN Mobile Money" : "Airtel Money";
  const amountText = order ? Number(order.amount_ugx).toLocaleString("en-US") : "";

  const row = (label, value, copyKey) => (
    <div className="rounded-lg border border-slate-200 p-3">
      <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</p>
      <div className="mt-1 flex items-center justify-between gap-3">
        <p className="break-all text-sm font-semibold text-slate-900">{value}</p>
        {copyKey && (
          <button
            type="button"
            onClick={() => copy(copyKey, copyKey === "amount" ? order.amount_ugx : value)}
            className="shrink-0 rounded-md border border-slate-300 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            {copied === copyKey ? "Copied" : "Copy"}
          </button>
        )}
      </div>
    </div>
  );

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 sm:items-center sm:p-4" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="momo-title"
        className="max-h-[92vh] w-full overflow-y-auto rounded-t-2xl bg-white p-6 shadow-2xl sm:max-w-lg sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="momo-title" className="text-xl font-semibold text-slate-900">
              Pay with mobile money
            </h2>
            <p className="mt-1 text-sm text-slate-600">{product.name}</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100">
            ✕
          </button>
        </div>

        {/* Step 1: choose the network */}
        {!order && (
          <div className="mt-5">
            <p className="text-sm font-medium text-slate-700">Which network will you pay from?</p>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {[
                ["mtn", "MTN Mobile Money"],
                ["airtel", "Airtel Money"],
              ].map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => choose(id)}
                  disabled={busy}
                  className="rounded-xl border border-slate-200 p-4 text-left text-sm font-semibold text-slate-900 transition hover:border-brand hover:bg-mint disabled:opacity-60"
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 2: send the money and enter the transaction ID */}
        {order && !submitted && (
          <form onSubmit={submit} className="mt-5 space-y-3">
            <p className="text-sm text-slate-700">
              Open {networkLabel} on your phone and send exactly the amount below to this number.
            </p>
            {row("Send to", order.name ? `${order.number} (${order.name})` : order.number, "number")}
            {row("Exact amount (UGX)", amountText, "amount")}
            {row("Reference (type it in the reason or note box if your phone asks)", order.reference, "reference")}

            <div>
              <label htmlFor="momo_txid" className="block text-sm font-medium text-slate-700">
                Transaction ID from your confirmation message
              </label>
              <input
                id="momo_txid"
                type="text"
                value={txId}
                onChange={(e) => setTxId(e.target.value)}
                disabled={busy}
                autoComplete="off"
                className={fieldClass}
              />
            </div>

            {error && (
              <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={busy || !txId.trim()}
              className="w-full rounded-lg bg-brand px-4 py-3 text-sm font-semibold text-white hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-60"
            >
              {busy ? "Submitting..." : "I have paid, submit transaction ID"}
            </button>
          </form>
        )}

        {/* Step 3: waiting for approval */}
        {order && submitted && (
          <div aria-live="polite" className="mt-5">
            {state === "awaiting_review" ? (
              <div className="rounded-lg bg-mint px-3 py-3 text-sm text-brand-dark">
                <p className="font-semibold">Thank you. We are confirming your payment.</p>
                <p className="mt-1 text-xs">
                  Mobile money payments are confirmed by a person, so this can take some time. You can close this window.
                  Your credits appear on your dashboard as soon as the payment is approved.
                </p>
              </div>
            ) : (
              <p role="alert" className="rounded-lg bg-red-50 px-3 py-3 text-sm text-red-700">
                We could not confirm this payment. If you did send the money, please contact support and include your
                transaction ID.
              </p>
            )}
          </div>
        )}

        {error && !order && (
          <p role="alert" className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </p>
        )}

        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={submitted ? onClose : onBack}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            {submitted ? "Close" : "Back to options"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Example guide: an animated demo of the form being filled in, plus what to write in each box
// ---------------------------------------------------------------------------
const GUIDE_EXAMPLE = {
  topic:
    "Environmental factors influencing the behaviour of migratory birds across seasons and how this affects their reproductive cycles",
  institution: "Makerere University",
  background:
    "I am an assistant lecturer in the Faculty of Veterinary Medicine at Makerere University. I am preparing to mark students' papers, and one of the participants has done research on the migratory behaviour of birds and how this affects their reproductive cycles. I have not had much preparation in this area. I am seeking clarity on the research topic, the study objectives, the research questions and the literature review, so that I have a better perspective before I meet the students.",
};

function PenIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="ml-1 inline h-4 w-4 animate-pulse align-text-bottom text-brand"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
    </svg>
  );
}

function ExampleGuide({ onClose }) {
  const [typed, setTyped] = useState({ topic: "", institution: "", background: "" });
  const [activeField, setActiveField] = useState("topic");
  const [run, setRun] = useState(0);

  useEscape(onClose);

  useEffect(() => {
    const reduceMotion =
      typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    // People who prefer less motion see the finished example straight away.
    if (reduceMotion) {
      setTyped({ ...GUIDE_EXAMPLE });
      setActiveField(null);
      return undefined;
    }

    const order = ["topic", "institution", "background"];
    let cancelled = false;
    let timer;
    let fieldIndex = 0;
    let charIndex = 0;
    setTyped({ topic: "", institution: "", background: "" });

    const step = () => {
      if (cancelled) return;
      const key = order[fieldIndex];
      if (!key) {
        setActiveField(null);
        return;
      }
      setActiveField(key);
      const text = GUIDE_EXAMPLE[key];
      charIndex = Math.min(text.length, charIndex + 3);
      setTyped((prev) => ({ ...prev, [key]: text.slice(0, charIndex) }));
      if (charIndex >= text.length) {
        fieldIndex += 1;
        charIndex = 0;
        timer = setTimeout(step, 700);
      } else {
        timer = setTimeout(step, 28);
      }
    };

    timer = setTimeout(step, 500);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [run]);

  const box = (key, label, extra = "") => (
    <div>
      <p className="text-xs font-medium text-slate-600">{label}</p>
      <div
        className={`mt-1 min-h-[2.5rem] rounded-lg border px-3 py-2 text-sm text-slate-900 ${extra} ${
          activeField === key ? "border-brand ring-2 ring-[#BFE0D6]" : "border-slate-300"
        }`}
      >
        {typed[key]}
        {activeField === key && <PenIcon />}
      </div>
    </div>
  );

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 sm:items-center sm:p-4" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="guide-title"
        className="max-h-[92vh] w-full overflow-y-auto rounded-t-2xl bg-white p-6 shadow-2xl sm:max-w-2xl sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="guide-title" className="text-xl font-semibold text-slate-900">
              How to fill in the form
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Watch an example being written. The more context you give, the more useful the result.
            </p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100">
            ✕
          </button>
        </div>

        <div className="mt-5 space-y-3 rounded-xl bg-slate-50 p-4" aria-label="Animated example of the form">
          {box("topic", "Research topic")}
          {box("institution", "Target institution")}
          {box("background", "Project background", "min-h-[8rem] leading-relaxed")}
        </div>
        <div className="mt-2 text-right">
          <button
            type="button"
            onClick={() => setRun((n) => n + 1)}
            className="text-xs font-medium text-brand hover:underline"
          >
            Watch again
          </button>
        </div>

        <div className="mt-4 space-y-3 text-sm text-slate-700">
          <p>
            <span className="font-semibold text-slate-900">Research topic.</span> One sentence that says what is being
            studied. Add the setting or the group of people if you can.
          </p>
          <p>
            <span className="font-semibold text-slate-900">Target institution.</span> The university or organisation
            whose format and referencing style the document should follow.
          </p>
          <p>
            <span className="font-semibold text-slate-900">Project background.</span> Tell us who you are, why you need
            this, what you already know, and exactly where you need clarity, for example the objectives, the research
            questions, the literature or the method. A few sentences or a few short paragraphs is plenty.
          </p>
          <p className="rounded-lg bg-mint px-3 py-2 text-xs text-brand-dark">
            Tips: say what the document is for (a pilot study, an instrument test, a marking scheme, a viability study),
            and keep out names or personal details of research participants.
          </p>
        </div>

        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-dark"
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Clarity note: a plain-language companion, shown apart from the document
// ---------------------------------------------------------------------------
function ReferenceCheckNote({ note }) {
  const [copied, setCopied] = useState(false);
  if (!note) return null;

  async function copy() {
    try {
      await navigator.clipboard.writeText(note);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // The note is on screen, so it can still be copied by hand.
    }
  }

  return (
    <div className="mt-4 rounded-xl border border-sky-200 bg-sky-50 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="text-sm font-semibold text-sky-900">Reference check (for you, not for submission)</h4>
        <button
          type="button"
          onClick={copy}
          className="rounded-md border border-sky-300 bg-white px-2.5 py-1 text-xs font-medium text-sky-900 hover:bg-sky-100"
        >
          {copied ? "Copied" : "Copy note"}
        </button>
      </div>
      <p className="mt-1 text-xs text-sky-800">
        What was checked about the references, and any entries to confirm by hand before you submit. It is not part
        of the document and is left out of the Word download.
      </p>
      <div className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-slate-800">{note}</div>
    </div>
  );
}

function ClarityNote({ note }) {
  const [copied, setCopied] = useState(false);
  if (!note) return null;

  async function copy() {
    try {
      await navigator.clipboard.writeText(note);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // The note is on screen, so it can still be copied by hand.
    }
  }

  return (
    <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h4 className="text-sm font-semibold text-amber-900">Clarity note for you</h4>
        <button
          type="button"
          onClick={copy}
          className="rounded-md border border-amber-300 bg-white px-2.5 py-1 text-xs font-medium text-amber-900 hover:bg-amber-100"
        >
          {copied ? "Copied" : "Copy note"}
        </button>
      </div>
      <p className="mt-1 text-xs text-amber-800">
        A plain-language companion to help you understand the document. It is not part of the document, and it is left
        out when you download, copy or print the document.
      </p>
      <div className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-slate-800">{note}</div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Paywall modal (tabs: pay once / monthly plans; methods: cards + mobile money, crypto)
// ---------------------------------------------------------------------------
// Launch offer: half price on a first single purchase while places last (server decides the charge).
function launchPriceUsd(price) {
  return Math.round(price * 50) / 100;
}

function PaywallModal({ target, level, launchOffer, onClose, onUnauthorized, onPaid }) {
  const offerOn = Boolean(launchOffer?.eligible);
  const offer = target ? PAYWALL_OFFERS[target] : null;
  const [lvl, setLvl] = useState(LEVELS.includes(level) ? level : DEFAULT_LEVEL);
  const offerKind = target ? KIND_FOR_TARGET[target] : null;
  const highlighted = offer ? [singleProductKey(offerKind, lvl), offer.subscription] : [];
  const products = {
    once: ["proposal", "simulation", "dissertation"].map((k) => singleOffer(k, lvl)),
    monthly: MONTHLY_PLANS,
  };

  const [tab, setTab] = useState("once");
  const [method, setMethod] = useState(SHOW_CARD_PAYMENTS ? "card" : "momo");
  const [busyKey, setBusyKey] = useState(null);
  const [error, setError] = useState("");
  const [usdtOrder, setUsdtOrder] = useState(null);
  const [momoProduct, setMomoProduct] = useState(null);
  const [cardProduct, setCardProduct] = useState(null);

  useEscape(onClose);

  // Card through Selar: single purchases only, once their Selar pages are listed.
  const selarOn = !SHOW_CARD_PAYMENTS && tab === "once" && products.once.some((p) => cardAvailable(p.key));
  const effectiveMethod = method === "selar" && !selarOn ? "momo" : method;

  async function pay(product) {
    if (busyKey) return;
    setError("");
    setBusyKey(product.key);
    try {
      if (effectiveMethod === "momo") {
        setMomoProduct(product);
        setBusyKey(null);
      } else if (effectiveMethod === "selar") {
        setCardProduct(product);
        setBusyKey(null);
      } else if (effectiveMethod === "crypto") {
        const order = await startUsdtPayment(product.key);
        setUsdtOrder({ ...order, product });
        setBusyKey(null);
      } else {
        await startCheckout(product.key);
      }
      // On success the browser navigates to the payment page.
    } catch (err) {
      if (isUnauthorized(err)) {
        onUnauthorized();
        return;
      }
      setError(err.message || "Could not start the payment. Please try again.");
      setBusyKey(null);
    }
  }

  const methodTile = (id, title, detail, disabled) => (
    <button
      type="button"
      role="radio"
      aria-checked={effectiveMethod === id}
      disabled={disabled}
      onClick={() => setMethod(id)}
      className={`rounded-xl border p-3 text-left transition ${
        effectiveMethod === id
          ? "border-brand bg-mint ring-2 ring-[#BFE0D6]"
          : "border-slate-200 bg-white hover:border-slate-300"
      } ${disabled ? "cursor-not-allowed opacity-50" : ""}`}
    >
      <span className="block text-sm font-semibold text-slate-900">{title}</span>
      <span className="mt-0.5 block text-xs text-slate-600">{detail}</span>
    </button>
  );

  if (momoProduct) {
    return (
      <MomoPaymentPanel
        product={momoProduct}
        onPaid={onPaid}
        onBack={() => setMomoProduct(null)}
        onClose={onClose}
        onUnauthorized={onUnauthorized}
      />
    );
  }

  if (cardProduct) {
    return (
      <SelarPaymentPanel
        product={cardProduct}
        onPaid={onPaid}
        onBack={() => setCardProduct(null)}
        onClose={onClose}
        onUnauthorized={onUnauthorized}
      />
    );
  }

  if (usdtOrder) {
    return (
      <UsdtPaymentPanel
        order={usdtOrder}
        onPaid={onPaid}
        onBack={() => setUsdtOrder(null)}
        onClose={onClose}
        onUnauthorized={onUnauthorized}
      />
    );
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 sm:items-center sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="paywall-title"
        className="max-h-[92vh] w-full overflow-y-auto rounded-t-2xl bg-white p-6 shadow-2xl sm:max-w-3xl sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="paywall-title" className="text-xl font-semibold text-slate-900">
              {offer ? offer.title : "Add credits or upgrade your plan"}
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Pay once for a single document at your level, or subscribe for a monthly allowance at any level.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
          >
            ✕
          </button>
        </div>

        {offerOn && (
          <p className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
            Launch offer: half price on your first single purchase. {launchOffer.places_left} of 10 places left.
            {selarOn ? " Paid by mobile money or USDT; card payments on Selar are at the standard price." : ""}
          </p>
        )}

        {/* Tabs */}
        <div role="tablist" className="mt-5 inline-flex rounded-lg bg-slate-100 p-1">
          {[
            ["once", "Pay once"],
            ["monthly", "Monthly plans"],
          ].map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={tab === id}
              onClick={() => setTab(id)}
              className={`rounded-md px-4 py-1.5 text-sm font-medium transition ${
                tab === id ? "bg-white text-slate-900 shadow-sm" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {tab === "once" && (
          <div role="radiogroup" aria-label="Academic level" className="mt-4 flex flex-wrap gap-2">
            {LEVELS.map((l) => (
              <button
                key={l}
                type="button"
                role="radio"
                aria-checked={lvl === l}
                onClick={() => setLvl(l)}
                className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                  lvl === l ? "border-brand bg-mint text-brand-dark" : "border-slate-200 text-slate-600 hover:border-slate-300"
                }`}
              >
                {LEVEL_LABELS[l]}
              </button>
            ))}
          </div>
        )}

        {/* Payment method */}
        <div role="radiogroup" aria-label="Payment method" className={`mt-4 grid gap-3 ${SHOW_CARD_PAYMENTS || selarOn ? "sm:grid-cols-3" : "sm:grid-cols-2"}`}>
          {SHOW_CARD_PAYMENTS && methodTile("card", "Card", "Visa and Mastercard, paid in US dollars.", false)}
          {selarOn && methodTile("selar", "Card (Visa or Mastercard)", "Paid in US dollars on Selar, then confirmed by us.", false)}
          {methodTile("momo", "MTN or Airtel Mobile Money", "Send to our number, then confirm with your transaction ID.", false)}
          {methodTile("crypto", "Crypto (USDT)", "Send USDT on the TRON (TRC20) network, then confirmed by us.", false)}
        </div>
        {tab === "monthly" && (
          <p className="mt-2 text-xs text-slate-500">
            {SHOW_CARD_PAYMENTS
              ? "Card payers can choose automatic renewal on the payment page. Otherwise, pay again each month. Each payment keeps the plan active for one month."
              : "Each payment keeps the plan active for one month. Pay again each month to renew."}
          </p>
        )}

        {/* Products */}
        <div className="mt-5 grid gap-4 md:grid-cols-3">
          {products[tab].map((product) => {
            const isHighlighted = highlighted.includes(product.key);
            return (
              <div
                key={product.key}
                className={`flex flex-col rounded-xl border p-4 ${
                  isHighlighted ? "border-brand ring-2 ring-[#BFE0D6]" : "border-slate-200"
                }`}
              >
                {isHighlighted && (
                  <span className="mb-2 w-fit rounded-full bg-mint px-2 py-0.5 text-xs font-medium text-brand-dark">
                    Recommended
                  </span>
                )}
                <h3 className="text-sm font-semibold text-slate-900">{product.name}</h3>
                <p className="mt-2 text-3xl font-bold text-slate-900">
                  {offerOn && tab === "once" && effectiveMethod !== "selar" ? (
                    <>
                      ${launchPriceUsd(product.price)}{" "}
                      <span className="text-base font-normal text-slate-400 line-through">${product.price}</span>
                    </>
                  ) : (
                    <>${product.price}</>
                  )}
                  {tab === "monthly" && <span className="text-sm font-normal text-slate-500"> /month</span>}
                </p>
                <p className="mt-2 flex-1 text-sm text-slate-600">{product.blurb}</p>
                <button
                  type="button"
                  onClick={() => pay(product)}
                  disabled={Boolean(busyKey) || (effectiveMethod === "selar" && !cardAvailable(product.key))}
                  className="mt-4 rounded-lg bg-brand px-4 py-2 text-sm font-medium text-white transition hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {busyKey === product.key ? "Redirecting..." : `Pay $${offerOn && tab === "once" && effectiveMethod !== "selar" ? launchPriceUsd(product.price) : product.price}`}
                </button>
              </div>
            );
          })}
        </div>

        <div aria-live="polite">
          {error && (
            <p role="alert" className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </p>
          )}
        </div>

        <p className="mt-4 text-xs text-slate-500">
          {SHOW_CARD_PAYMENTS
            ? "Prices are in USD. Cards open a secure hosted payment page. Mobile money is paid in Uganda shillings and confirmed by us. USDT payments are found on the blockchain and confirmed by us."
            : `Prices are in USD. Mobile money is paid in Uganda shillings and confirmed by us. USDT payments are found on the blockchain and confirmed by us.${selarOn ? " Card payments are taken by Selar in US dollars and confirmed by us." : ""}`}
        </p>
      </div>
    </div>
  );
}

function printText(title, text) {
  const win = window.open("", "_blank");
  if (!win) return false;
  const esc = (v) => String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  win.document.write(
    `<!doctype html><html><head><title>${esc(title)}</title><style>body{font-family:Georgia,serif;line-height:1.6;max-width:760px;margin:40px auto;padding:0 20px;white-space:pre-wrap;color:#111}</style></head><body>${esc(text)}</body></html>`
  );
  win.document.close();
  win.focus();
  win.print();
  return true;
}

// ---------------------------------------------------------------------------
// Locked preview: the first pages are readable, the rest is behind an unlock button
// ---------------------------------------------------------------------------
// The cover-page lines (title, prepared by, institution...) add nothing to a preview: start at the first section heading.
function previewBody(text) {
  const t = String(text || "");
  const at = t.search(/^#{2,3}\s/m);
  return at > 0 ? t.slice(at) : t;
}

function LockedPreview({ text, sections, totalWords, canUseCredit, unlocking, unlockStep, onUnlock, error }) {
  const shownSections = (sections || []).slice(0, 8);
  const extra = (sections || []).length - shownSections.length;

  // The unlock button comes first, so it is always visible without scrolling.
  return (
    <div>
      <div className="rounded-xl border border-[#BFE0D6] bg-mint p-4">
        <p className="text-sm font-semibold text-brand-dark">
          This is a free preview{totalWords ? `. The full document is about ${totalWords.toLocaleString()} words.` : "."}
        </p>
        <p className="mt-1 text-xs text-brand-dark">
          Unlock it to read everything, then download the formatted Word document.
        </p>
        {error && (
          <p role="alert" className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </p>
        )}
        <button
          type="button"
          onClick={onUnlock}
          disabled={unlocking}
          className="mt-3 w-full rounded-lg bg-brand px-4 py-3 text-sm font-semibold text-white transition hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-60"
        >
          {unlocking
            ? `${unlockStep || "Starting the final audit"}...`
            : canUseCredit
            ? "Unlock the full proposal (uses 1 proposal credit)"
            : "Unlock the full proposal"}
        </button>
        <p className="mt-2 text-center text-xs text-brand-dark">
          Questions before you pay?{" "}
          <a
            href={whatsappHref("Hello, I have a question about my proposal preview.")}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackWhatsappClick("locked_preview")}
            className="font-semibold underline hover:text-brand"
          >
            Message us on WhatsApp
          </a>
        </p>
      </div>

      <div className="relative mt-4 overflow-hidden rounded-lg bg-white">
        {/* Formatted, and scrollable, so the reader can see the introduction and objectives the preview promises
            (1 Jan 2027: the box showed only the cover-page lines, as raw Markdown). */}
        <div className="answer-body max-h-[32rem] select-none overflow-y-auto p-4 pb-16 text-sm" onCopy={(e) => e.preventDefault()}>
          <Markdown text={previewBody(text)} />
        </div>
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-32"
          style={{ background: "linear-gradient(to top, #ffffff, rgba(255,255,255,0))" }}
        />
      </div>

      {shownSections.length > 0 && (
        <div className="mt-4 rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-sm font-semibold text-slate-800">Also in the full document</p>
          <ul className="mt-2 space-y-1 text-sm text-slate-700">
            {shownSections.map((title) => (
              <li key={title} className="flex items-start gap-2">
                <span aria-hidden="true">🔒</span>
                <span>{title}</span>
              </li>
            ))}
            {extra > 0 && <li className="text-xs text-slate-500">and {extra} more sections</li>}
          </ul>
        </div>
      )}
    </div>
  );
}

function DocumentModal({ docId, onClose, onUnauthorized, onChanged, onPaywall, canUseCredit, launchEligible }) {
  const [doc, setDoc] = useState(null);
  const [dissertationOffer, setDissertationOffer] = useState(null);
  const [locked, setLocked] = useState(false);
  const [lockedMeta, setLockedMeta] = useState({ sections: [], totalWords: null });
  const [unlocking, setUnlocking] = useState(false);
  const [unlockError, setUnlockError] = useState("");
  const [unlockStep, setUnlockStep] = useState("");
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  useEscape(onClose);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await getDocument(docId);
        if (!active) return;
        setDoc(res.document);
        setLocked(Boolean(res.locked));
        setDissertationOffer(res.locked ? null : res.dissertation_offer || null);
        setLockedMeta({ sections: res.locked_sections || [], totalWords: res.total_words || null });
      } catch (err) {
        if (!active) return;
        if (isUnauthorized(err)) onUnauthorized();
        else setError(err.message);
      }
    })();
    return () => {
      active = false;
    };
  }, [docId, onUnauthorized]);

  const parts = doc ? splitClarity(doc.generated_content) : { main: "", note: "" };

  async function unlock() {
    if (unlocking) return;
    if (!canUseCredit) {
      onPaywall?.();
      return;
    }
    setUnlocking(true);
    setUnlockError("");
    try {
      const res = await unlockDocument(docId, { onProgress: (j) => setUnlockStep(j.stage_label || "") });
      setDoc(res.document);
      setLocked(false);
      onChanged?.();
    } catch (err) {
      if (isUnauthorized(err)) onUnauthorized();
      else if (isPaywall(err)) onPaywall?.(err.data?.level);
      else setUnlockError(err.message || "Could not unlock the document.");
    } finally {
      setUnlocking(false);
    }
  }

  async function copyText() {
    try {
      await navigator.clipboard.writeText(parts.main);
      recordDocumentEvent(docId, "copy");
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("Could not copy to the clipboard.");
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Document"
        className="flex max-h-[90vh] w-full max-w-3xl flex-col rounded-2xl bg-white p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              {doc?.research_topic || "Document"}
            </h2>
            {doc && (
              <p className="text-sm text-slate-600">
                {DOC_TYPE_LABELS[doc.document_type] || doc.document_type} · {formatDate(doc.created_at)}
              </p>
            )}
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100">
            ✕
          </button>
        </div>

        <div className="mt-4 flex-1 overflow-y-auto rounded-lg border border-slate-200 bg-slate-50 p-4">
          {error && <p className="text-sm text-red-700">{error}</p>}
          {!doc && !error && <p className="text-sm text-slate-500">Loading...</p>}
          {doc && locked && (
            <LockedPreview
              text={doc.generated_content}
              sections={lockedMeta.sections}
              totalWords={lockedMeta.totalWords}
              canUseCredit={canUseCredit}
              unlocking={unlocking}
              unlockStep={unlockStep}
              onUnlock={unlock}
              error={unlockError}
            />
          )}
          {doc && !locked && (
            <>
              <div className="whitespace-pre-wrap text-sm leading-relaxed text-slate-800">{parts.main}</div>
              <ClarityNote note={parts.note} />
              <ReferenceCheckNote note={parts.verification} />
            </>
          )}
        </div>

        {doc && !locked && (
          <div className="mt-4 flex flex-wrap justify-end gap-2">
            <button
              type="button"
              onClick={copyText}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              {copied ? "Copied" : "Copy text"}
            </button>
            <button
              type="button"
              onClick={() => downloadWord(docId)}
              className="rounded-lg bg-brand px-4 py-2 text-sm font-medium text-white hover:bg-brand-dark"
            >
              Download Word
            </button>
            <button
              type="button"
              onClick={() => {
                printText(doc.research_topic || "Document", parts.main);
                recordDocumentEvent(docId, "print");
              }}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Print
            </button>
          </div>
        )}
        {doc && !locked && doc.is_unlocked && (
          <DissertationNextStep offer={dissertationOffer} launchEligible={launchEligible} />
        )}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Dashboard page
// ---------------------------------------------------------------------------
export default function DashboardPage() {
  const router = useRouter();

  // Billing and documents
  const [billing, setBilling] = useState(null);
  const [billingError, setBillingError] = useState("");
  const [docs, setDocs] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [docsLoading, setDocsLoading] = useState(true);
  const [docsError, setDocsError] = useState("");
  const [page, setPage] = useState(1);
  const [typeFilter, setTypeFilter] = useState("");

  // Generator form
  const [action, setAction] = useState("generate_proposal");
  const [draftMode, setDraftMode] = useState("review"); // "review" | "complete", for the "My draft" card
  // Draft reviews and completions: the user confirms the work is theirs or that its author agreed.
  const [hasPermission, setHasPermission] = useState(false);
  const [level, setLevel] = useState(DEFAULT_LEVEL);
  const [topic, setTopic] = useState("");
  const [institution, setInstitution] = useState("");
  // A project from the planning tools (/dashboard/write?project=...): its work goes into the proposal.
  const [projects, setProjects] = useState([]);
  const [projectId, setProjectId] = useState("");
  const [sample, setSample] = useState("");
  const [whyYou, setWhyYou] = useState("");
  const [whyNow, setWhyNow] = useState("");
  const [whyThem, setWhyThem] = useState("");
  const [guidelines, setGuidelines] = useState("");
  const [libraryMatch, setLibraryMatch] = useState(null); // approved guidelines on file for this institution
  const [useLibrary, setUseLibrary] = useState(true);
  const [showGuide, setShowGuide] = useState(false);
  const [uploadedProposal, setUploadedProposal] = useState("");
  const [uploadedFieldData, setUploadedFieldData] = useState("");
  const [uploadedTranscripts, setUploadedTranscripts] = useState("");
  const [generating, setGenerating] = useState(false);
  const [jobProgress, setJobProgress] = useState(null); // { stage_index, stage_count, stage_label }
  const watchRef = useRef(null);
  const [genError, setGenError] = useState("");
  const [result, setResult] = useState(null);
  const [resultCopied, setResultCopied] = useState(false);
  const [unlocking, setUnlocking] = useState(false);
  const [unlockError, setUnlockError] = useState("");
  const [unlockStep, setUnlockStep] = useState("");

  // Overlays and banners
  const [paywall, setPaywall] = useState(null); // { target, level } or null
  const [viewDocId, setViewDocId] = useState(null);
  const [banner, setBanner] = useState(null); // { kind, text }

  const goToLogin = useCallback(() => {
    router.push("/login");
    router.refresh();
  }, [router]);

  const refreshBilling = useCallback(async () => {
    try {
      const status = await getBillingStatus();
      setBilling(status);
      setBillingError("");
      return status;
    } catch (err) {
      if (isUnauthorized(err)) goToLogin();
      else setBillingError(err.message);
      return null;
    }
  }, [goToLogin]);

  const refreshDocs = useCallback(
    async (pageNumber, type) => {
      setDocsLoading(true);
      setDocsError("");
      try {
        const res = await listDocuments({ page: pageNumber, limit: PAGE_SIZE, type: type || undefined });
        setDocs(res.documents);
        setPagination(res.pagination);
      } catch (err) {
        if (isUnauthorized(err)) goToLogin();
        else setDocsError(err.message);
      } finally {
        setDocsLoading(false);
      }
    },
    [goToLogin]
  );

  // Look up approved institution guidelines on file once the client stops typing.
  useEffect(() => {
    const name = institution.trim();
    const act = action === "improve_draft" ? (draftMode === "complete" ? "complete_draft" : "review_draft") : action;
    if (name.length < 3 || act === "simulate_data") {
      setLibraryMatch(null);
      return undefined;
    }
    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        const res = await fetch(`/api/guidelines?institution=${encodeURIComponent(name)}&action=${encodeURIComponent(act)}`);
        const data = await res.json().catch(() => ({}));
        if (!cancelled) setLibraryMatch(data?.match || null);
      } catch {
        if (!cancelled) setLibraryMatch(null);
      }
    }, 600);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [institution, action, draftMode]);

  useEffect(() => {
    refreshBilling();
  }, [refreshBilling]);

  // If a document was still being written when the page was closed or refreshed, show its progress.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { job } = await getActiveJob();
        if (cancelled || !job) return;
        const jobAction = ["review_draft", "complete_draft"].includes(job.action_type) ? "improve_draft" : job.action_type;
        const match = ACTIONS.find((a) => a.value === jobAction);
        if (match) setAction(match.value);
        setGenerating(true);
        setJobProgress(job);
        try {
          await followJob(job.job_id, match?.label || "Document");
        } catch (err) {
          if (isUnauthorized(err)) goToLogin();
          else if (err?.code !== "STOPPED") setGenError(err.message || "Generation failed. Please try again.");
        } finally {
          if (!cancelled) {
            setGenerating(false);
            setJobProgress(null);
          }
        }
      } catch {
        // No active job, or the check failed: nothing to resume.
      }
    })();
    return () => {
      cancelled = true;
      if (watchRef.current) watchRef.current.stopped = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    refreshDocs(page, typeFilter);
  }, [page, typeFilter, refreshDocs]);

  // Projects from the planning tools; ?project=... preselects one and fills in its title.
  useEffect(() => {
    listProjects()
      .then((d) => {
        const list = d.projects || [];
        setProjects(list);
        const wanted = new URLSearchParams(window.location.search).get("project");
        const chosen = list.find((p) => p.id === wanted);
        if (chosen) {
          setProjectId(chosen.id);
          setTopic(chosen.topic || chosen.title || "");
          if (chosen.institution) setInstitution(chosen.institution);
        }
      })
      .catch(() => {});
  }, []);

  function chooseProject(id) {
    setProjectId(id);
    const chosen = projects.find((p) => p.id === id);
    if (chosen) {
      setTopic(chosen.topic || chosen.title || "");
      if (chosen.institution) setInstitution(chosen.institution);
    }
  }

  // The side menu's "Buy credits" link opens the payment window: /dashboard/write?buy=1
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("buy") === "1") {
      setPaywall({ target: null });
      window.history.replaceState(null, "", window.location.pathname + window.location.hash);
    }
  }, []);

  // Returning from the payment page: /dashboard?payment=callback&status=...
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const trackingId = params.get("OrderTrackingId"); // added by Pesapal when the customer returns
    const isReturn = params.get("payment") === "callback" || Boolean(trackingId);
    const isCancelled = params.get("payment") === "cancelled" || params.get("status") === "cancelled";
    if (!isReturn && !isCancelled) return;

    if (isCancelled) {
      setBanner({ kind: "warning", text: "The payment was cancelled. You have not been charged." });
      window.history.replaceState(null, "", window.location.pathname);
      return;
    }

    let cancelled = false;
    setBanner({ kind: "info", text: "Confirming your payment..." });

    (async () => {
      if (trackingId) {
        try {
          await verifyPesapalPayment(trackingId);
        } catch {
          // The notification from Pesapal may still arrive; keep checking below.
        }
      }
      for (let i = 0; i < 10 && !cancelled; i++) {
        const status = await refreshBilling();
        const latest = status?.recent_transactions?.[0];
        if (latest && String(latest.status).toLowerCase() === "successful") {
          if (!cancelled) {
            setBanner({ kind: "success", text: "Payment confirmed. Your credits have been updated. Open a locked document in the list below and press Unlock." });
            window.history.replaceState(null, "", window.location.pathname);
          }
          return;
        }
        await new Promise((resolve) => setTimeout(resolve, 3000));
      }
      if (!cancelled) {
        setBanner({
          kind: "info",
          text: "Your payment is still being processed. Credits usually appear within a minute, so please refresh shortly.",
        });
        window.history.replaceState(null, "", window.location.pathname);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [refreshBilling]);

  // ----- Actions -----
  async function handleGenerate(event) {
    event.preventDefault();
    if (generating) return;
    setGenError("");
    setResult(null);

    const current = ACTIONS.find((a) => a.value === action);

    if (action === "generate_proposal" && !topic.trim()) {
      setGenError("Please enter your research topic.");
      return;
    }
    if (action !== "generate_proposal" && !uploadedProposal.trim()) {
      setGenError(action === "improve_draft" ? "Please upload or paste your draft proposal." : "Please paste your approved research proposal.");
      return;
    }
    if (action === "improve_draft" && !hasPermission) {
      setGenError("Please tick the box to confirm that this is your own work, or that its author agreed to you uploading it.");
      return;
    }
    if (action === "compile_dissertation" && !uploadedFieldData.trim()) {
      setGenError("Please paste your field notes and data sets.");
      return;
    }

    const totalBytes = new TextEncoder().encode(
      [topic, institution, guidelines, sample, whyYou, whyThem, whyNow, uploadedProposal, uploadedFieldData, uploadedTranscripts].join("")
    ).length;
    if (totalBytes > MAX_INPUT_BYTES) {
      setGenError(
        `Your text comes to ${Math.round(totalBytes / 1024)} KB, above the ${Math.round(MAX_INPUT_BYTES / 1024)} KB limit. ` +
          "Remove what the writing does not need, such as blank forms in the appendices, repeated tables or raw data columns you will not analyse, and try again."
      );
      return;
    }

    // Skip the round trip when we already know the user has no access.
    if (billing && !canGenerateNow) {
      setPaywall({ target: current.paywall, level });
      return;
    }

    const payload = {
      action_type: action === "improve_draft" ? (draftMode === "complete" ? "complete_draft" : "review_draft") : action,
      level,
      research_topic: topic.trim(),
      target_institution: institution.trim(),
      project_background: sample.trim(),
    };
    if (projectId) payload.project_id = projectId;
    if (action === "generate_proposal" || action === "improve_draft") {
      payload.why_you = whyYou.trim();
      payload.why_them = whyThem.trim();
      payload.why_now = whyNow.trim();
    }
    if (action !== "simulate_data" && guidelines.trim()) payload.institution_guidelines = guidelines.trim();
    if (action !== "simulate_data" && !guidelines.trim() && libraryMatch && useLibrary) payload.use_library_guidelines = true;
    if (action !== "generate_proposal") payload.uploaded_proposal = uploadedProposal;
    if (action === "improve_draft") payload.upload_permission = hasPermission;
    if (action === "compile_dissertation") {
      payload.uploaded_field_data = uploadedFieldData;
      if (uploadedTranscripts.trim()) payload.uploaded_transcripts = uploadedTranscripts;
    }

    setGenerating(true);
    try {
      const started = await generateDocument(payload);
      setJobProgress(started);
      await followJob(started.job_id, current.label);
    } catch (err) {
      if (isUnauthorized(err)) {
        goToLogin();
      } else if (isPaywall(err)) {
        setPaywall({ target: err.data?.target || current.paywall, level: err.data?.level || level });
      } else if (isJobInProgress(err) && err.data?.job_id) {
        // A document is already being written: show its progress instead.
        setJobProgress({ stage_label: "Picking up your document in progress" });
        try {
          await followJob(err.data.job_id, current.label);
        } catch (followErr) {
          if (followErr?.code !== "STOPPED") setGenError(followErr.message || "Generation failed. Please try again.");
        }
      } else if (isRateLimited(err)) {
        setGenError(err.message || "Please wait a few seconds before requesting another document.");
      } else if (err?.code !== "STOPPED") {
        setGenError(err.message || "Generation failed. Please try again.");
      }
    } finally {
      setGenerating(false);
      setJobProgress(null);
    }
  }

  // Follows a background job until it finishes, then shows the result.
  async function followJob(jobId, label) {
    if (watchRef.current) watchRef.current.stopped = true;
    const signal = { stopped: false };
    watchRef.current = signal;
    const data = await waitForJob(jobId, {
      stopSignal: signal,
      onProgress: (job) => setJobProgress(job),
    });
    setResult({
      label,
      locked: Boolean(data.locked),
      text: data.locked ? data.preview : data.payload,
      documentId: data.document_id,
      sections: data.locked_sections || [],
      totalWords: data.total_words || null,
      level,
    });
    setUnlockError("");
    refreshBilling();
    if (page !== 1) setPage(1);
    else refreshDocs(1, typeFilter);
  }

  async function handleDelete(doc) {
    if (!window.confirm(`Delete "${doc.research_topic}"? This cannot be undone.`)) return;
    try {
      await deleteDocument(doc.id);
      if (docs.length === 1 && page > 1) setPage(page - 1);
      else refreshDocs(page, typeFilter);
    } catch (err) {
      if (isUnauthorized(err)) goToLogin();
      else setDocsError(err.message);
    }
  }

  async function handleLogout() {
    try {
      await logout();
    } catch {
      // Redirect regardless; the middleware will bounce a still-valid session back if needed.
    }
    goToLogin();
  }

  async function copyResult() {
    try {
      await navigator.clipboard.writeText(splitClarity(result.text).main);
      recordDocumentEvent(result.documentId, "copy");
      setResultCopied(true);
      setTimeout(() => setResultCopied(false), 2000);
    } catch {
      setGenError("Could not copy to the clipboard.");
    }
  }

  async function handleUnlockResult() {
    if (!result?.documentId || unlocking) return;
    if (billing && !hasProposalCredit) {
      setPaywall({ target: "tier_1", level: result.level || level });
      return;
    }
    setUnlocking(true);
    setUnlockError("");
    try {
      const res = await unlockDocument(result.documentId, { onProgress: (j) => setUnlockStep(j.stage_label || "") });
      setResult((r) => ({ ...r, locked: false, text: res.document.generated_content, sections: [] }));
      refreshBilling();
      refreshDocs(page, typeFilter);
    } catch (err) {
      if (isUnauthorized(err)) goToLogin();
      else if (isPaywall(err)) setPaywall({ target: err.data?.target || "tier_1", level: err.data?.level || level });
      else setUnlockError(err.message || "Could not unlock the document.");
    } finally {
      setUnlocking(false);
    }
  }

  const currentAction = ACTIONS.find((a) => a.value === action);
  const plan = billing?.plan;
  const credits = billing?.credits;
  // Any proposal credit: the server then checks that it covers the document's level.
  const hasProposalCredit = Boolean(
    credits && (credits.proposals.unlimited || credits.proposals.remaining > 0)
  );
  const kind = KIND_FOR_ACTION[action];
  const hasLevelCredit = hasCreditFor(credits, kind, level);
  const previewsLeft = (credits?.free_previews_remaining ?? 0) > 0;
  const canGenerateNow = hasLevelCredit || (action === "generate_proposal" && previewsLeft);
  const previewOnly = action === "generate_proposal" && Boolean(credits) && !hasLevelCredit && previewsLeft;

  return (
    <div className="min-h-screen">
      {/* Toolbar (the side menu holds navigation and sign-out) */}
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 pt-8">
        <div>
          <h1 className="font-serif text-3xl font-medium text-ink">Write a document</h1>
          <p className="mt-1 text-sm text-muted">Proposals, data packages and dissertation reports.</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {plan && (
            <span
              className={`rounded-full px-3 py-1 text-xs font-semibold ${
                plan.is_subscribed ? "bg-mint text-brand-dark" : "bg-slate-100 text-slate-700"
              }`}
            >
              {plan.name} plan
            </span>
          )}
          <button
            type="button"
            onClick={() => setPaywall({ target: null })}
            className="rounded-full bg-brand px-4 py-2 text-sm font-semibold text-white hover:bg-brand-dark"
          >
            Buy credits
          </button>
          {billing?.is_admin && (
            <a
              href="/admin/payments"
              className="rounded-full border border-emerald-300 bg-emerald-50 px-4 py-2 text-sm font-medium text-emerald-800 hover:bg-emerald-100"
            >
              Approve payments
            </a>
          )}
        </div>
      </div>

      <main className="mx-auto max-w-6xl space-y-6 px-4 py-8">
        {banner && (
          <div role="status" className={`rounded-xl border px-4 py-3 text-sm ${BANNER_STYLES[banner.kind]}`}>
            {banner.text}
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Generator */}
          <section className="rounded-2xl bg-white p-6 shadow-sm lg:col-span-2">
            <h2 className="text-lg font-semibold text-slate-900">Workspace</h2>
            <p className="mt-1 text-sm text-slate-600">Choose what you would like to produce.</p>

            <form onSubmit={handleGenerate} className="mt-5 space-y-5" noValidate>
              {projects.length > 0 && (
                <div>
                  <label htmlFor="project" className="block text-sm font-medium text-slate-700">
                    Project <span className="font-normal text-slate-500">(optional)</span>
                  </label>
                  <select
                    id="project"
                    value={projectId}
                    onChange={(e) => chooseProject(e.target.value)}
                    disabled={generating}
                    className={fieldClass}
                  >
                    <option value="">No project: start from scratch</option>
                    {projects.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.title.length > 80 ? `${p.title.slice(0, 80)}...` : p.title}
                      </option>
                    ))}
                  </select>
                  {projectId && (() => {
                    const p = projects.find((x) => x.id === projectId);
                    const used = [
                      p?.latest?.smart_objectives && "your objectives",
                      p?.latest?.literature_review && "the studies you selected",
                      p?.latest?.methodology && "your methodology plan",
                    ].filter(Boolean);
                    return (
                      <p className="mt-1.5 rounded-lg bg-mint px-3 py-2 text-xs text-brand-dark">
                        {used.length
                          ? `The proposal will be built on ${used.join(" and ")} from this project.`
                          : "This project has no objectives yet. Build them first for a stronger proposal, or carry on."}
                      </p>
                    );
                  })()}
                </div>
              )}
              <div role="radiogroup" aria-label="Document type" className="grid gap-3 sm:grid-cols-2">
                {ACTIONS.map((a) => {
                  const locked = billing?.can_generate?.[a.value] === false;
                  return (
                    <button
                      key={a.value}
                      type="button"
                      role="radio"
                      aria-checked={action === a.value}
                      disabled={generating}
                      onClick={() => setAction(a.value)}
                      className={`rounded-xl border p-3 text-left transition ${
                        action === a.value
                          ? "border-brand bg-mint ring-2 ring-[#BFE0D6]"
                          : "border-slate-200 hover:border-slate-300"
                      }`}
                    >
                      <span className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-slate-900">{a.label}</span>
                        {locked && (
                          <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold uppercase text-amber-800">
                            Unlock
                          </span>
                        )}
                      </span>
                      <span className="mt-1 block text-xs text-slate-600">{a.description}</span>
                    </button>
                  );
                })}
              </div>

              {action === "generate_proposal" && (
                <p className="rounded-lg bg-[#FFF6E8] px-3 py-2 text-xs text-slate-700">
                  Already started your proposal?{" "}
                  <button type="button" onClick={() => setAction("improve_draft")} className="font-semibold text-brand underline">
                    Choose &ldquo;Review or complete my draft&rdquo;
                  </button>{" "}
                  and upload it, so your own work is kept. This card writes a new proposal from your topic.
                </p>
              )}

              <div>
                <span id="level-label" className="block text-sm font-medium text-slate-700">Academic level</span>
                <div role="radiogroup" aria-labelledby="level-label" className="mt-1 grid gap-2 sm:grid-cols-3">
                  {LEVELS.map((l) => {
                    const offer = singleOffer(kind, l);
                    const cap = WORD_ALLOWANCE[kind]?.[l];
                    return (
                      <button
                        key={l}
                        type="button"
                        role="radio"
                        aria-checked={level === l}
                        disabled={generating}
                        onClick={() => setLevel(l)}
                        className={`rounded-xl border p-3 text-left transition ${
                          level === l ? "border-brand bg-mint ring-2 ring-[#BFE0D6]" : "border-slate-200 hover:border-slate-300"
                        }`}
                      >
                        <span className="block text-sm font-semibold text-slate-900">{LEVEL_LABELS[l]}</span>
                        <span className="mt-0.5 block text-xs text-slate-600">
                          {cap ? `Up to ${cap.toLocaleString("en-GB")} words` : "Sized for this level"} · ${billing?.launch_offer?.eligible ? launchPriceUsd(offer.price) : offer.price}
                        </span>
                      </button>
                    );
                  })}
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  The level sets the length and depth. Need a longer document? Choose the next level up.
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="research_topic" className="block text-sm font-medium text-slate-700">
                    Research topic {action === "generate_proposal" && <span className="text-red-600">*</span>}
                  </label>
                  <input
                    id="research_topic"
                    type="text"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    disabled={generating}
                    className={fieldClass}
                  />
                </div>
                <div>
                  <label htmlFor="target_institution" className="block text-sm font-medium text-slate-700">
                    Target institution
                  </label>
                  <input
                    id="target_institution"
                    type="text"
                    value={institution}
                    onChange={(e) => setInstitution(e.target.value)}
                    disabled={generating}
                    className={fieldClass}
                  />
                </div>
              </div>

              {action !== "simulate_data" && (
                <div>
                  {libraryMatch && !guidelines.trim() && (
                    <div className="mb-3 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-900">
                      <label className="flex items-start gap-2">
                        <input
                          type="checkbox"
                          className="mt-1"
                          checked={useLibrary}
                          onChange={(e) => setUseLibrary(e.target.checked)}
                          disabled={generating}
                        />
                        <span>
                          We have {libraryMatch.institution}&apos;s {libraryMatch.document_type} guidelines ({libraryMatch.version_label}) on
                          file. Use them? Upload yours below only if your programme or school has a newer or different version.
                        </span>
                      </label>
                    </div>
                  )}
                  <label htmlFor="institution_guidelines" className="block text-sm font-medium text-slate-700">
                    Institution guidelines <span className="font-normal text-slate-500">(optional, if available)</span>
                  </label>
                  <p className="mt-1 text-xs text-slate-500">
                    Upload or paste your institution&apos;s guidelines for this document: required sections and their order, page or word
                    limits, formatting and citation style. They take priority over our defaults. If the file is long, the parts on this
                    document are enough.
                  </p>
                  <FileUpload value={guidelines} onChange={setGuidelines} disabled={generating} label="Upload guidelines" />
                  <textarea
                    id="institution_guidelines"
                    rows={4}
                    maxLength={30000}
                    value={guidelines}
                    onChange={(e) => setGuidelines(e.target.value.slice(0, 30000))}
                    disabled={generating}
                    placeholder="For example: the proposal has three chapters, 15 to 25 pages in Times New Roman 12, 1.5 spacing, APA 7th edition; hypotheses in null form."
                    className={fieldClass}
                  />
                  {guidelines.length >= 30000 && (
                    <p className="mt-1 text-xs text-amber-700">
                      Only the first 30,000 characters will be used. Keep the parts that apply to this document.
                    </p>
                  )}
                </div>
              )}

              {action !== "generate_proposal" && (
                <div>
                  <label htmlFor="uploaded_proposal" className="block text-sm font-medium text-slate-700">
                    {action === "improve_draft" ? "Your draft proposal" : "Approved research proposal"} <span className="text-red-600">*</span>
                  </label>
                  <FileUpload value={uploadedProposal} onChange={(v) => { setUploadedProposal(v); setHasPermission(false); }} disabled={generating} label={action === "improve_draft" ? "Upload your draft" : "Upload your proposal"} />
                  <textarea
                    id="uploaded_proposal"
                    rows={6}
                    value={uploadedProposal}
                    onChange={(e) => setUploadedProposal(e.target.value)}
                    disabled={generating}
                    placeholder="Paste the full text of your proposal, or upload it above."
                    className={fieldClass}
                  />
                </div>
              )}

              {action === "improve_draft" && (
                <div role="radiogroup" aria-label="What should we do with your draft?" className="grid gap-3 sm:grid-cols-2">
                  {[
                    ["review", "Review my draft", "A supervisor-style report: verdict, scorecard, section-by-section feedback, reference check, literature to add and a prioritised action plan. The proposal is not rewritten. Suits a draft you are supervising or your own."],
                    ["complete", "Complete my draft", "Your own text is kept. Missing and thin sections are written to match it, and every new section is clearly marked so you can check and adapt it."],
                  ].map(([value, title, text]) => (
                    <button
                      key={value}
                      type="button"
                      role="radio"
                      aria-checked={draftMode === value}
                      disabled={generating}
                      onClick={() => setDraftMode(value)}
                      className={`rounded-xl border p-3 text-left transition ${
                        draftMode === value ? "border-brand bg-mint ring-2 ring-[#BFE0D6]" : "border-slate-200 hover:border-slate-300"
                      }`}
                    >
                      <span className="block text-sm font-semibold text-slate-900">{title}</span>
                      <span className="mt-1 block text-xs text-slate-600">{text}</span>
                    </button>
                  ))}
                  <p className="text-xs text-slate-500 sm:col-span-2">Uses one proposal credit at your level. Works best with a Word or PDF draft of at least two pages.</p>
                  <label className="flex items-start gap-3 rounded-xl border border-slate-200 p-3 text-sm text-slate-700 sm:col-span-2">
                    <input
                      type="checkbox"
                      checked={hasPermission}
                      onChange={(e) => setHasPermission(e.target.checked)}
                      disabled={generating}
                      className="mt-0.5 h-4 w-4 shrink-0 accent-brand"
                    />
                    <span>
                      This is my own work, or I have the author&apos;s permission to upload it and have told them it will be processed by an AI service.
                    </span>
                  </label>
                </div>
              )}

              {action === "compile_dissertation" && (
                <div>
                  <label htmlFor="uploaded_field_data" className="block text-sm font-medium text-slate-700">
                    Field notes and data sets <span className="text-red-600">*</span>
                  </label>
                  <FileUpload value={uploadedFieldData} onChange={setUploadedFieldData} disabled={generating} multiple label="Upload data files" />
                  <textarea
                    id="uploaded_field_data"
                    rows={6}
                    value={uploadedFieldData}
                    onChange={(e) => setUploadedFieldData(e.target.value)}
                    disabled={generating}
                    placeholder="Paste your collected data and field notes, or upload one or more files above."
                    className={fieldClass}
                  />
                </div>
              )}

              {action === "compile_dissertation" && (
                <div>
                  <label htmlFor="uploaded_transcripts" className="block text-sm font-medium text-slate-700">
                    Interview or focus group transcripts <span className="font-normal text-slate-500">(optional)</span>
                  </label>
                  <FileUpload value={uploadedTranscripts} onChange={setUploadedTranscripts} disabled={generating} multiple label="Upload transcripts" />
                  <textarea
                    id="uploaded_transcripts"
                    rows={5}
                    value={uploadedTranscripts}
                    onChange={(e) => setUploadedTranscripts(e.target.value)}
                    disabled={generating}
                    placeholder="If your study has qualitative data, add the transcripts here so the findings can quote participants."
                    className={fieldClass}
                  />
                </div>
              )}

              {action === "simulate_data" && (
                <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">
                  Practice data, not for submission: the data generated here is for planning and rehearsing your analysis, pilots and teaching. The participants are not real, and it must not be presented as data you collected.
                </p>
              )}

              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label htmlFor="project_background" className="block text-sm font-medium text-slate-700">
                    Project background <span className="font-normal text-slate-500">(recommended)</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowGuide(true)}
                    className="text-xs font-medium text-brand hover:underline"
                  >
                    See an example
                  </button>
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  Give us a short background to your project and where you need clarity. The more context you provide,
                  the better we are able to assist you.
                </p>
                <textarea
                  id="project_background"
                  rows={5}
                  maxLength={4000}
                  value={sample}
                  onChange={(e) => setSample(e.target.value)}
                  disabled={generating}
                  placeholder="Who you are, what the project is about, what you already know, and exactly where you need clarity."
                  className={fieldClass}
                />
              </div>

              {(action === "generate_proposal" || action === "improve_draft") && (
                <div className="space-y-4">
                  <p className="text-xs text-slate-600">
                    Examiners ask three questions of every proposal: why you, why this setting and why now. Answer them in your own
                    words and the document is built on your answers, not on guesses.
                  </p>
                  <div>
                    <label htmlFor="why_you" className="block text-sm font-medium text-slate-700">
                      Why me <span className="font-normal text-slate-500">(optional)</span>
                    </label>
                    <p className="mt-1 text-xs text-slate-500">
                      Your own experience, position, access to the study site and reason for doing this study.
                    </p>
                    <textarea
                      id="why_you"
                      rows={3}
                      maxLength={2000}
                      value={whyYou}
                      onChange={(e) => setWhyYou(e.target.value)}
                      disabled={generating}
                      placeholder="For example: I am a practising farmer in the study area and have used its extension services for ten years."
                      className={fieldClass}
                    />
                  </div>
                  <div>
                    <label htmlFor="why_them" className="block text-sm font-medium text-slate-700">
                      Why them <span className="font-normal text-slate-500">(optional)</span>
                    </label>
                    <p className="mt-1 text-xs text-slate-500">
                      What makes this population, community, institution or setting the right one to study, and who will benefit from the answer.
                    </p>
                    <textarea
                      id="why_them"
                      rows={3}
                      maxLength={2000}
                      value={whyThem}
                      onChange={(e) => setWhyThem(e.target.value)}
                      disabled={generating}
                      placeholder="For example: the sub county has hilly and low-lying parishes and one extension officer shared with two other sub counties."
                      className={fieldClass}
                    />
                  </div>
                  <div>
                    <label htmlFor="why_now" className="block text-sm font-medium text-slate-700">
                      Why now <span className="font-normal text-slate-500">(optional)</span>
                    </label>
                    <p className="mt-1 text-xs text-slate-500">
                      What makes this study timely: a new policy, a recent problem, a gap you have noticed.
                    </p>
                    <textarea
                      id="why_now"
                      rows={3}
                      maxLength={2000}
                      value={whyNow}
                      onChange={(e) => setWhyNow(e.target.value)}
                      disabled={generating}
                      placeholder="For example: the new curriculum was rolled out last year and no study has yet looked at its effect in rural schools."
                      className={fieldClass}
                    />
                  </div>
                </div>
              )}

              <div aria-live="polite">
                {genError && (
                  <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
                    {genError} <ReportLink error={genError} topic="document" />
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={generating}
                className="w-full rounded-lg bg-brand px-4 py-3 font-medium text-white transition hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-60"
              >
                {generating
                  ? "Writing your document..."
                  : billing && !canGenerateNow
                  ? "Unlock to generate"
                  : previewOnly
                  ? "Generate free preview"
                  : `Generate ${currentAction.label}`}
              </button>

              {generating && jobProgress && (
                <div aria-live="polite" className="rounded-xl border border-mint bg-mint p-4">
                  <div className="flex items-center justify-between gap-3 text-sm">
                    <span className="font-medium text-brand-dark">
                      {jobProgress.stage_label || "Starting"}
                      <span className="ml-1 inline-block animate-pulse">...</span>
                    </span>
                    {jobProgress.stage_count ? (
                      <span className="shrink-0 text-xs text-brand-dark">
                        Step {Math.min((jobProgress.stage_index ?? 0) + 1, jobProgress.stage_count)} of{" "}
                        {jobProgress.stage_count}
                      </span>
                    ) : null}
                  </div>
                  {jobProgress.stage_count ? (
                    <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-mint">
                      <div
                        className="h-full rounded-full bg-brand transition-all duration-700"
                        style={{
                          width: `${Math.max(
                            6,
                            Math.round(((jobProgress.stage_index ?? 0) / jobProgress.stage_count) * 100)
                          )}%`,
                        }}
                      />
                    </div>
                  ) : null}
                  <p className="mt-3 text-xs text-brand-dark">
                    A full document takes about 20 to 40 minutes, because it is written, audited and corrected before you get it. You can leave this
                    page: the work carries on, and the document appears in your history when it is ready.
                  </p>
                </div>
              )}
            </form>

            {result && (
              <div
                className={`mt-6 rounded-xl border p-4 ${
                  result.locked ? "border-[#BFE0D6] bg-mint/40" : "border-emerald-200 bg-emerald-50/50"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-slate-900">
                    {result.locked ? `${result.label} preview` : `${result.label} ready`}
                  </h3>
                  {!result.locked && (
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={copyResult}
                        className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                      >
                        {resultCopied ? "Copied" : "Copy"}
                      </button>
                      <button
                        type="button"
                        onClick={() => downloadWord(result.documentId)}
                        className="rounded-lg bg-brand px-3 py-1.5 text-xs font-medium text-white hover:bg-brand-dark"
                      >
                        Download Word
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          printText(topic || result.label, splitClarity(result.text).main);
                          recordDocumentEvent(result.documentId, "print");
                        }}
                        className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                      >
                        Print
                      </button>
                    </div>
                  )}
                </div>

                {result.locked ? (
                  <div className="mt-3">
                    <LockedPreview
                      text={result.text}
                      sections={result.sections}
                      totalWords={result.totalWords}
                      canUseCredit={hasProposalCredit}
                      unlocking={unlocking}
                      unlockStep={unlockStep}
                      onUnlock={handleUnlockResult}
                      error={unlockError}
                    />
                  </div>
                ) : (
                  <>
                    <p className="mt-1 text-xs text-slate-600">A copy has been saved to your history below.</p>
                    <div className="mt-3 max-h-96 overflow-y-auto whitespace-pre-wrap rounded-lg bg-white p-4 text-sm leading-relaxed text-slate-800">
                      {splitClarity(result.text).main}
                    </div>
                    <ClarityNote note={splitClarity(result.text).note} />
                    <ReferenceCheckNote note={splitClarity(result.text).verification} />
                  </>
                )}
              </div>
            )}
          </section>

          {/* Plan and credits */}
          <div className="space-y-6">
          <aside className="h-fit rounded-2xl bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-900">Plan and credits</h2>

            {billingError && <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{billingError}</p>}
            {!billing && !billingError && <p className="mt-3 text-sm text-slate-500">Loading...</p>}

            {billing && (
              <>
                <div className="mt-3 rounded-xl bg-slate-50 p-3">
                  <p className="text-sm font-semibold text-slate-900">{plan.name}</p>
                  <p className="text-xs text-slate-600">
                    {plan.is_subscribed ? `$${plan.monthly_price_usd} per month` : "Pay as you go"}
                  </p>
                </div>

                <div className="mt-5 space-y-5">
                  <CreditGauge
                    label="Proposals"
                    remaining={credits.proposals.remaining}
                    unlimited={credits.proposals.unlimited}
                    max={ALLOTMENT.proposals[plan.tier] ?? 1}
                  />
                  <CreditGauge
                    label="Dissertations"
                    remaining={credits.dissertations.remaining}
                    unlimited={credits.dissertations.unlimited}
                    max={ALLOTMENT.dissertations[plan.tier] ?? 1}
                  />
                  <CreditGauge
                    label="Practice data packs"
                    remaining={credits.data_simulations.remaining}
                    unlimited={credits.data_simulations.included_in_plan}
                    unlimitedLabel="Included"
                    max={1}
                    note={credits.data_simulations.included_in_plan ? "Included in your plan." : "Single purchases appear here."}
                  />
                </div>

                {credits.free_previews_remaining > 0 && (
                  <p className="mt-5 rounded-lg bg-mint px-3 py-2 text-xs text-brand-dark">
                    {credits.free_previews_remaining} free {credits.free_previews_remaining === 1 ? "preview" : "previews"} left. A preview shows the first few pages of a proposal.
                  </p>
                )}

                <button
                  type="button"
                  onClick={() => setPaywall({ target: null })}
                  className="mt-6 w-full rounded-lg border border-[#BFE0D6] bg-mint px-4 py-2 text-sm font-medium text-brand-dark hover:bg-mint"
                >
                  Add credits or upgrade
                </button>
              </>
            )}
          </aside>
          <CoverDetailsPanel />
        </div>
        </div>

        {/* Documents history */}
        <section id="history" className="scroll-mt-6 rounded-2xl bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-semibold text-slate-900">Your documents</h2>
            <select
              aria-label="Filter by type"
              value={typeFilter}
              onChange={(e) => {
                setTypeFilter(e.target.value);
                setPage(1);
              }}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700"
            >
              <option value="">All types</option>
              <option value="proposal">Proposals</option>
              <option value="field_data">Field data</option>
              <option value="dissertation">Dissertations</option>
            </select>
          </div>

          {docsError && <p className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{docsError}</p>}

          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500">
                  <th className="py-2 pr-4 font-medium">Topic</th>
                  <th className="py-2 pr-4 font-medium">Type</th>
                  <th className="py-2 pr-4 font-medium">Institution</th>
                  <th className="py-2 pr-4 font-medium">Created</th>
                  <th className="py-2 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className={docsLoading ? "opacity-50" : ""}>
                {docs.map((doc) => (
                  <tr key={doc.id} className="border-b border-slate-100">
                    <td className="max-w-xs truncate py-3 pr-4 font-medium text-slate-900">{doc.research_topic}</td>
                    <td className="py-3 pr-4">
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-700">
                        {DOC_TYPE_LABELS[doc.document_type] || doc.document_type}
                      </span>
                      {doc.is_unlocked === false && (
                        <span className="ml-1 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800">
                          Locked
                        </span>
                      )}
                    </td>
                    <td className="max-w-[12rem] truncate py-3 pr-4 text-slate-600">{doc.target_institution}</td>
                    <td className="whitespace-nowrap py-3 pr-4 text-slate-600">{formatDate(doc.created_at)}</td>
                    <td className="whitespace-nowrap py-3 text-right">
                      <button
                        type="button"
                        onClick={() => setViewDocId(doc.id)}
                        className="rounded-md px-2 py-1 text-xs font-medium text-brand hover:bg-mint"
                      >
                        {doc.is_unlocked === false ? "Preview" : "View"}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(doc)}
                        className="ml-1 rounded-md px-2 py-1 text-xs font-medium text-red-600 hover:bg-red-50"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {!docsLoading && docs.length === 0 && !docsError && (
              <p className="py-10 text-center text-sm text-slate-500">
                No documents yet. Generate your first one above.
              </p>
            )}
          </div>

          {pagination && pagination.total > 0 && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm text-slate-600">
              <span>
                Page {pagination.page} of {pagination.total_pages} · {pagination.total} document
                {pagination.total === 1 ? "" : "s"}
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page <= 1 || docsLoading}
                  className="rounded-lg border border-slate-300 px-3 py-1.5 font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Previous
                </button>
                <button
                  type="button"
                  onClick={() => setPage((p) => p + 1)}
                  disabled={!pagination.has_more || docsLoading}
                  className="rounded-lg border border-slate-300 px-3 py-1.5 font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </section>
      </main>


      {showGuide && <ExampleGuide onClose={() => setShowGuide(false)} />}

      {paywall && (
        <PaywallModal
          target={paywall.target}
          level={paywall.level || level}
          launchOffer={billing?.launch_offer}
          onClose={() => setPaywall(null)}
          onUnauthorized={goToLogin}
          onPaid={() => {
            setPaywall(null);
            setBanner({
              kind: "success",
              text: "Payment confirmed. Your credits have been updated. Open a locked document in the list below and press Unlock.",
            });
            refreshBilling();
            refreshDocs(page, typeFilter);
          }}
        />
      )}
      {viewDocId && (
        <DocumentModal
          docId={viewDocId}
          launchEligible={Boolean(billing?.launch_offer?.eligible)}
          onClose={() => setViewDocId(null)}
          onUnauthorized={goToLogin}
          onChanged={() => {
            refreshBilling();
            refreshDocs(page, typeFilter);
          }}
          onPaywall={(docLevel) => {
            setViewDocId(null);
            setPaywall({ target: "tier_1", level: docLevel || level });
          }}
          canUseCredit={hasProposalCredit}
        />
      )}
    </div>
  );
}
