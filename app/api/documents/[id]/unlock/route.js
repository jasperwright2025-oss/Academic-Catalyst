import { NextResponse, after } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { SUBSCRIPTION_SELECT, canPay } from "@/lib/payments/credits";
import { normalizeSubscription } from "@/lib/payments/plan";
import { normaliseLevel } from "@/lib/payments/levels";
import { startUnlockAudit, kickJob, ACTIVE_STATUSES } from "@/lib/generation/runner";

export const dynamic = "force-dynamic";

/**
 * POST /api/documents/:id/unlock
 * Checks that the client has a proposal credit for the document's level (or a plan), then starts the
 * pre-delivery audit and returns its job_id. When the audit passes, the runner spends the credit and
 * moves the full text into the document. Nothing is released, and nothing charged, before that.
 * With no credit left it answers PAYWALL_TRIGGERED so the page can open the payment popup.
 */
export async function POST(request, { params }) {
  try {
    const { id } = await params;

    // ---------- 1. Authenticate and find the document (RLS: only the owner's rows) ----------
    const supabase = await createClient();
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: "UNAUTHORIZED", message: "Unauthorized. Login required." },
        { status: 401 }
      );
    }

    const { data: doc, error: docErr } = await supabase
      .from("documents")
      .select("id, document_type, research_topic, target_institution, generated_content, is_unlocked, created_at")
      .eq("id", id)
      .eq("user_id", user.id)
      .maybeSingle();

    if (docErr) {
      console.error("Unlock document lookup error:", docErr);
      return NextResponse.json(
        { error: "DATABASE_ERROR", message: "Could not load the document." },
        { status: 500 }
      );
    }
    if (!doc) {
      return NextResponse.json({ error: "NOT_FOUND", message: "Document not found." }, { status: 404 });
    }
    if (doc.is_unlocked) {
      return NextResponse.json({ success: true, already_unlocked: true, document: doc });
    }
    if (doc.document_type !== "proposal") {
      return NextResponse.json(
        { error: "BAD_REQUEST", message: "Only proposals can be unlocked this way." },
        { status: 400 }
      );
    }

    // ---------- 2. Load the locked copy and its level (server-only table) ----------
    const admin = createAdminClient();
    const { data: secret, error: secretErr } = await admin
      .from("document_secrets")
      .select("content, academic_level")
      .eq("document_id", String(doc.id))
      .maybeSingle();

    if (secretErr || !secret?.content) {
      console.error("Unlock locked-content error:", secretErr);
      return NextResponse.json(
        { error: "DATABASE_ERROR", message: "The full document could not be found. You have not been charged." },
        { status: 500 }
      );
    }
    const level = normaliseLevel(secret.academic_level);

    // ---------- 3. The client must have a credit for this level (or a plan that covers it) ----------
    // It is spent when the audited document is released, so a held document costs nothing.
    const { data: sub } = await admin.from("subscriptions").select(SUBSCRIPTION_SELECT).eq("user_id", user.id).maybeSingle();
    if (!sub) {
      return NextResponse.json({ error: "DATABASE_ERROR", message: "Could not verify your credits." }, { status: 500 });
    }
    Object.assign(sub, normalizeSubscription(sub));
    if (!canPay(sub, "proposal", level)) {
      return NextResponse.json(
        {
          error: "PAYWALL_TRIGGERED",
          target: "tier_1",
          level,
          message: "Buy a proposal at this level or subscribe to unlock the full document.",
        },
        { status: 403 }
      );
    }

    // ---------- 4. One document at a time; pressing Unlock again follows the audit already running ----------
    const { data: active } = await admin
      .from("generation_jobs")
      .select("id, action_type, status, input, stage_index, stage_count, stage_label")
      .eq("user_id", user.id)
      .in("status", [...ACTIVE_STATUSES, "held"])
      .order("created_at", { ascending: false })
      .limit(10);
    const same = (active || []).find((j) => j.action_type === "audit_document" && j.input?.document_id === doc.id);
    if (same) return NextResponse.json({ success: true, job_id: same.id, stage_index: same.stage_index, stage_count: same.stage_count, stage_label: same.stage_label }, { status: 202 });
    if ((active || []).some((j) => ACTIVE_STATUSES.includes(j.status))) {
      return NextResponse.json({ error: "CONFLICT", message: "Another document is being written for you. Please unlock this one when it is finished." }, { status: 409 });
    }

    // ---------- 5. Start the pre-delivery audit; the document is released when it passes ----------
    const job = await startUnlockAudit(admin, { userId: user.id, doc, secret, level });
    if (!job) {
      return NextResponse.json({ error: "DATABASE_ERROR", message: "Could not start the final checks. You have not been charged." }, { status: 500 });
    }
    const origin = new URL(request.url).origin;
    after(() => kickJob(origin, job.id));
    return NextResponse.json({ success: true, job_id: job.id, stage_index: job.stage_index, stage_count: job.stage_count, stage_label: job.stage_label }, { status: 202 });
  } catch (error) {
    console.error("Unlock server error:", error);
    return NextResponse.json(
      { error: "SERVER_FAULT", message: "Could not unlock the document." },
      { status: 500 }
    );
  }
}
