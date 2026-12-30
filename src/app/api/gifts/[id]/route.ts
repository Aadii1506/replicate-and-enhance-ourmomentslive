import { db } from "@/db";
import { gifts } from "@/db/schema";
import { eq } from "drizzle-orm";
import { buildDefaultContent, THEMES, OCCASIONS, type OccasionId, type ThemeId } from "@/lib/gifts";
import { getGiftStats, sanitizeContent, serializeGift, type GiftRow } from "@/lib/db-gifts";

export const dynamic = "force-dynamic";

type Context = { params: Promise<{ id: string }> };

function isUuid(value: string) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
}

async function lookup(id: string): Promise<GiftRow | null> {
  if (!isUuid(id)) return null;
  const [row] = await db.select().from(gifts).where(eq(gifts.id, id)).limit(1);
  return row ?? null;
}

function ownerMatches(row: GiftRow, request: Request, queryToken: string | null): boolean {
  const headerToken = request.headers.get("x-owner-token");
  const token = headerToken || queryToken;
  return !!token && token === row.ownerToken;
}

export async function GET(request: Request, context: Context) {
  const { id } = await context.params;
  const row = await lookup(id);
  if (!row) return Response.json({ error: "Gift not found" }, { status: 404 });
  const url = new URL(request.url);
  const isOwner = ownerMatches(row, request, url.searchParams.get("owner"));
  const lockedForPublic = !isOwner && (!!row.accessCode || !row.isPublished || (!!row.unlockAt && row.unlockAt.getTime() > Date.now()));
  const statsMap = await getGiftStats([row.id]);
  return Response.json({
    gift: lockedForPublic ? null : serializeGift(row, false),
    isOwner,
    locked: lockedForPublic,
    stats: lockedForPublic ? null : (statsMap.get(row.id) ?? { views: row.views, reactions: 0, guestbook: 0, responses: [], notes: [] }),
  });
}

export async function PATCH(request: Request, context: Context) {
  const { id } = await context.params;
  const row = await lookup(id);
  if (!row) return Response.json({ error: "Gift not found" }, { status: 404 });
  const url = new URL(request.url);
  if (!ownerMatches(row, request, url.searchParams.get("owner"))) {
    return Response.json({ error: "Not authorized to edit this gift" }, { status: 403 });
  }
  try {
    const body = await request.json();
    const occasion: OccasionId = OCCASIONS.some((o) => o.id === body.occasion) ? body.occasion : (row.occasion as OccasionId);
    const theme: ThemeId = typeof body.theme === "string" && body.theme in THEMES ? body.theme : (row.theme as ThemeId);
    const recipientName = typeof body.recipientName === "string" ? body.recipientName.trim().slice(0, 120) || row.recipientName : row.recipientName;
    const senderName = typeof body.senderName === "string" ? body.senderName.trim().slice(0, 120) || row.senderName : row.senderName;
    const headline = typeof body.headline === "string" ? body.headline.trim().slice(0, 200) : row.headline;
    let slug = row.slug;
    if (typeof body.slug === "string" && body.slug.trim()) {
      slug = body.slug.trim().toLowerCase().replace(/[^a-z0-9-]/g, "-").replace(/-+/g, "-").slice(0, 64);
    }
    const accessCode = body.accessCode === null || body.accessCode === ""
      ? null
      : typeof body.accessCode === "string"
        ? body.accessCode.trim().slice(0, 24) || null
        : row.accessCode;
    let unlockAt: Date | null = row.unlockAt;
    if ("unlockAt" in body) {
      if (typeof body.unlockAt === "string" && body.unlockAt) {
        const parsed = new Date(body.unlockAt);
        unlockAt = Number.isNaN(parsed.getTime()) ? null : parsed;
      } else {
        unlockAt = null;
      }
    }
    const fallback = buildDefaultContent(occasion, recipientName, senderName);
    const content = body.content ? sanitizeContent(body.content, fallback) : row.content;
    const isPublished = typeof body.isPublished === "boolean" ? body.isPublished : row.isPublished;

    const [updated] = await db.update(gifts).set({
      occasion,
      recipientName,
      senderName,
      headline,
      theme,
      slug,
      accessCode,
      unlockAt,
      content,
      isPublished,
      updatedAt: new Date(),
    }).where(eq(gifts.id, row.id)).returning();
    return Response.json({ gift: serializeGift(updated, true) });
  } catch (error) {
    console.error("Update gift failed", error);
    const message = error instanceof Error && error.message.includes("unique constraint") ? "That URL slug is already in use." : "Could not save your changes.";
    return Response.json({ error: message }, { status: 400 });
  }
}

export async function DELETE(request: Request, context: Context) {
  const { id } = await context.params;
  const row = await lookup(id);
  if (!row) return Response.json({ error: "Gift not found" }, { status: 404 });
  const url = new URL(request.url);
  if (!ownerMatches(row, request, url.searchParams.get("owner"))) {
    return Response.json({ error: "Not authorized to delete this gift" }, { status: 403 });
  }
  await db.delete(gifts).where(eq(gifts.id, row.id));
  return Response.json({ ok: true });
}
