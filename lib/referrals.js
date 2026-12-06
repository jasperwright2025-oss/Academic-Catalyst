// Referrals: a personal share link, and one extra free proposal preview for each friend who
// signs up through it and runs a planning tool. Server only (uses the service-role client).
import crypto from "node:crypto";

// Each preview costs about USD 2.60 of AI usage; Simon approved about USD 13 a month (6 Dec 2026).
export const REFERRAL_MONTHLY_CAP = Number(process.env.REFERRAL_MONTHLY_CAP || 5);
export const REFERRAL_PER_USER_CAP = 3;

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no 0/O or 1/I
export const REF_PATTERN = /^[A-Z2-9]{6}$/;

export function cleanRef(value) {
  const code = String(value || "").trim().toUpperCase();
  return REF_PATTERN.test(code) ? code : null;
}

function newCode() {
  const bytes = crypto.randomBytes(6);
  return Array.from(bytes, (b) => ALPHABET[b % ALPHABET.length]).join("");
}

function monthStartIso() {
  const now = new Date();
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1)).toISOString();
}

// The user's code, created on first use.
export async function referralCodeFor(admin, userId) {
  const { data: existing } = await admin.from("referral_codes").select("code").eq("user_id", userId).maybeSingle();
  if (existing?.code) return existing.code;
  for (let i = 0; i < 5; i++) {
    const code = newCode();
    const { error } = await admin.from("referral_codes").insert({ user_id: userId, code });
    if (!error) return code;
    // A clash on user_id means another request created it first.
    const { data: again } = await admin.from("referral_codes").select("code").eq("user_id", userId).maybeSingle();
    if (again?.code) return again.code;
  }
  throw new Error("Could not create a referral code");
}

// At sign-up: record who referred this new account. Never blocks sign-up.
export async function recordReferral(admin, referredId, ref) {
  const code = cleanRef(ref);
  if (!code) return;
  try {
    const { data: owner } = await admin.from("referral_codes").select("user_id").eq("code", code).maybeSingle();
    if (!owner?.user_id || owner.user_id === referredId) return;
    const { error } = await admin.from("referrals").insert({ referrer_id: owner.user_id, referred_id: referredId });
    if (error) console.error("Referral record error:", error.message);
  } catch (err) {
    console.error("Referral record error:", err?.message);
  }
}

// After a referred user's successful tool run: reward the referrer once, within the caps.
// Never blocks the tool run.
export async function rewardReferral(admin, referredId) {
  try {
    const { data: ref } = await admin
      .from("referrals")
      .select("id, referrer_id")
      .eq("referred_id", referredId)
      .is("rewarded_at", null)
      .maybeSingle();
    if (!ref) return;

    const since = monthStartIso();
    const { count: total } = await admin
      .from("referrals")
      .select("id", { count: "exact", head: true })
      .gte("rewarded_at", since);
    if ((total ?? 0) >= REFERRAL_MONTHLY_CAP) return;
    const { count: mine } = await admin
      .from("referrals")
      .select("id", { count: "exact", head: true })
      .eq("referrer_id", ref.referrer_id)
      .gte("rewarded_at", since);
    if ((mine ?? 0) >= REFERRAL_PER_USER_CAP) return;

    // Claim the reward first, so two requests cannot both pay it.
    const { data: claimed } = await admin
      .from("referrals")
      .update({ rewarded_at: new Date().toISOString() })
      .eq("id", ref.id)
      .is("rewarded_at", null)
      .select("id");
    if (!claimed || claimed.length !== 1) return;

    const { data: sub } = await admin.from("subscriptions").select("bonus_previews").eq("user_id", ref.referrer_id).maybeSingle();
    const { error } = await admin
      .from("subscriptions")
      .update({ bonus_previews: (sub?.bonus_previews || 0) + 1 })
      .eq("user_id", ref.referrer_id);
    if (error) {
      console.error("Referral reward error:", error.message);
      await admin.from("referrals").update({ rewarded_at: null }).eq("id", ref.id);
    }
  } catch (err) {
    console.error("Referral reward error:", err?.message);
  }
}
