"use client";

import Logo from "@/components/site/Logo";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { register, login } from "@/lib/api/client";
import { PENDING_COVER_KEY } from "@/components/CoverDetailsPanel";
import { LEGAL } from "@/lib/legal";
import { AUDIENCE_LINE } from "@/lib/site/content";
import TurnstileWidget, { TURNSTILE_ENABLED } from "@/components/TurnstileWidget";

const MIN_PASSWORD_LENGTH = 8;

export default function RegisterPage() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [position, setPosition] = useState("");
  const [affiliation, setAffiliation] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [accountCreated, setAccountCreated] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [captchaToken, setCaptchaToken] = useState("");
  const [captchaReset, setCaptchaReset] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [inviteCode, setInviteCode] = useState("");

  // Invite links look like /register?invite=CODE
  useEffect(() => {
    try {
      const code = new URLSearchParams(window.location.search).get("invite");
      if (code) setInviteCode(code.trim().toUpperCase().slice(0, 32));
    } catch {
      // ignore
    }
  }, []);

  function validate() {
    if (!fullName.trim()) return "Please enter your full name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return "Please enter a valid email address.";
    }
    if (password.length < MIN_PASSWORD_LENGTH) {
      return `Your password must be at least ${MIN_PASSWORD_LENGTH} characters long.`;
    }
    if (password !== confirmPassword) return "The two passwords do not match.";
    if (!agreed) return "Please confirm that you accept the Terms of Service and the Privacy Policy to continue.";
    if (TURNSTILE_ENABLED && !captchaToken) return "Please complete the security check.";
    return "";
  }

  const coverDetails = () => ({
    full_name: fullName.trim(),
    position: position.trim(),
    affiliation: affiliation.trim(),
  });

  // Saves the cover page details to the account (best effort, never blocks sign up).
  async function saveCoverDetails() {
    try {
      await fetch("/api/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(coverDetails()),
      });
    } catch {
      // The dashboard lets the customer add them later.
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (submitting) return;
    setError("");

    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    const cleanEmail = email.trim();
    setSubmitting(true);
    try {
      localStorage.removeItem(PENDING_COVER_KEY); // forget details from any earlier attempt
    } catch {
      // ignore
    }

    // 1. Create the account
    try {
      await register({
        email: cleanEmail,
        password,
        full_name: fullName.trim(),
        turnstile_token: captchaToken,
        invite_code: inviteCode || undefined,
      });
    } catch (err) {
      // The security check works only once, so bring it back for the next attempt.
      setCaptchaReset((n) => n + 1);
      if (inviteCode && err?.code === "EMAIL_IN_USE") {
        setError(`You already have an account. Sign in, then enter your code ${inviteCode} in the "Have an invite code?" box on your Home page.`);
      } else {
        setError(err.message || "We could not create your account. Please try again.");
      }
      setSubmitting(false);
      return;
    }

    // 2. Sign in straight away. This fails if the project requires email
    //    confirmation first, in which case we show a message instead.
    try {
      await login({ email: cleanEmail, password });
      await saveCoverDetails();
      router.push("/dashboard");
      router.refresh();
    } catch {
      // Not signed in yet (email confirmation), so keep the details for the first visit to the dashboard.
      try {
        localStorage.setItem(
          PENDING_COVER_KEY,
          JSON.stringify({ email: cleanEmail.toLowerCase(), details: coverDetails() })
        );
      } catch {
        // ignore
      }
      setAccountCreated(true);
      setSubmitting(false);
    }
  }

  if (accountCreated) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-paper px-4 py-12 font-sans text-ink">
        <div className="w-full max-w-md rounded-2xl bg-white p-8 text-center shadow-lg">
          <h1 className="font-serif text-3xl font-medium text-ink">Your account is ready</h1>
          <p className="mt-3 text-sm text-slate-600">
            Please check your inbox, and your spam folder, for an email from us and click the confirmation link.
            Then sign in. If nothing arrives within a few minutes, write to {LEGAL.contactEmail}.
          </p>
          <Link
            href="/login"
            className="mt-6 inline-block w-full rounded-lg bg-brand px-4 py-2.5 font-medium text-white transition hover:bg-brand-dark"
          >
            Go to sign in
          </Link>
        </div>
      </main>
    );
  }

  const inputClass =
    "mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-900 outline-none focus:border-brand focus:ring-2 focus:ring-[#BFE0D6] disabled:opacity-60";

  return (
    <main className="flex min-h-screen items-center justify-center bg-paper px-4 py-12 font-sans text-ink">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-lg">
        <Link href="/" className="mb-6 flex items-center gap-2 text-ink">
          <Logo />
          <span className="font-serif text-lg font-semibold">Academic Catalyst</span>
        </Link>
        <h1 className="font-serif text-3xl font-medium text-ink">Create your account</h1>
        <p className="mt-1 text-sm text-slate-600">
          Plan, write and review research. {AUDIENCE_LINE}
        </p>
        {inviteCode && (
          <p className="mt-4 rounded-lg border border-[#F2A93B] bg-[#FFF6E8] px-3 py-2 text-sm text-ink">
            You have been invited. Create your account and your first full research proposal is free, at any
            level. Afterwards we would value two minutes of your feedback.
          </p>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
          <div>
            <label htmlFor="full_name" className="block text-sm font-medium text-slate-700">
              Full name
            </label>
            <input
              id="full_name"
              type="text"
              autoComplete="name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              disabled={submitting}
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="position" className="block text-sm font-medium text-slate-700">
              Position or title <span className="font-normal text-slate-500">(optional)</span>
            </label>
            <input
              id="position"
              type="text"
              autoComplete="organization-title"
              value={position}
              onChange={(e) => setPosition(e.target.value)}
              disabled={submitting}
              placeholder="For example: Assistant Lecturer"
              maxLength={200}
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="affiliation" className="block text-sm font-medium text-slate-700">
              Organisation or department <span className="font-normal text-slate-500">(optional)</span>
            </label>
            <input
              id="affiliation"
              type="text"
              autoComplete="organization"
              value={affiliation}
              onChange={(e) => setAffiliation(e.target.value)}
              disabled={submitting}
              placeholder="For example: Faculty of Veterinary Medicine, Makerere University"
              maxLength={200}
              className={inputClass}
            />
            <p className="mt-1 text-xs text-slate-500">
              These appear on the cover page of your documents. You can add more details later.
            </p>
          </div>

          <div>
            <label htmlFor="email" className="block text-sm font-medium text-slate-700">
              Email address
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={submitting}
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-slate-700">
              Password
            </label>
            <input
              id="password"
              type="password"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={submitting}
              className={inputClass}
            />
            <p className="mt-1 text-xs text-slate-500">
              At least {MIN_PASSWORD_LENGTH} characters.
            </p>
          </div>

          <div>
            <label htmlFor="confirm_password" className="block text-sm font-medium text-slate-700">
              Confirm password
            </label>
            <input
              id="confirm_password"
              type="password"
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              disabled={submitting}
              className={inputClass}
            />
          </div>

          <label className="flex items-start gap-3 text-xs text-slate-600">
            <input
              type="checkbox"
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
              disabled={submitting}
              className="mt-0.5 h-4 w-4 rounded border-slate-300 text-brand"
            />
            <span>
              I accept the{" "}
              <Link href="/terms" target="_blank" className="font-medium text-brand hover:underline">
                Terms of Service
              </Link>{" "}
              and the{" "}
              <Link href="/privacy" target="_blank" className="font-medium text-brand hover:underline">
                Privacy Policy
              </Link>
              , and I consent to my data being processed for the purpose of handling my requests.
            </span>
          </label>

          <TurnstileWidget onToken={setCaptchaToken} resetKey={captchaReset} />

          <div aria-live="polite">
            {error && (
              <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
                {error}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-lg bg-brand px-4 py-2.5 font-medium text-white transition hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? "Creating your account..." : "Create account"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          Already have an account?{" "}
          <Link href="/login" className="font-medium text-brand hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </main>
  );
}
