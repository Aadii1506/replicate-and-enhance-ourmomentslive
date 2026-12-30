import type { Metadata } from "next";
import Link from "next/link";
import { sql, eq } from "drizzle-orm";
import { db } from "@/db";
import { gifts } from "@/db/schema";
import { getGiftBySlug, serializeGift } from "@/lib/db-gifts";
import { GiftExperience } from "@/components/GiftExperience";
import { AccessGate } from "@/components/AccessGate";
import { BrandMark } from "@/components/BrandMark";

export const dynamic = "force-dynamic";

type PageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const gift = await getGiftBySlug(slug);
  if (!gift) return { title: "Gift not found | Dearly" };
  return {
    title: `For ${gift.recipientName}, from ${gift.senderName} | Dearly`,
    description: gift.headline,
  };
}

export default async function GiftPage({ params }: PageProps) {
  const { slug } = await params;
  const gift = await getGiftBySlug(slug);
  if (!gift) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#fbf4f1] p-6 text-center text-[#351c26] paper-texture">
        <BrandMark />
        <span className="mt-8 text-6xl">💌</span>
        <h1 className="font-display mt-4 text-4xl font-semibold">This little surprise wasn&apos;t found.</h1>
        <p className="mt-3 max-w-md text-sm text-[#806670]">Check the link with whoever sent it to you, or create a little world of your own.</p>
        <Link href="/create" className="mt-6 rounded-full bg-[#74223d] px-6 py-3 text-sm font-semibold text-white hover:bg-[#8e2c4c]">Create a gift</Link>
      </div>
    );
  }
  if (!gift.isPublished && !slug.startsWith("demo-")) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#fbf4f1] p-6 text-center text-[#351c26] paper-texture">
        <BrandMark />
        <span className="mt-8 text-6xl">🎀</span>
        <h1 className="font-display mt-4 text-4xl font-semibold">This gift is still being wrapped.</h1>
        <p className="mt-3 max-w-md text-sm text-[#806670]">The creator hasn&apos;t published this link yet. Come back soon!</p>
        <Link href="/create" className="mt-6 rounded-full bg-[#74223d] px-6 py-3 text-sm font-semibold text-white">Build your own</Link>
      </div>
    );
  }

  // Increment view count asynchronously for creator analytics.
  await db.update(gifts).set({ views: sql`${gifts.views} + 1` }).where(eq(gifts.id, gift.id));

  const isLockedByCode = !!gift.accessCode;
  const isLockedByTime = !!gift.unlockAt && gift.unlockAt.getTime() > Date.now();
  if (isLockedByCode || isLockedByTime) {
    return <AccessGate giftId={gift.id} recipientName={gift.recipientName} senderName={gift.senderName} hasCode={isLockedByCode} unlockAt={gift.unlockAt?.toISOString() ?? null} />;
  }

  return <GiftExperience gift={serializeGift(gift, false)} />;
}
