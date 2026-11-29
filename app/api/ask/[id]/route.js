import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { styleKey } from "@/lib/tools/references";

export const dynamic = "force-dynamic";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

async function ownChat(params) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: NextResponse.json({ error: "UNAUTHORIZED", message: "Unauthorized. Login required." }, { status: 401 }) };
  if (!UUID.test(String(id))) return { error: NextResponse.json({ error: "NOT_FOUND", message: "Not found." }, { status: 404 }) };
  const { data: chat } = await supabase
    .from("research_chats")
    .select("id, title, project_id, citation_style, documents, created_at, updated_at")
    .eq("id", id)
    .eq("user_id", user.id)
    .maybeSingle();
  if (!chat) return { error: NextResponse.json({ error: "NOT_FOUND", message: "That conversation could not be found." }, { status: 404 }) };
  return { supabase, user, chat };
}

const publicChat = (c) => ({ ...c, documents: (c.documents || []).map((d) => ({ name: d.name, words: d.words })) });

/** GET /api/ask/:id -> { chat, messages } */
export async function GET(request, { params }) {
  const { error, supabase, chat } = await ownChat(params);
  if (error) return error;
  const { data: messages } = await supabase
    .from("research_messages")
    .select("id, role, content, meta, created_at")
    .eq("chat_id", chat.id)
    .order("created_at", { ascending: true })
    .limit(200);
  return NextResponse.json({ chat: publicChat(chat), messages: messages || [] });
}

/** PATCH /api/ask/:id  { citation_style?, title?, remove_document? (index) } */
export async function PATCH(request, { params }) {
  const { error, chat } = await ownChat(params);
  if (error) return error;
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "BAD_REQUEST", message: "Invalid request." }, { status: 400 });
  }
  const changes = {};
  if (body.citation_style) changes.citation_style = styleKey(body.citation_style);
  if (typeof body.title === "string" && body.title.trim()) changes.title = body.title.trim().slice(0, 90);
  if (Number.isInteger(body.remove_document)) {
    changes.documents = (chat.documents || []).filter((_, i) => i !== body.remove_document);
  }
  if (!Object.keys(changes).length) return NextResponse.json({ chat: publicChat(chat) });
  const { data, error: upErr } = await createAdminClient()
    .from("research_chats")
    .update(changes)
    .eq("id", chat.id)
    .select("id, title, project_id, citation_style, documents, created_at, updated_at")
    .single();
  if (upErr) return NextResponse.json({ error: "DATABASE_ERROR", message: "Could not save the change." }, { status: 500 });
  return NextResponse.json({ chat: publicChat(data) });
}

/** DELETE /api/ask/:id  removes the conversation, its messages and its document text. */
export async function DELETE(request, { params }) {
  const { error, chat } = await ownChat(params);
  if (error) return error;
  const { error: delErr } = await createAdminClient().from("research_chats").delete().eq("id", chat.id);
  if (delErr) return NextResponse.json({ error: "DATABASE_ERROR", message: "Could not delete the conversation." }, { status: 500 });
  return NextResponse.json({ deleted: true });
}
