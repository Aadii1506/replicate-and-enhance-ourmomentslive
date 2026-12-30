"use client";

import { useState } from "react";
import { Heart, Sparkles, LockKeyhole, Play } from "lucide-react";
import { OCCASIONS, THEMES, type OccasionId, type GiftContent, type ThemeId } from "@/lib/gifts";

export interface StudioDraft {
  id: string | null;
  slug: string;
  occasion: OccasionId;
  recipientName: string;
  senderName: string;
  headline: string;
  theme: ThemeId;
  accessCode: string;
  unlockAt: string;
  content: GiftContent;
  isPublished: boolean;
}

export function PhonePreview({ draft }: { draft: StudioDraft }) {
  const [opened, setOpened] = useState(false);
  const [sealOpen, setSealOpen] = useState(false);
  const occasion = OCCASIONS.find((o) => o.id === draft.occasion) ?? OCCASIONS[0];
  const theme = THEMES[draft.theme] ?? THEMES.rose;
  const coverPhoto = draft.content.photos[0]?.url || occasion.image;

  return (
    <div className="relative mx-auto w-full max-w-[320px] rounded-[42px] border-[7px] border-[#2d1a22] bg-[#2d1a22] p-1.5 shadow-[0_30px_55px_-20px_rgba(45,26,34,0.48)]">
      <div className="pointer-events-none absolute left-1/2 top-2.5 z-20 h-5 w-24 -translate-x-1/2 rounded-full bg-[#2d1a22]" />
      <div className="relative h-[580px] overflow-hidden rounded-[32px] transition-colors duration-300" style={{ background: theme.bg, color: theme.ink }}>
        <div className="flex items-center justify-between px-4 pb-2 pt-8 text-[10px] font-semibold" style={{ color: theme.muted }}>
          <span>dearly.</span>
          <span className="flex items-center gap-1"><Sparkles className="h-3 w-3" /> LIVE PREVIEW</span>
        </div>

        {!opened ? (
          <div className="flex h-[calc(100%-46px)] flex-col justify-between p-4">
            <div className="relative flex-1 overflow-hidden rounded-3xl border shadow-sm" style={{ background: theme.elevated, borderColor: theme.border }}>
              <img src={coverPhoto} alt="Gift cover" className="h-full w-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-black/15" />
              <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-bold text-[#6d2340]">{occasion.eyebrow}</span>
              <div className="absolute bottom-4 left-3 right-3 text-center text-white">
                <p className="font-hand text-3xl drop-shadow">for {draft.recipientName || "you"}</p>
                <h3 className="font-display mt-1 text-2xl font-semibold leading-tight drop-shadow">{draft.headline || occasion.sampleHeadline}</h3>
                <p className="mt-1 text-[11px] text-white/85">with love, {draft.senderName || "me"} ♡</p>
              </div>
            </div>
            <div className="mt-3 flex items-center gap-2">
              <button type="button" onClick={() => setOpened(true)} className="flex flex-1 items-center justify-center gap-1.5 rounded-full py-2.5 text-xs font-semibold text-white shadow-md" style={{ background: theme.accent }}>
                <Heart className="h-3.5 w-3.5" /> Open gift
              </button>
              {draft.accessCode && <span className="rounded-full border px-2.5 py-2" style={{ borderColor: theme.border, color: theme.muted }}><LockKeyhole className="h-3.5 w-3.5" /></span>}
            </div>
          </div>
        ) : (
          <div className="h-[calc(100%-46px)] overflow-y-auto px-4 pb-5">
            <div className="flex items-center justify-between">
              <button type="button" onClick={() => { setOpened(false); setSealOpen(false); }} className="text-[11px] font-semibold" style={{ color: theme.accent }}>← Cover</button>
              <span className="text-[10px]" style={{ color: theme.muted }}>{draft.content.memories.length} memories · {draft.content.photos.length} photos</span>
            </div>
            <h3 className="font-display mt-3 text-2xl font-semibold leading-tight">{draft.headline || occasion.sampleHeadline}</h3>
            <p className="mt-1 text-xs" style={{ color: theme.muted }}>Made only for {draft.recipientName || "you"}</p>
            {draft.content.photos.length > 0 && (
              <div className="mt-4 grid grid-cols-2 gap-2">
                {draft.content.photos.slice(0, 4).map((photo) => (
                  <div key={photo.id} className="overflow-hidden rounded-xl border p-1" style={{ background: theme.surface, borderColor: theme.border }}>
                    <img src={photo.url} alt={photo.caption || "Memory"} className="h-24 w-full rounded-lg object-cover" />
                    {photo.caption && <p className="mt-1 truncate px-1 text-[9px]" style={{ color: theme.muted }}>{photo.caption}</p>}
                  </div>
                ))}
              </div>
            )}
            <div className="mt-4 space-y-2">
              <p className="text-[10px] font-bold tracking-wider uppercase" style={{ color: theme.accent }}>Little reasons</p>
              {draft.content.reasons.slice(0, 3).map((reason, idx) => (
                <div key={idx} className="rounded-xl border p-2.5 text-[11px] leading-snug" style={{ background: theme.surface, borderColor: theme.border }}>{reason}</div>
              ))}
            </div>
            <button type="button" onClick={() => setSealOpen(!sealOpen)} className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl border p-3 text-xs font-semibold" style={{ background: theme.elevated, borderColor: theme.border }}>
              <span>{draft.content.sealEmoji}</span> {sealOpen ? "Hide letter" : `Break seal: ${draft.content.letterTitle || "Your letter"}`}
            </button>
            {sealOpen && <div className="mt-2 whitespace-pre-line rounded-2xl border p-3 text-[11px] leading-relaxed" style={{ background: theme.surface, borderColor: theme.border }}>{draft.content.letterBody.slice(0, 360)}{draft.content.letterBody.length > 360 ? "..." : ""}</div>}
          </div>
        )}
      </div>
    </div>
  );
}
