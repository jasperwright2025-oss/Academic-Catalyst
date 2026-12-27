import Link from "next/link";
import SiteHeader from "@/components/site/SiteHeader";
import SiteFooter from "@/components/site/SiteFooter";
import { SITE, whatsappHref } from "@/lib/site/content";

export const metadata = {
  title: "How to pay with USDT",
  description:
    "Paying for Academic Catalyst from outside Uganda: buy USDT with your local mobile money or bank, then send it on the TRON (TRC20) network. Step by step.",
  alternates: { canonical: "/pay-with-usdt" },
  openGraph: { title: "How to pay with USDT", url: `${SITE.url}/pay-with-usdt` },
};

const STEPS = [
  [
    "Open an account on an exchange that offers P2P trading in your country",
    "Binance is one widely used option, and it is free to join. Sign up with your email, then complete its identity check with your national ID or passport. The check usually takes minutes, sometimes a day. P2P options differ from country to country, so confirm that you can buy with your local currency before you start.",
  ],
  [
    "Buy USDT on P2P with your mobile money or bank",
    "Open P2P, choose Buy, select USDT and your local currency, and filter by the payment method you use (for example M-Pesa, MTN, Airtel or a bank transfer). Pick a verified seller with many completed trades and a high completion rate. Start the order, pay the seller the exact amount shown from your own account, then tap that you have paid. The exchange holds the seller's USDT until they release it to you, usually within minutes. Buy about 2 USDT more than the price, to cover the withdrawal fee.",
  ],
  [
    "Start your order on Academic Catalyst",
    "Sign in, choose what you want to buy, and select Crypto (USDT). The checkout shows our TRON address and an exact amount for your order, for example 80.037 USDT. The decimals identify your payment, so use that amount exactly.",
  ],
  [
    "Withdraw to our address on the TRON (TRC20) network",
    "In your exchange wallet, choose Withdraw, select USDT, paste our address (copy it, never type it) and choose the network TRX / TRON (TRC20). Check the amount that will be received: it must equal the exact amount on our checkout. Most exchanges take their fee from what you send, so add the fee on top.",
  ],
  [
    "Wait on the checkout page",
    "The checkout watches for your payment and confirms it once exactly that amount arrives, normally within a few minutes. A person then approves it, usually within a few hours, and your credit appears. You can leave the page; the purchase appears in your dashboard when it is confirmed.",
  ],
];

const SAFETY = [
  "Send only on TRON (TRC20). USDT sent on any other network (BEP20, ERC20, Solana and others) cannot be recognised or recovered.",
  "Send the exact amount shown, after fees. A different amount is not matched to your order.",
  "Copy and paste the address from your own checkout page, and check the first and last few characters before you confirm.",
  "On P2P, never tap \"payment received\" or release coins as a buyer, and never pay a seller outside the exchange's order page.",
  "Nobody from Academic Catalyst will ever ask you for your exchange password, codes or recovery phrase.",
];

const QUESTIONS = [
  [
    "I am in Uganda. Should I use USDT?",
    "No need. Pay with MTN or Airtel mobile money at checkout: it is simpler and has no exchange fees.",
  ],
  [
    "How much USDT do I need?",
    "Prices are in US dollars and 1 USDT is worth about 1 US dollar. Buy the price plus about 2 USDT for the withdrawal fee. Any small balance left over stays in your own wallet.",
  ],
  [
    "I sent the wrong amount or the payment has not been confirmed.",
    "Do not send it again. Message us on WhatsApp with your order number and the transaction ID (TxID) from your exchange, and we will check it on the blockchain and sort it out.",
  ],
  [
    "Can I pay by card instead?",
    "Not yet. Card payments are coming; until then, mobile money and USDT are the two ways to pay.",
  ],
];

export default function PayWithUsdtPage() {
  return (
    <div className="min-h-screen bg-paper font-sans text-ink">
      <SiteHeader />
      <main className="mx-auto max-w-3xl px-6 pb-24 pt-14 sm:pt-20">
        <p className="text-[13px] font-semibold uppercase tracking-wider text-brand">Paying from outside Uganda</p>
        <h1 className="mt-3 font-serif text-5xl font-medium leading-[1.06] tracking-tight">How to pay with USDT</h1>
        <p className="mt-6 text-lg leading-relaxed text-ink-soft">
          USDT is a digital dollar: one USDT is worth about one US dollar. If you are outside Uganda, you can buy it with
          your own mobile money or bank account and use it to pay for Academic Catalyst. It takes about 15 minutes the
          first time, and less after that.
        </p>

        <section className="mt-14">
          <h2 className="font-serif text-3xl font-medium">Five steps</h2>
          <ol className="mt-6 space-y-6">
            {STEPS.map(([title, body], i) => (
              <li key={title} className="flex gap-4">
                <span className="flex h-9 w-9 flex-none items-center justify-center rounded-full bg-brand font-semibold text-white">{i + 1}</span>
                <div>
                  <h3 className="text-lg font-semibold">{title}</h3>
                  <p className="mt-1.5 leading-relaxed text-ink-soft">{body}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="mt-14 rounded-2xl border border-amber-200 bg-amber-50 p-6">
          <h2 className="font-serif text-2xl font-medium text-amber-950">Before you send: five safety checks</h2>
          <ul className="mt-4 list-disc space-y-2 pl-5 leading-relaxed text-amber-950">
            {SAFETY.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </section>

        <section className="mt-14">
          <h2 className="font-serif text-3xl font-medium">Questions</h2>
          <div className="mt-6 divide-y divide-line border-y border-line">
            {QUESTIONS.map(([q, a]) => (
              <details key={q} className="group py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-semibold">
                  {q}
                  <span aria-hidden="true" className="text-brand transition group-open:rotate-45">+</span>
                </summary>
                <p className="mt-3 leading-relaxed text-ink-soft">{a}</p>
              </details>
            ))}
          </div>
        </section>

        <div className="mt-12 flex flex-wrap gap-3">
          <Link href="/pricing" className="rounded-full bg-brand px-5 py-3 text-sm font-semibold text-white hover:bg-brand-dark">
            See prices
          </Link>
          <a
            href={whatsappHref("Hello Academic Catalyst, I would like help paying with USDT.")}
            className="rounded-full border border-line px-5 py-3 text-sm font-semibold hover:border-brand"
          >
            Ask for help on WhatsApp
          </a>
        </div>
        <p className="mt-6 text-sm text-muted">
          Digital currencies can change in value and are regulated differently from country to country. Check the rules
          where you live, and only buy what you need for your purchase.
        </p>
      </main>
      <SiteFooter />
    </div>
  );
}
