import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { referralCodeFor, REFERRAL_PER_USER_CAP } from "@/lib/referrals";

// The signed-in user's referral code and how many extra previews they have earned.
export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "UNAUTHORIZED", message: "Please sign in first." }, { status: 401 });
  try {
    const admin = createAdminClient();
    const code = await referralCodeFor(admin, user.id);
    const { count: rewarded } = await admin
      .from("referrals")
      .select("id", { count: "exact", head: true })
      .eq("referrer_id", user.id)
      .not("rewarded_at", "is", null);
    return NextResponse.json({ code, rewarded: rewarded ?? 0, per_month: REFERRAL_PER_USER_CAP });
  } catch (err) {
    console.error("Referral code error:", err?.message);
    return NextResponse.json({ error: "SERVER_FAULT", message: "Could not load your share link." }, { status: 500 });
  }
}
