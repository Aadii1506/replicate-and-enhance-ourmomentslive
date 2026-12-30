import { db } from "@/db";
import { gifts } from "@/db/schema";
import { desc, eq } from "drizzle-orm";
import { randomUUID } from "crypto";
import { buildDefaultContent, generateSlug, OCCASIONS, THEMES, type OccasionId, type ThemeId } from "@/lib/gifts";
import { getGiftStats, sanitizeContent, serializeGift } from "@/lib/db-gifts";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const ownerToken = new URL(request.url).searchParams.get("owner");
  if (!ownerToken || ownerToken.length < 12 || ownerToken.length > 96) {
    return Response.json({ error: "Missing or invalid owner token" }, { status: 401 });
  }
  const rows = await db.select().from(gifts).where(eq(gifts.ownerToken, ownerToken)).orderBy(desc(gifts.updatedAt)).limit(50);
  const stats = await getGiftStats(rows.map((r) => r.id));
  return Response.json({
    gifts: rows.map((row) => ({
      ...serializeGift(row, true),
      stats: stats.get(row.id) ?? { views: row.views, reactions: 0, guestbook: 0, responses: [] },
    })),
  });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const rawOccasion = typeof body.occasion === "string" ? body.occasion : "birthday";
    const occasion: OccasionId = OCCASIONS.some((o) => o.id === rawOccasion) ? (rawOccasion as OccasionId) : "birthday";
    const rawTheme = typeof body.theme === "string" ? body.theme : "rose";
    const theme: ThemeId = rawTheme in THEMES ? (rawTheme as ThemeId) : "rose";
    const recipientName = String(body.recipientName || "Someone special").trim().slice(0, 120) || "Someone special";
    const senderName = String(body.senderName || "With love").trim().slice(0, 120) || "With love";
    const headline = String(body.headline || "A surprise made just for you").trim().slice(0, 200);
    const ownerToken = typeof body.ownerToken === "string" && body.ownerToken.length >= 16 && body.ownerToken.length <= 96
      ? body.ownerToken
      : randomUUID();
    const slugInput = typeof body.slug === "string" && body.slug.trim() ? body.slug.trim().toLowerCase().replace(/[^a-z0-9-]/g, "-").replace(/-+/g, "-").slice(0, 64) : generateSlug(recipientName, occasion);
    const accessCode = typeof body.accessCode === "string" && body.accessCode.trim() ? body.accessCode.trim().slice(0, 24) : null;
    let unlockAt: Date | null = null;
    if (typeof body.unlockAt === "string" && body.unlockAt) {
      const parsed = new Date(body.unlockAt);
      if (!Number.isNaN(parsed.getTime())) unlockAt = parsed;
    }

    const defaultContent = buildDefaultContent(occasion, recipientName, senderName);
    const content = sanitizeContent(body.content, defaultContent);
    const [created] = await db.insert(gifts).values({
      slug: slugInput,
      ownerToken,
      occasion,
      recipientName,
      senderName,
      headline,
      theme,
      accessCode,
      unlockAt,
      content,
      isPublished: false,
    }).returning();
    return Response.json({ gift: serializeGift(created, true), ownerToken }, { status: 201 });
  } catch (error) {
    console.error("Create gift failed", error);
    const message = error instanceof Error && error.message.includes("unique constraint") ? "That link slug is already taken. Try another one." : "Could not create your gift. Please try again.";
    return Response.json({ error: message }, { status: 400 });
  }
}
