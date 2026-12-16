import { sendEmail } from "@/lib/email";

// Tells the owner that a new account was created, so a welcome email can follow (approved by Simon, 14 Dec 2026).
// Never include a password, code or link with a token. Mail to admin@ reaches the owner's Gmail through
// /api/email/inbound, which puts "[admin@]" in front of the subject, so the subject here does not repeat it.
// A failed notice never affects the sign-up, and the address is never written to the logs.
const clean = (v) => String(v || "not given").replace(/\s+/g, " ").trim().slice(0, 120);

export async function notifyNewAccount({ email, fullName, createdAt }) {
  try {
    const when = new Date(createdAt || Date.now()).toLocaleString("en-GB", { timeZone: "Africa/Kampala" });
    const sent = await sendEmail({
      to: "admin@academic-catalyst.app",
      subject: "New account",
      text: `A new account was created.\n\nName: ${clean(fullName)}\nEmail: ${clean(email)}\nCreated: ${when} EAT`,
    });
    if (!sent) console.error("New account notice failed: not sent");
  } catch (err) {
    console.error("New account notice failed:", err?.name || "unknown error");
  }
}
