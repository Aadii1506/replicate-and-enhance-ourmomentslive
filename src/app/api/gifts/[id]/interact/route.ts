import { db } from "@/db";
import { gifts, giftInteractions } from "@/db/schema";
import { eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

type Context = { params: Promise<{ id: string }> };

export async function POST(request: Request, context: Context) {
  const { id } = await context.params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return Response.json({ error: "Invalid gift" }, { status: 400 });
  const [gift] = await db.select({ id: gifts.id }).from(gifts).where(eq(gifts.id, id)).limit(1);
  if (!gift) return Response.json({ error: "Gift not found" }, { status: 404 });

  try {
    const body = await request.json();
    const kind = String(body.kind || "");
    let payload: Record<string, unknown> = {};

    if (kind === "reaction") {
      const emoji = String(body.emoji || "💖").slice(0, 12);
      payload = { emoji };
    } else if (kind === "guestbook") {
      const message = String(body.message || "").trim().slice(0, 500);
      const name = String(body.name || "A visitor").trim().slice(0, 60) || "A visitor";
      if (!message) return Response.json({ error: "Write a short note first" }, { status: 400 });
      payload = { name, message };
    } else if (kind === "response") {
      const choice = String(body.choice || "").trim().slice(0, 120);
      if (!choice) return Response.json({ error: "Choose a response" }, { status: 400 });
      payload = { choice };
    } else if (kind === "milestone") {
      const stage = String(body.stage || "").trim().slice(0, 60);
      payload = { stage };
    } else {
      return Response.json({ error: "Unsupported interaction" }, { status: 400 });
    }

    const [created] = await db.insert(giftInteractions).values({ giftId: id, kind, payload }).returning();
    return Response.json({ ok: true, interaction: created }, { status: 201 });
  } catch (error) {
    console.error("Interaction failed", error);
    return Response.json({ error: "Could not send your note" }, { status: 500 });
  }
}
