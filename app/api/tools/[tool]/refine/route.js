import { NextResponse } from "next/server";
import { isAiLimitError, alertAiLimit, AI_PAUSED_MESSAGE } from "@/lib/generation/aiLimit";
import { WebSearchUnavailableError } from "@/lib/generation/claude";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { TOOL_KEYS, refineUsage } from "@/lib/tools/limits";
import { ToolOutputError } from "@/lib/tools/run";
import { refineRun } from "@/lib/tools/refine";
import { limitRun } from "@/lib/tools/visibility";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

const LIVE_TOOLS = ["topic_validator", "smart_objectives", "methodology", "literature_review"];
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * POST /api/tools/:tool/refine  { run_id, instruction }
 * Revises one of the user's saved results and saves the revision as a new result in the same project.
 */
export async function POST(request, { params }) {
  const startedAt = Date.now();
  const tool = TOOL_KEYS[(await params).tool];
  if (!LIVE_TOOLS.includes(tool)) {
    return NextResponse.json({ error: "NOT_FOUND", message: "This tool is not available yet." }, { status: 404 });
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "UNAUTHORIZED", message: "Please log in to refine a result." }, { status: 401 });

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "BAD_REQUEST", message: "Invalid request." }, { status: 400 });
  }
  const instruction = String(body.instruction ?? "").trim().slice(0, 600);
  if (instruction.length < 3) {
    return NextResponse.json({ error: "BAD_REQUEST", message: "Please say what you would like changed." }, { status: 400 });
  }
  if (!UUID.test(String(body.run_id || ""))) {
    return NextResponse.json({ error: "BAD_REQUEST", message: "Choose a saved result to refine." }, { status: 400 });
  }

  // Row-level security limits this read to the user's own results.
  const { data: prior } = await supabase
    .from("tool_runs")
    .select("id, project_id, input, output")
    .eq("id", body.run_id)
    .eq("user_id", user.id)
    .eq("tool", tool)
    .maybeSingle();
  if (!prior?.output) {
    return NextResponse.json({ error: "NOT_FOUND", message: "That result could not be found." }, { status: 404 });
  }

  const admin = createAdminClient();
  const usage = await refineUsage(admin, user.id, tool);
  if (!usage.unlimited && usage.remaining <= 0) {
    return NextResponse.json(
      {
        error: "LIMIT_REACHED",
        message: "You have used this month's free changes for this tool. They reset on the 1st, or choose a plan for unlimited changes.",
        usage,
      },
      { status: 402 }
    );
  }

  let revised;
  try {
    revised = await refineRun(tool, prior, instruction, { deadlineMs: startedAt + 270 * 1000 });
  } catch (err) {
    if (err instanceof WebSearchUnavailableError) {
      return NextResponse.json(
        { error: "SEARCH_UNAVAILABLE", message: "The study search is unavailable right now. Nothing was counted. Please try again shortly." },
        { status: 503 }
      );
    }
    if (isAiLimitError(err)) {
      await alertAiLimit(admin, err);
      console.error("Refine error: AI usage limit reached", tool);
      return NextResponse.json({ error: "AI_PAUSED", message: AI_PAUSED_MESSAGE.replace("You have not been charged", "Nothing was counted") }, { status: 503 });
    }
    console.error("Refine error:", tool, err?.status, err?.message);
    return NextResponse.json(
      {
        error: err instanceof ToolOutputError ? "NO_RESULT" : "SERVER_FAULT",
        message: "The change could not be made this time. Nothing was counted. Please try again.",
      },
      { status: 502 }
    );
  }

  const { data: run, error: runErr } = await admin
    .from("tool_runs")
    .insert({ user_id: user.id, project_id: prior.project_id, tool, input: revised.input, output: revised.output })
    .select("id, project_id, input, output, created_at")
    .single();
  if (runErr) console.error("Refine save error:", runErr);
  if (prior.project_id) {
    await supabase.from("projects").update({ updated_at: new Date().toISOString() }).eq("id", prior.project_id);
  }

  const usageAfter = await refineUsage(admin, user.id, tool);
  const saved = run || { project_id: prior.project_id, input: revised.input, output: revised.output, created_at: new Date().toISOString() };
  return NextResponse.json({ run: limitRun({ ...saved, tool }, usageAfter.unlimited), refine_usage: usageAfter });
}
