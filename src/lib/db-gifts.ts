import { db } from "@/db";
import { gifts, giftInteractions } from "@/db/schema";
import { desc, eq, inArray } from "drizzle-orm";
import { buildDefaultContent, type GiftContent, type GiftPhoto, type GiftRecord, type OccasionId, type ThemeId } from "@/lib/gifts";

export type GiftRow = typeof gifts.$inferSelect;

let seedPromise: Promise<void> | null = null;

export async function ensureDemoGifts() {
  if (!seedPromise) {
    seedPromise = (async () => {
      const demoRows = [
        { slug: "demo-birthday", occasion: "birthday" as const, recipient: "Ananya", sender: "Rahul", headline: "It's officially your day", theme: "rose", views: 128, images: [["birthday-editorial", "Every birthday with you is my favorite"], ["bestfriend-editorial", "All the little adventures we've had"], ["romance-editorial", "Making memories that last forever"]] },
        { slug: "demo-best-friend", occasion: "best-friend" as const, recipient: "Maya", sender: "Zoya", headline: "The Museum of Us", theme: "sky", views: 94, images: [["bestfriend-editorial", "Our friendship looks good in a frame"], ["family-editorial", "Home is wherever we're together"], ["puzzle-editorial", "Piece by piece, always us"]] },
        { slug: "demo-girlfriend", occasion: "girlfriend" as const, recipient: "Ava", sender: "Noah", headline: "Every room leads back to you", theme: "midnight", views: 162, images: [["romance-editorial", "My favorite corner of the world"], ["anniversary-editorial", "A lifetime of moments ahead"], ["proposal-editorial", "Every chapter with you"]] },
        { slug: "demo-boyfriend", occasion: "boyfriend" as const, recipient: "Leo", sender: "Mia", headline: "My favorite person, in every chapter", theme: "sage", views: 76, images: [["romance-editorial", "My favorite human"], ["bestfriend-editorial", "Our favorite kind of chaos"]] },
        { slug: "demo-anniversary", occasion: "anniversary" as const, recipient: "Sophia", sender: "Arjun", headline: "Every second with you counts", theme: "gold", views: 113, images: [["anniversary-editorial", "To our first chapter and all the rest"], ["proposal-editorial", "Every year gets better"]] },
        { slug: "demo-proposal", occasion: "proposal" as const, recipient: "Emma", sender: "Liam", headline: "Will you make every day mine?", theme: "midnight", views: 145, images: [["proposal-editorial", "The night I want to remember forever"], ["romance-editorial", "Every day with you"]] },
        { slug: "demo-apology", occasion: "apology" as const, recipient: "Nina", sender: "Kabir", headline: "I'm sorry, truly", theme: "lilac", views: 58, images: [["apology-editorial", "A fresh start, whenever you're ready"]] },
        { slug: "demo-puzzle", occasion: "puzzle" as const, recipient: "Riya", sender: "Sam", headline: "Put the pieces together", theme: "rose", views: 89, images: [["puzzle-editorial", "You're my favorite piece"], ["bestfriend-editorial", "Our favorite adventure"]] },
        { slug: "demo-family", occasion: "family" as const, recipient: "Mom", sender: "Aarav", headline: "A home full of little moments", theme: "sage", views: 67, images: [["family-editorial", "The heart of our home"], ["bestfriend-editorial", "All the memories we've made"]] },
        { slug: "demo-thank-you", occasion: "thank-you" as const, recipient: "Ms. Clara", sender: "Daniel", headline: "Thank you for being you", theme: "gold", views: 49, images: [["family-editorial", "Grateful for your kindness"]] },
      ];

      await db.insert(gifts).values(demoRows.map((demo, idx) => {
        const content = buildDefaultContent(demo.occasion, demo.recipient, demo.sender, {
          photos: demo.images.map(([image, caption], i) => ({ id: `demo-${idx}-${i}`, url: `/images/${image}.png`, caption })),
          ...(demo.occasion === "anniversary"
            ? { memories: buildDefaultContent("anniversary", demo.recipient, demo.sender).memories.map((m, i) => ({ ...m, date: ["June 14, 2021", "August 9, 2023", "Today"][i] || m.date })) }
            : {}),
          ...(demo.occasion === "anniversary" ? { specialDate: "2021-06-14T00:00:00.000Z" } : {}),
          ...(demo.occasion === "puzzle" ? { puzzlePhotoId: `demo-${idx}-0` } : {}),
        });
        return {
          slug: demo.slug,
          ownerToken: `demo-seed-owner-token-${String(idx + 1).padStart(3, "0")}`,
          occasion: demo.occasion,
          recipientName: demo.recipient,
          senderName: demo.sender,
          headline: demo.headline,
          theme: demo.theme,
          isPublished: true,
          views: demo.views,
          content,
        };
      })).onConflictDoNothing();
    })().catch((error) => {
      seedPromise = null;
      throw error;
    });
  }
  return seedPromise;
}

