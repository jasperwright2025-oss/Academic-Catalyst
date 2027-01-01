import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { Anthropic } from "@anthropic-ai/sdk";
import { AI_PAUSED_MESSAGE, isAiLimitError } from "@/lib/generation/aiLimit";
import { LEGAL } from "@/lib/legal";

// A one-token request to the smallest model (Simon's Yes, 1 Jan 2027), so a usage limit or an empty
// credit balance shows as "down" within minutes. Kept for 15 minutes per server instance: well under
// USD 0.05 a month. AI_PROBE_MODEL overrides the model.
let aiProbe = { at: 0, value: null };
async function aiReachable() {
  if (aiProbe.value && Date.now() - aiProbe.at < 15 * 60 * 1000) return aiProbe.value;
  let value = "ok";
  try {
    const anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY, timeout: 8000, maxRetries: 0 });
    await anthropic.messages.create({
      model: process.env.AI_PROBE_MODEL || "claude-haiku-5-5",
      max_tokens: 1,
      messages: [{ role: "user", content: "." }],
    });
  } catch (err) {
    value = isAiLimitError(err) ? "stopped: AI usage limit or credit reached" : "error";
    console.error("AI probe error:", err?.status, String(err?.error?.error?.message || err?.message || "").slice(0, 200));
  }
  aiProbe = { at: Date.now(), value };
  return value;
}

export const dynamic = "force-dynamic";
export const maxDuration = 20;

// Without these the site cannot run at all: status "down" (HTTP 503).
const REQUIRED_SETTINGS = [
  "NEXT_PUBLIC_SUPABASE_URL",
  "NEXT_PUBLIC_SUPABASE_ANON_KEY",
  "SUPABASE_SERVICE_ROLE_KEY",
  "ANTHROPIC_API_KEY",
];

// Without these one feature breaks quietly: status "degraded".
const FEATURE_SETTINGS = {
  email: ["RESEND_API_KEY"],
  signup_check: ["TURNSTILE_SECRET_KEY", "NEXT_PUBLIC_TURNSTILE_SITE_KEY"],
};

const HOUR = 60 * 60 * 1000;

async function openAlexReachable() {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 4000);
  try {
    // Same access as the real literature search: contact address plus the API key when set.
    // Without them OpenAlex refuses requests from Vercel's shared addresses with 429.
    const params = new URLSearchParams({ "per-page": "1", select: "id", mailto: LEGAL.contactEmail });
    if (process.env.OPENALEX_API_KEY) params.set("api_key", process.env.OPENALEX_API_KEY);
    const res = await fetch(`https://api.openalex.org/works?${params}`, {
      signal: controller.signal,
      cache: "no-store",
    });
    return res.ok ? "ok" : `error ${res.status}`;
  } catch {
    return "unreachable";
  } finally {
    clearTimeout(timer);
  }
}

/**
 * GET /api/health
 * For uptime monitors: 200 with status "ok" or "degraded" while the site works, 503 when it does not.
 * A keyword monitor on "status":"ok" therefore alerts on "degraded" as well as "down".
 * Reports only yes/no checks and counts, never settings values or customer data.
 */
export async function GET() {
  const started = Date.now();
  const checks = {};
  const warnings = [];

  const missing = REQUIRED_SETTINGS.filter((key) => !process.env[key]);
  checks.settings = missing.length ? `missing ${missing.length}` : "ok";

  for (const [feature, keys] of Object.entries(FEATURE_SETTINGS)) {
    const absent = keys.filter((key) => !process.env[key]);
    checks[feature] = absent.length ? "not configured" : "ok";
    if (absent.length) warnings.push(feature);
  }

  const literaturePromise = openAlexReachable();
  const aiPromise = process.env.ANTHROPIC_API_KEY ? aiReachable() : Promise.resolve("error");

  let databaseOk = false;
  try {
    const admin = createAdminClient();
    const { error } = await admin.from("subscriptions").select("id", { head: true, count: "exact" }).limit(1);
    databaseOk = !error;
    checks.database = error ? "error" : "ok";

    if (databaseOk) {
      const now = Date.now();
      const since = (ms) => new Date(now - ms).toISOString();
      const count = (table) => admin.from(table).select("id", { head: true, count: "exact" });

      const [stuck, failed, aiPaused, auditPaused, helpWaiting, paymentsWaiting, held] = await Promise.all([
        count("generation_jobs").in("status", ["queued", "running"]).lt("updated_at", since(15 * 60 * 1000)),
        count("generation_jobs").eq("status", "failed").gte("updated_at", since(HOUR)),
        count("generation_jobs").eq("status", "failed").eq("error", AI_PAUSED_MESSAGE).gte("updated_at", since(HOUR)),
        // An audit stopped by the usage limit is held, not failed.
        count("generation_jobs").eq("status", "held").eq("audit->>held_reason", "ai_usage_limit").gte("updated_at", since(HOUR)),
        // Help requests nobody has picked up for a day.
        count("support_requests").eq("status", "open").lt("created_at", since(24 * HOUR)),
        // Mobile money payments a student has submitted and is waiting on for over 12 hours.
        count("transactions").eq("status", "awaiting_review").lt("created_at", since(12 * HOUR)),
        // Paid documents the pre-delivery audit would not pass: a client is waiting.
        count("generation_jobs").eq("status", "held"),
      ]);

      checks.ai_writing = aiPaused.count || auditPaused.count ? "stopped: AI usage limit reached" : "ok";
      checks.stuck_documents = stuck.count ?? 0;
      checks.failed_documents_last_hour = failed.count ?? 0;
      checks.help_requests_waiting_over_24h = helpWaiting.error ? "error" : helpWaiting.count ?? 0;
      checks.payments_waiting_over_12h = paymentsWaiting.error ? "error" : paymentsWaiting.count ?? 0;

      checks.documents_held_by_audit = held.error ? "error" : held.count ?? 0;

      if (checks.documents_held_by_audit !== 0) warnings.push("documents_held_by_audit");
      if (checks.stuck_documents > 0) warnings.push("stuck_documents");
      if (checks.failed_documents_last_hour > 2) warnings.push("failed_documents_last_hour");
      if (checks.help_requests_waiting_over_24h !== 0) warnings.push("help_requests_waiting_over_24h");
      if (checks.payments_waiting_over_12h !== 0) warnings.push("payments_waiting_over_12h");
    }
  } catch {
    checks.database = "error";
  }

  checks.literature_search = await literaturePromise;
  if (checks.literature_search !== "ok") warnings.push("literature_search");

  const ai = await aiPromise;
  checks.ai_probe = ai;
  if (ai.startsWith("stopped")) checks.ai_writing = "stopped: AI usage limit reached";
  else if (ai !== "ok") warnings.push("ai_probe");

  const down = !databaseOk || missing.length > 0 || String(checks.ai_writing || "").startsWith("stopped");
  const status = down ? "down" : warnings.length ? "degraded" : "ok";

  return NextResponse.json(
    {
      status,
      ...(warnings.length && !down ? { warnings } : {}),
      checks,
      checked_in_ms: Date.now() - started,
      time: new Date().toISOString(),
    },
    { status: down ? 503 : 200, headers: { "Cache-Control": "no-store" } }
  );
}
