import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { findGuidelines } from "@/lib/guidelines/library";

export const dynamic = "force-dynamic";

// GET /api/guidelines?institution=...&action=...  ->  whether the library holds approved
// guidelines for this institution and document type. Only the label is returned, not the rules.
export async function GET(request) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "UNAUTHORIZED", message: "Login required." }, { status: 401 });

    const url = new URL(request.url);
    const institution = String(url.searchParams.get("institution") || "").slice(0, 300);
    const action = String(url.searchParams.get("action") || "");
    const row = await findGuidelines(createAdminClient(), institution, action);
    if (!row) return NextResponse.json({ success: true, match: null });
    return NextResponse.json({
      success: true,
      match: { institution: row.institution, document_type: row.document_type, version_label: row.version_label },
    });
  } catch (error) {
    console.error("Guidelines lookup error:", error);
    return NextResponse.json({ success: true, match: null });
  }
}