export function serializeGift(row: GiftRow, includePrivate = false): GiftRecord {
  return {
    id: row.id,
    slug: row.slug,
    occasion: (row.occasion || "birthday") as OccasionId,
    recipientName: row.recipientName,
    senderName: row.senderName,
    headline: row.headline,
    theme: (row.theme || "rose") as ThemeId,
    isPublished: row.isPublished,
    accessCode: includePrivate ? row.accessCode : null,
    unlockAt: row.unlockAt ? row.unlockAt.toISOString() : null,
    views: row.views,
    content: sanitizeContent(row.content, buildDefaultContent((row.occasion || "birthday") as OccasionId, row.recipientName, row.senderName)),
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export async function getGiftBySlug(slug: string) {
  await ensureDemoGifts();
  const [row] = await db.select().from(gifts).where(eq(gifts.slug, slug)).limit(1);
  return row ?? null;
}

export interface GiftStats {
  views: number;
  reactions: number;
  guestbook: number;
  responses: string[];
  notes: { name: string; message: string; createdAt: string }[];
}

export async function getGiftStats(giftIds: string[]) {
  if (!giftIds.length) return new Map<string, GiftStats>();
  const interactions = await db.select().from(giftInteractions).where(inArray(giftInteractions.giftId, giftIds)).orderBy(desc(giftInteractions.createdAt));
  const map = new Map<string, GiftStats>();
  for (const id of giftIds) {
    map.set(id, { views: 0, reactions: 0, guestbook: 0, responses: [], notes: [] });
  }
  for (const item of interactions) {
    const entry = map.get(item.giftId);
    if (!entry) continue;
    if (item.kind === "reaction") entry.reactions += 1;
    if (item.kind === "guestbook") {
      entry.guestbook += 1;
      if (typeof item.payload.message === "string") {
        if (entry.responses.length < 6) entry.responses.push(item.payload.message);
        if (entry.notes.length < 8) entry.notes.push({
          name: typeof item.payload.name === "string" ? item.payload.name : "A visitor",
          message: item.payload.message,
          createdAt: item.createdAt.toISOString(),
        });
      }
    }
    if (item.kind === "response" && typeof item.payload.choice === "string" && !entry.responses.includes(item.payload.choice)) {
      entry.responses.push(`Answered: ${item.payload.choice}`);
    }
  }
  return map;
}

export function sanitizeContent(raw: unknown, fallback: GiftContent): GiftContent {
  if (!raw || typeof raw !== "object") return fallback;
  const input = raw as Partial<GiftContent>;
  const photos = Array.isArray(input.photos)
    ? input.photos.slice(0, 8)
        .map((p, i) => {
          if (!p || typeof p !== "object") return null;
          const item = p as unknown as Record<string, unknown>;
          const url = typeof item.url === "string" && (item.url.startsWith("data:image/") || item.url.startsWith("/images/") || item.url.startsWith("https://")) ? item.url : "";
          if (!url) return null;
          return {
            id: typeof item.id === "string" ? item.id.slice(0, 60) : `photo-${i}`,
            url,
            caption: typeof item.caption === "string" ? item.caption.slice(0, 140) : "",
          };
        })
        .filter((p): p is GiftPhoto => p !== null)
    : fallback.photos;

  const memories = Array.isArray(input.memories)
    ? input.memories.slice(0, 12).map((m, i) => ({
        id: typeof m.id === "string" ? m.id.slice(0, 60) : `mem-${i}`,
        title: typeof m.title === "string" ? m.title.slice(0, 90) : "Favorite memory",
        date: typeof m.date === "string" ? m.date.slice(0, 60) : "Chapter",
        story: typeof m.story === "string" ? m.story.slice(0, 650) : "",
      }))
    : fallback.memories;

  const reasons = Array.isArray(input.reasons)
    ? input.reasons.slice(0, 12).map((r) => String(r || "").trim().slice(0, 180)).filter(Boolean)
    : fallback.reasons;

  const promises = Array.isArray(input.promises)
    ? input.promises.slice(0, 10).map((p) => String(p || "").trim().slice(0, 160)).filter(Boolean)
    : fallback.promises;

  const voiceNoteUrl = typeof input.voiceNoteUrl === "string" && input.voiceNoteUrl.startsWith("data:audio/") && input.voiceNoteUrl.length < 750_000
    ? input.voiceNoteUrl
    : undefined;

  return {
    photos,
    memories,
    reasons,
    promises,
    letterTitle: typeof input.letterTitle === "string" ? input.letterTitle.slice(0, 140) : fallback.letterTitle,
    letterBody: typeof input.letterBody === "string" ? input.letterBody.slice(0, 3500) : fallback.letterBody,
    voiceNoteUrl,
    songUrl: typeof input.songUrl === "string" && (input.songUrl.startsWith("https://") || input.songUrl.startsWith("http://")) ? input.songUrl.slice(0, 300) : undefined,
    sealEmoji: typeof input.sealEmoji === "string" ? input.sealEmoji.slice(0, 8) : fallback.sealEmoji,
    question: typeof input.question === "string" ? input.question.slice(0, 220) : fallback.question,
    yesLabel: typeof input.yesLabel === "string" ? input.yesLabel.slice(0, 70) : fallback.yesLabel,
    noLabel: typeof input.noLabel === "string" ? input.noLabel.slice(0, 70) : fallback.noLabel,
    coverMessage: typeof input.coverMessage === "string" ? input.coverMessage.slice(0, 220) : fallback.coverMessage,
    specialDate: typeof input.specialDate === "string" ? input.specialDate.slice(0, 32) : fallback.specialDate,
    puzzlePhotoId: typeof input.puzzlePhotoId === "string" ? input.puzzlePhotoId.slice(0, 60) : fallback.puzzlePhotoId,
    futureNote: typeof input.futureNote === "string" ? input.futureNote.slice(0, 500) : fallback.futureNote,
  };
}
