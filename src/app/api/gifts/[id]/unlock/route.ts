import { db } from "@/db";
import { gifts } from "@/db/schema";
import { eq } from "drizzle-orm";
import { serializeGift } from "@/lib/db-gifts";

export const dynamic = "force-dynamic";

type Context = { params: Promise<{ id: string }> };

export async function POST(request: Request, context: Context) {
  const { id } = await context.params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return Response.json({ error: "Invalid gift" }, { status: 400 });
  try {
    const body = await request.json();
    const code = String(body.code || "").trim();
    const [row] = await db.select().from(gifts).where(eq(gifts.id, id)).limit(1);
    if (!row) return Response.json({ error: "Gift not found" }, { status: 404 });
    if (!row.accessCode && row.unlockAt && row.unlockAt.getTime() > Date.now()) {
      return Response.json({ error: "This surprise is still waiting for its special time." }, { status: 403 });
    }
    if (!row.accessCode || row.accessCode.toLowerCase() === code.toLowerCase()) {
      return Response.json({ gift: serializeGift(row, false) });
    }
    return Response.json({ error: "That code doesn't match. Check with the sender." }, { status: 403 });
  } catch {
    return Response.json({ error: "Could not unlock the gift" }, { status: 400 });
  }
}
