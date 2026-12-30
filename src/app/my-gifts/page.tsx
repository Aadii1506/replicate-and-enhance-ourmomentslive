"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Check, Copy, Eye, Heart, MessageCircleHeart, Plus, Sparkles, Trash2 } from "lucide-react";
import { BrandMark } from "@/components/BrandMark";
import { OCCASIONS, formatGiftDate, type GiftRecord, type OccasionId } from "@/lib/gifts";

interface DashboardGift extends GiftRecord {
  stats: { views: number; reactions: number; guestbook: number; responses: string[] };
}

export default function MyGiftsPage() {
  const [gifts, setGifts] = useState<DashboardGift[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const loadGifts = async () => {
    setLoading(true);
    const token = localStorage.getItem("dearly_owner_token");
    if (!token) {
      setLoading(false);
      return;
    }
    try {
      const res = await fetch(`/api/gifts?owner=${encodeURIComponent(token)}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not load your gifts");
      setGifts(data.gifts || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't load your gifts.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { void loadGifts(); }, []);

  const deleteGift = async (id: string) => {
    if (!window.confirm("Delete this gift and all its responses permanently?")) return;
    const token = localStorage.getItem("dearly_owner_token");
    if (!token) return;
    const res = await fetch(`/api/gifts/${id}`, { method: "DELETE", headers: { "x-owner-token": token } });
    if (res.ok) setGifts((prev) => prev.filter((g) => g.id !== id));
  };

  const copyLink = async (slug: string, id: string) => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/g/${slug}`);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      setError("Copy failed. Open the gift and copy the URL from your browser.");
    }
  };

  return (
    <div className="min-h-screen bg-[#fbf6f1] text-[#2d1a22]">
      <header className="border-b border-[#eadad6] bg-[#fffdf9]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <BrandMark />
          <div className="flex items-center gap-3">
            <Link href="/" className="hidden text-xs font-semibold text-[#795e68] hover:text-[#74223d] sm:block">Explore occasions</Link>
            <Link href="/create" className="inline-flex items-center gap-1.5 rounded-full bg-[#74223d] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#8e2c4c]"><Plus className="h-3.5 w-3.5" /> New gift</Link>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-bold tracking-[0.16em] text-[#b54566] uppercase">Your little love letters & surprises</p>
            <h1 className="font-display mt-2 text-4xl font-semibold tracking-[-0.04em] sm:text-5xl">My gifts<span className="text-[#c44b6c]">.</span></h1>
            <p className="mt-2 text-sm text-[#7e646d]">Manage your saved gifts, check reactions, and read notes sent back to you.</p>
          </div>
          <Link href="/create" className="inline-flex w-fit items-center gap-2 rounded-full bg-[#74223d] px-5 py-3 text-xs font-semibold text-white shadow-sm hover:bg-[#8e2c4c]"><Sparkles className="h-4 w-4" /> Create another surprise <ArrowRight className="h-4 w-4" /></Link>
        </div>

        {error && <div className="mt-6 rounded-2xl border border-[#efc8cf] bg-[#fff0f2] p-4 text-xs font-semibold text-[#9b3047]">{error}</div>}

        {loading ? (
          <div className="mt-14 flex justify-center"><div className="h-9 w-9 animate-spin rounded-full border-4 border-[#ead2d7] border-t-[#74223d]" /></div>
        ) : gifts.length === 0 ? (
          <div className="mt-10 rounded-[28px] border border-[#eadad6] bg-[#fffdf9] px-6 py-14 text-center shadow-sm">
            <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#f8e3e8] text-3xl">💌</span>
            <h2 className="font-display mt-5 text-3xl font-semibold">No gifts saved in this browser yet.</h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-[#7e646d]">Start with a birthday, friendship museum, love letter, anniversary, proposal, or a surprise for family. Everything saves right here.</p>
            <Link href="/create" className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#74223d] px-6 py-3 text-xs font-semibold text-white hover:bg-[#8e2c4c]">Build your first gift <ArrowRight className="h-4 w-4" /></Link>
          </div>
        ) : (
          <div className="mt-9 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {gifts.map((gift) => {
              const meta = OCCASIONS.find((o) => o.id === gift.occasion) ?? OCCASIONS[0];
              const cover = gift.content.photos[0]?.url || meta.image;
              return (
                <div key={gift.id} className="flex flex-col overflow-hidden rounded-[24px] border border-[#eadad6] bg-[#fffdf9] shadow-sm transition-shadow hover:shadow-md">
                  <div className="relative h-44 overflow-hidden bg-[#f1dfdb]">
                    <img src={cover} alt={gift.headline} className="h-full w-full object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                    <span className={`absolute left-3 top-3 rounded-full px-2.5 py-1 text-[10px] font-bold ${gift.isPublished ? "bg-[#e4f5e8] text-[#2b7545]" : "bg-white/90 text-[#7c3c4e]"}`}>{gift.isPublished ? "● Live" : "Draft"}</span>
                    <span className="absolute right-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-semibold text-[#69273c]">{meta.label}</span>
                    <div className="absolute bottom-3 left-4 right-4 text-white"><p className="font-hand text-2xl leading-none">for {gift.recipientName}</p><h3 className="font-display mt-1 truncate text-xl font-semibold">{gift.headline}</h3></div>
                  </div>
                  <div className="flex flex-1 flex-col p-4">
                    <div className="grid grid-cols-3 gap-2 rounded-xl bg-[#faf2ef] p-2.5 text-center">
                      <div><p className="text-base font-bold text-[#3d1e29]">{gift.stats.views}</p><p className="text-[10px] text-[#8c727a]">Visits</p></div>
                      <div><p className="flex items-center justify-center gap-1 text-base font-bold text-[#3d1e29]"><Heart className="h-3.5 w-3.5 text-[#c44b6c]" />{gift.stats.reactions}</p><p className="text-[10px] text-[#8c727a]">Hearts</p></div>
                      <div><p className="flex items-center justify-center gap-1 text-base font-bold text-[#3d1e29]"><MessageCircleHeart className="h-3.5 w-3.5 text-[#a44d68]" />{gift.stats.guestbook}</p><p className="text-[10px] text-[#8c727a]">Notes back</p></div>
                    </div>
                    {gift.stats.responses.length > 0 && (
                      <div className="mt-3 rounded-xl border border-[#ecdad6] bg-[#fff8f6] p-2.5 text-[11px] text-[#6e4e58]">
                        <p className="font-bold text-[#943757]">Latest response:</p>
                        <p className="mt-0.5 line-clamp-2">&ldquo;{gift.stats.responses[0]}&rdquo;</p>
                      </div>
                    )}
                    <p className="mt-3 text-[11px] text-[#967c84]">Updated {formatGiftDate(gift.updatedAt)} · From {gift.senderName}</p>
                    <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[#f0e3df] pt-3">
                      <Link href={`/create?gift=${gift.id}`} className="flex-1 rounded-full bg-[#74223d] px-3 py-2 text-center text-[11px] font-semibold text-white hover:bg-[#8e2c4c]">Edit</Link>
                      {gift.isPublished && <button type="button" onClick={() => void copyLink(gift.slug, gift.id)} className="rounded-full border border-[#e1c8cd] bg-white px-3 py-2 text-[11px] font-semibold text-[#6a3042] hover:bg-[#fbedf0]">{copiedId === gift.id ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}</button>}
                      {gift.isPublished && <Link href={`/g/${gift.slug}`} target="_blank" className="rounded-full border border-[#e1c8cd] bg-white px-3 py-2 text-[11px] font-semibold text-[#6a3042] hover:bg-[#fbedf0]" aria-label="Open gift"><ArrowUpRight className="h-3.5 w-3.5" /></Link>}
                      <button type="button" onClick={() => void deleteGift(gift.id)} className="rounded-full border border-[#efd4d8] bg-white p-2 text-[#aa4a63] hover:bg-[#fff0f2]" aria-label="Delete gift"><Trash2 className="h-3.5 w-3.5" /></button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
