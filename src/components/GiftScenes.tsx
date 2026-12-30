"use client";

import { useState } from "react";
import { ArrowLeft, ArrowRight, Check, Eye, Heart, LockKeyhole, Music2, RotateCcw, Shuffle, Sparkles, Volume2 } from "lucide-react";
import { playEffect } from "@/lib/audio";
import { getOccasion, type GiftRecord } from "@/lib/gifts";
import {
  FinalQuestion, GuestbookSection, KeepsakeShareCard, LetterEnvelope,
  LiveCounter, MemoryTimeline, PhotoGallery, PromiseVault, ReasonWall,
} from "@/components/GiftSections";

export interface SceneProps {
  gift: GiftRecord;
  previewMode?: boolean;
  onCelebrate: () => void;
  onMilestone: (stage: string) => void;
}

function DefaultPhoto({ gift }: { gift: GiftRecord }) {
  const editorial = getOccasion(gift.occasion).image;
  return <PhotoGallery photos={[{ id: "editorial-fallback", url: editorial, caption: "Every memory with you is a favorite" }]} columns={2} />;
}

function SectionHeading({ eyebrow, title, subtitle }: { eyebrow: string; title: string; subtitle?: string }) {
  return (
    <div className="mb-7 text-center">
      <p className="text-[10px] font-bold tracking-[0.2em] uppercase gift-accent">{eyebrow}</p>
      <h2 className="font-display mt-2 text-3xl font-semibold sm:text-4xl">{title}</h2>
      {subtitle && <p className="mx-auto mt-2 max-w-xl text-sm gift-muted">{subtitle}</p>}
    </div>
  );
}

/* ───────────────── BIRTHDAY SCENE ───────────────── */
export function BirthdayScene({ gift, previewMode, onCelebrate, onMilestone }: SceneProps) {
  const [candles, setCandles] = useState([true, true, true, true, true]);
  const [cakeCut, setCakeCut] = useState(false);
  const [popped, setPopped] = useState<number[]>([]);
  const [activeReason, setActiveReason] = useState<number | null>(null);
  const reasons = gift.content.reasons.slice(0, 6);

  const litCount = candles.filter(Boolean).length;
  const toggleCandle = (idx: number) => {
    const next = [...candles];
    next[idx] = !next[idx];
    setCandles(next);
    playEffect("pop");
    if (next.every((v) => !v)) {
      onCelebrate();
      onMilestone("birthday-candles");
    }
  };
  const blowCandles = () => {
    const allLit = litCount > 0;
    setCandles(Array(5).fill(!allLit));
    playEffect(allLit ? "celebrate" : "sparkle");
    if (allLit) { onCelebrate(); onMilestone("birthday-candles"); }
  };
  const popBalloon = (idx: number) => {
    if (popped.includes(idx)) { setActiveReason(idx); return; }
    const next = [...popped, idx];
    setPopped(next);
    setActiveReason(idx);
    playEffect("pop");
    onMilestone("balloon-popped");
    if (next.length === reasons.length) onCelebrate();
  };
  const balloonColors = ["#e98ba6", "#e5b266", "#92a8dc", "#9bc49d", "#c499d6", "#eaa38f"];
  const shareUrl = typeof window !== "undefined" ? `${window.location.origin}/g/${gift.slug}` : "";

  return (
    <div className="mx-auto max-w-5xl space-y-16 px-4 pb-20 pt-6 sm:px-6">
      {/* Birthday hero & cake */}
      <section className="relative overflow-hidden rounded-[34px] border border-[var(--g-border)] bg-[var(--g-surface)] p-6 shadow-[0_24px_60px_-25px_rgba(80,25,45,0.2)] sm:p-10">
        <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-[var(--g-elevated)] blur-3xl opacity-80" />
        <div className="relative grid items-center gap-8 md:grid-cols-[1.05fr_0.95fr]">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-[var(--g-elevated)] px-3.5 py-1.5 text-[11px] font-bold tracking-[0.14em] uppercase gift-accent">🎂 It&apos;s {gift.recipientName}&apos;s day</span>
            <h1 className="font-display mt-5 text-4xl font-semibold leading-[1.06] tracking-[-0.04em] sm:text-6xl">{gift.headline}</h1>
            <p className="mt-4 max-w-md text-sm leading-relaxed gift-muted sm:text-base">{gift.content.coverMessage}</p>
            <p className="font-hand mt-5 text-3xl gift-accent">Make a wish, {gift.recipientName}! ✨</p>
            <div className="mt-5 flex flex-wrap gap-2.5">
              <button type="button" onClick={blowCandles} className="gift-button">{litCount > 0 ? "🌬️ Blow out the candles" : "🕯️ Light them again"}</button>
              {!cakeCut && <button type="button" onClick={() => { setCakeCut(true); playEffect("celebrate"); onCelebrate(); onMilestone("birthday-cake-cut"); }} className="gift-button-outline">🍰 Cut the cake</button>}
            </div>
            {cakeCut && <p className="animate-pop mt-4 rounded-2xl bg-[var(--g-elevated)] px-4 py-3 text-sm font-semibold">🍰 Slice saved for {gift.recipientName}! Here&apos;s to the sweetest year ahead.</p>}
          </div>
          <div className="relative flex min-h-[290px] flex-col items-center justify-center rounded-[26px] bg-[var(--g-elevated)] p-5">
            <span className="absolute left-5 top-4 text-2xl animate-twinkle">✨</span><span className="absolute right-7 top-9 text-xl animate-twinkle" style={{ animationDelay: "0.7s" }}>🎈</span>
            <div className="relative mt-8 flex h-48 w-60 flex-col items-center justify-end">
              {/* Cake topper */}
              <div className="absolute -top-9 z-20 rounded-full border border-[var(--g-border)] bg-[var(--g-surface)] px-4 py-1 font-hand text-xl gift-accent shadow-sm">happy birthday!</div>
              {/* Candles */}
              <div className="absolute bottom-[120px] z-10 flex gap-6">
                {candles.map((lit, idx) => (
                  <button key={idx} type="button" onClick={() => toggleCandle(idx)} aria-label={`Candle ${idx + 1}`} className="group flex flex-col items-center">
                    {lit ? <span className="animate-flicker mb-0.5 h-5 w-3 rounded-full bg-gradient-to-t from-[#ff8f2e] via-[#ffd257] to-[#fff9c9] shadow-[0_0_14px_#ffaf35]" /> : <span className="mb-1.5 h-2 w-1.5 rounded-full bg-gray-400" />}
                    <span className={`h-11 w-2.5 rounded-sm ${lit ? "bg-[#f8dfad]" : "bg-[#d4c6bd]"}`} style={{ backgroundImage: lit ? "repeating-linear-gradient(45deg,#d95d80 0 4px,#f8dfad 4px 8px)" : undefined }} />
                  </button>
                ))}
              </div>
              {/* Cake plate and tiers */}
              <div className={`relative h-28 w-52 rounded-b-[40px] rounded-t-2xl bg-gradient-to-b from-[#ffd5df] via-[#f4a2b9] to-[#df7798] shadow-[inset_0_8px_16px_rgba(255,255,255,0.65),0_12px_24px_rgba(116,34,61,0.28)] transition-transform ${cakeCut ? "rotate-3 scale-95" : ""}`}>
                <div className="absolute -top-4 left-0 h-8 w-full rounded-full bg-[#fff4f0] shadow-sm" />
                <div className="absolute inset-x-3 bottom-2 flex justify-between text-lg"><span>🎀</span><span>💗</span><span>🌸</span><span>✨</span><span>🍓</span></div>
                {cakeCut && <div className="absolute -right-7 bottom-0 flex h-16 w-16 items-center justify-center rounded-2xl border-4 border-[#fff5f0] bg-[#f9c7d3] text-2xl shadow-lg animate-pop">🍰</div>}
              </div>
              <div className="h-3 w-60 rounded-full bg-[#f6e6e2] shadow-md" />
            </div>
            <p className="mt-5 text-center text-xs gift-muted">Tap each candle, or blow them all out at once!</p>
          </div>
        </div>
      </section>

      {/* Pop the balloons */}
      <section>
        <SectionHeading eyebrow="Pop every balloon" title={`${reasons.length} reasons ${gift.recipientName} is loved`} subtitle="Tap the balloons one by one to uncover each little note." />
        <div className="relative rounded-[28px] border border-[var(--g-border)] bg-[var(--g-surface)] p-6">
          <div className="mb-5 flex items-center justify-between text-xs font-semibold"><span className="gift-muted">Balloons popped</span><span className="gift-accent">{popped.length} / {reasons.length}</span></div>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
            {reasons.map((reason, idx) => {
              const isPopped = popped.includes(idx);
              return (
                <button key={idx} type="button" onClick={() => popBalloon(idx)} className="flex min-h-[130px] flex-col items-center justify-center rounded-2xl border border-[var(--g-border)] bg-[var(--g-bg)] p-4 text-center transition-transform hover:scale-[1.03]">
                  {!isPopped ? (
                    <div className="flex flex-col items-center animate-balloon" style={{ animationDelay: `${idx * 0.35}s` }}>
                      <span className="flex h-16 w-14 items-center justify-center rounded-[50%_50%_48%_48%] text-xl shadow-md" style={{ background: balloonColors[idx % balloonColors.length], color: "#fff" }}>{idx + 1}</span>
                      <span className="h-7 w-px bg-[#b299a2]" /><span className="text-[10px] font-semibold gift-muted">Tap to pop</span>
                    </div>
                  ) : (
                    <div className="animate-pop"><span className="text-xl">✨</span><p className="mt-1 text-xs font-semibold leading-relaxed">{reason}</p></div>
                  )}
                </button>
              );
            })}
          </div>
          {activeReason !== null && popped.includes(activeReason) && <p className="mt-4 text-center font-hand text-2xl gift-accent">{reasons[activeReason]}</p>}
        </div>
      </section>

      {gift.content.photos.length > 0 ? <section><SectionHeading eyebrow="Memory lane" title="A walk down memory lane" subtitle="Tap any photo to see it up close." /><PhotoGallery photos={gift.content.photos} /></section> : <section><SectionHeading eyebrow="Memory lane" title="Here's to all our favorite moments" /><DefaultPhoto gift={gift} /></section>}

      {gift.content.memories.length > 0 && <section><SectionHeading eyebrow="Through the years" title="Little chapters of us" /><MemoryTimeline memories={gift.content.memories} /></section>}

      <section><SectionHeading eyebrow="One last thing..." title="Someone wrote you a letter" subtitle="Break the wax seal when you're ready." /><LetterEnvelope content={gift.content} recipientName={gift.recipientName} senderName={gift.senderName} /></section>

      <section><SectionHeading eyebrow="For the year ahead" title="Our little promises" /><PromiseVault promises={gift.content.promises} /></section>

      <FinalQuestion content={gift.content} gift={gift} previewMode={previewMode} onCelebrate={onCelebrate} onMilestone={onMilestone} />
      <KeepsakeShareCard gift={gift} shareUrl={shareUrl} />
      <GuestbookSection gift={gift} previewMode={previewMode} onMilestone={onMilestone} />
    </div>
  );
}

/* ───────────────── MUSEUM SCENE ───────────────── */
const MUSEUM_ROOMS = [
  { id: "entrance", label: "Foyer", emoji: "🚪" },
  { id: "timeline", label: "Our Timeline", emoji: "🕰️" },
  { id: "gallery", label: "Photo Wall", emoji: "🖼️" },
  { id: "notes", label: "Note Wall", emoji: "💌" },
  { id: "reading", label: "Reading Room", emoji: "📖" },
  { id: "promises", label: "Promise Vault", emoji: "💞" },
  { id: "finale", label: "The Keepsake", emoji: "✨" },
] as const;

export function MuseumScene({ gift, previewMode, onCelebrate, onMilestone }: SceneProps) {
  const [entered, setEntered] = useState(false);
  const [knocks, setKnocks] = useState(0);
  const [room, setRoom] = useState(0);
  const [visited, setVisited] = useState<number[]>([0]);
  const occasion = getOccasion(gift.occasion);
  const coverImage = gift.content.photos[0]?.url || occasion.image;
  const shareUrl = typeof window !== "undefined" ? `${window.location.origin}/g/${gift.slug}` : "";

  const knock = () => {
    if (entered) return;
    playEffect("knock");
    const next = knocks + 1;
    setKnocks(next);
    if (next >= 3) {
      setEntered(true);
      playEffect("unlock");
      onMilestone("museum-entered");
      setTimeout(() => onCelebrate(), 450);
    }
  };

  const goRoom = (idx: number) => {
    setRoom(idx);
    setVisited((prev) => prev.includes(idx) ? prev : [...prev, idx]);
    playEffect("tap");
    onMilestone(`room-${MUSEUM_ROOMS[idx].label}`);
    window.scrollTo({ top: 120, behavior: "smooth" });
  };

  if (!entered) {
    return (
      <div className="mx-auto flex min-h-[75vh] max-w-3xl flex-col items-center justify-center px-4 py-12 text-center">
        <p className="text-[11px] font-bold tracking-[0.22em] uppercase gift-accent">One visitor only · Admit one</p>
        <h1 className="font-display mt-3 text-4xl font-semibold sm:text-6xl">{gift.headline}</h1>
        <p className="font-hand mt-2 text-3xl gift-accent">Knock three times. That&apos;s the rule.</p>
        <button type="button" onClick={knock} className="group relative mt-8 flex h-72 w-64 flex-col items-center justify-end overflow-hidden rounded-t-[120px] rounded-b-xl border-[8px] border-[#8b5a3c] bg-gradient-to-b from-[#9f6a47] via-[#844e32] to-[#653a25] p-5 shadow-[0_28px_60px_-18px_rgba(48,23,16,0.6)] transition-transform hover:scale-[1.03] active:scale-95" aria-label="Knock three times on the door">
          <span className="absolute left-1/2 top-4 h-16 w-40 -translate-x-1/2 rounded-full border-4 border-[#b78561] bg-[#b17852]/50 shadow-inner" />
          <span className="absolute left-1/2 top-12 h-28 w-28 -translate-x-1/2 rounded-full border-4 border-[#d4a65a] bg-[#2a1a18]/25 shadow-inner" />
          <span className="absolute left-1/2 top-[72px] h-8 w-8 -translate-x-1/2 rounded-full bg-[#e9c278] shadow-md transition-transform group-active:scale-75" />
          <span className="relative mb-3 rounded-full bg-[#fff2df] px-4 py-1.5 text-xs font-bold text-[#5c2d1f] shadow-md">{knocks === 0 ? "Knock to enter" : knocks === 1 ? "Knock again..." : "One more knock!"}</span>
        </button>
        <div className="mt-5 flex gap-3">{[0, 1, 2].map((i) => <span key={i} className={`flex h-8 w-8 items-center justify-center rounded-full border text-xs font-bold ${i < knocks ? "border-[var(--g-accent)] bg-[var(--g-accent)] text-white" : "border-[var(--g-border)] bg-[var(--g-surface)] gift-muted"}`}>{i < knocks ? "✓" : i + 1}</span>)}</div>
        <p className="mt-5 max-w-sm text-sm gift-muted">A small private museum of {gift.recipientName} &amp; {gift.senderName}, built room by room.</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 pb-20 pt-5 sm:px-6">
      {/* Museum top banner */}
      <div className="flex flex-col justify-between gap-4 rounded-[26px] border border-[var(--g-border)] bg-[var(--g-surface)] p-5 shadow-sm sm:flex-row sm:items-center">
        <div className="flex items-center gap-3.5">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--g-elevated)] text-2xl">🗝️</span>
          <div><p className="text-[10px] font-bold tracking-[0.18em] uppercase gift-accent">The Museum of Us · Private Collection</p><h1 className="font-display text-2xl font-semibold sm:text-3xl">{gift.headline}</h1></div>
        </div>
        <div className="flex items-center gap-3"><span className="rounded-full bg-[var(--g-elevated)] px-3.5 py-2 text-xs font-semibold">{visited.length} / {MUSEUM_ROOMS.length} rooms explored</span><button type="button" onClick={() => { setKnocks(0); setEntered(false); setRoom(0); }} className="rounded-full border border-[var(--g-border)] px-3 py-2 text-xs font-semibold gift-muted hover:opacity-80">Close doors</button></div>
      </div>

      {/* Room navigation */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {MUSEUM_ROOMS.map((item, idx) => (
          <button key={item.id} type="button" onClick={() => goRoom(idx)} className={`flex shrink-0 items-center gap-2 rounded-full border px-4 py-2.5 text-xs font-semibold transition-all ${room === idx ? "border-[var(--g-accent)] bg-[var(--g-accent)] text-white shadow-sm" : "border-[var(--g-border)] bg-[var(--g-surface)] hover:opacity-80"}`}>
            <span>{item.emoji}</span><span>{item.label}</span>{visited.includes(idx) && room !== idx && <Check className="h-3 w-3" />}
          </button>
        ))}
      </div>

      {/* Active room */}
      <div key={room} className="animate-fade-up rounded-[30px] border border-[var(--g-border)] bg-[var(--g-surface)] p-6 shadow-[0_20px_50px_-28px_rgba(84,24,45,0.2)] sm:p-9">
        {room === 0 && (
          <div className="grid items-center gap-8 md:grid-cols-2">
            <div className="overflow-hidden rounded-[22px] border-4 border-white bg-[var(--g-elevated)] shadow-lg"><img src={coverImage} alt="Our story" className="h-[340px] w-full object-cover" /></div>
            <div>
              <p className="text-[11px] font-bold tracking-[0.2em] uppercase gift-accent">Room 01 · The Foyer</p>
              <h2 className="font-display mt-2 text-4xl font-semibold leading-tight">Welcome to our little museum, {gift.recipientName}.</h2>
              <p className="mt-3 text-sm leading-relaxed gift-muted">{gift.content.coverMessage || "Every room in here holds a favorite moment, a note, or a promise made just for you."}</p>
              {gift.content.specialDate && <div className="mt-5"><LiveCounter dateString={gift.content.specialDate} /></div>}
              <button type="button" onClick={() => goRoom(1)} className="gift-button mt-6">Walk into Room 02 <ArrowRight className="h-4 w-4" /></button>
            </div>
          </div>
        )}

        {room === 1 && (
          <div>
            <SectionHeading eyebrow="Room 02 · Hall of Memories" title="The moments that made us" subtitle="Tap each chapter along the timeline to read the story behind it." />
            {gift.content.memories.length ? <MemoryTimeline memories={gift.content.memories} /> : <p className="text-center text-sm gift-muted">More chapters are waiting to be written together.</p>}
          </div>
        )}

        {room === 2 && (
          <div>
            <SectionHeading eyebrow="Room 03 · The Photo Wall" title="Pictures worth a thousand feelings" subtitle="Tap a frame to step closer to the memory." />
            {gift.content.photos.length ? <PhotoGallery photos={gift.content.photos} /> : <DefaultPhoto gift={gift} />}
          </div>
        )}

        {room === 3 && (
          <div>
            <SectionHeading eyebrow="Room 04 · The Note Wall" title={`${gift.content.reasons.length} tiny reasons, all for you`} subtitle="Tap each sticky note to unfold what's written inside." />
            <ReasonWall reasons={gift.content.reasons} />
          </div>
        )}

        {room === 4 && (
          <div className="space-y-6">
            <SectionHeading eyebrow="Room 05 · The Reading Room" title="A quiet corner, just for us" subtitle="Take a breath, press play if you like, and break the wax seal." />
            <div className="mx-auto flex max-w-xl flex-wrap justify-center gap-3">
              {gift.content.songUrl && <a href={gift.content.songUrl} target="_blank" rel="noreferrer" className="gift-button-outline"><Music2 className="h-4 w-4" /> Play our song ↗</a>}
              {gift.content.voiceNoteUrl && <span className="gift-button-outline"><Volume2 className="h-4 w-4" /> Voice note waiting inside the letter</span>}
            </div>
            <LetterEnvelope content={gift.content} recipientName={gift.recipientName} senderName={gift.senderName} />
          </div>
        )}

        {room === 5 && (
          <div className="mx-auto max-w-3xl">
            <SectionHeading eyebrow="Room 06 · The Promise Vault" title="Promises sealed with love" subtitle="Tap each lock to reveal what I promise you." />
            <PromiseVault promises={gift.content.promises} />
          </div>
        )}

        {room === 6 && (
          <div className="space-y-7">
            <SectionHeading eyebrow="Room 07 · The Keepsake Room" title="The best part is still ahead" subtitle="You can revisit this little museum anytime." />
            <FinalQuestion content={gift.content} gift={gift} previewMode={previewMode} onCelebrate={onCelebrate} onMilestone={onMilestone} />
            <KeepsakeShareCard gift={gift} shareUrl={shareUrl} />
            <GuestbookSection gift={gift} previewMode={previewMode} onMilestone={onMilestone} />
          </div>
        )}
      </div>

      {/* Bottom room controls */}
      <div className="flex items-center justify-between gap-3">
        <button type="button" disabled={room === 0} onClick={() => goRoom(room - 1)} className="gift-button-outline disabled:opacity-40"><ArrowLeft className="h-4 w-4" /> Previous room</button>
        <span className="text-xs font-semibold gift-muted">{MUSEUM_ROOMS[room].emoji} {MUSEUM_ROOMS[room].label} · {room + 1} of {MUSEUM_ROOMS.length}</span>
        {room < MUSEUM_ROOMS.length - 1 ? <button type="button" onClick={() => goRoom(room + 1)} className="gift-button">Next room <ArrowRight className="h-4 w-4" /></button> : <button type="button" onClick={() => goRoom(0)} className="gift-button">Back to foyer</button>}
      </div>
    </div>
  );
}

/* ───────────────── PROPOSAL SCENE ───────────────── */
export function ProposalScene({ gift, previewMode, onCelebrate, onMilestone }: SceneProps) {
  const [ringOpen, setRingOpen] = useState(false);
  const shareUrl = typeof window !== "undefined" ? `${window.location.origin}/g/${gift.slug}` : "";
  return (
    <div className="mx-auto max-w-5xl space-y-12 px-4 pb-20 pt-6 sm:px-6">
      <section className="relative overflow-hidden rounded-[34px] bg-[#241226] p-7 text-center text-white shadow-2xl sm:p-12">
        <img src="/images/proposal-editorial.png" alt="Starlit proposal" className="absolute inset-0 h-full w-full object-cover opacity-45" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#1c0f22]/70 via-[#2b102b]/55 to-[#1c0f22]/90" />
        <div className="relative">
          <span className="absolute left-[12%] top-[12%] text-xl animate-twinkle">✦</span><span className="absolute right-[16%] top-[18%] text-lg animate-twinkle" style={{ animationDelay: "0.6s" }}>✧</span><span className="absolute bottom-[20%] left-[20%] text-base animate-twinkle" style={{ animationDelay: "1.1s" }}>✦</span>
          <p className="text-[11px] font-bold tracking-[0.24em] text-[#f7b8cc] uppercase">A question for my favorite person</p>
          <h1 className="font-display mt-3 text-4xl font-semibold leading-tight sm:text-6xl">{gift.headline}</h1>
          <p className="mx-auto mt-3 max-w-md text-sm text-[#f5dce5]">{gift.content.coverMessage}</p>
          <button type="button" onClick={() => { setRingOpen(!ringOpen); playEffect(ringOpen ? "tap" : "sparkle"); if (!ringOpen) onMilestone("ring-opened"); }} className="mx-auto mt-8 flex h-32 w-32 flex-col items-center justify-center rounded-full border-2 border-[#f4c9d6]/70 bg-[#4c1e3e]/70 text-5xl shadow-[0_0_40px_rgba(244,185,204,0.35)] backdrop-blur-md transition-transform hover:scale-110">
            <span>💍</span>
          </button>
          <p className="mt-4 text-xs text-[#f4c5d5]">{ringOpen ? "The ring is open. Scroll down to our question ↓" : "Tap the ring box to open it"}</p>
        </div>
      </section>

      <FinalQuestion content={gift.content} gift={gift} previewMode={previewMode} onCelebrate={onCelebrate} onMilestone={onMilestone} />

      {gift.content.memories.length > 0 && <section><SectionHeading eyebrow="How we got here" title="Every step led to this moment" /><MemoryTimeline memories={gift.content.memories} /></section>}
      <section><SectionHeading eyebrow="A picture of us" title="My favorite frames" />{gift.content.photos.length ? <PhotoGallery photos={gift.content.photos} /> : <DefaultPhoto gift={gift} />}</section>
      <section><SectionHeading eyebrow="Before forever" title="Every word in my heart" /><LetterEnvelope content={gift.content} recipientName={gift.recipientName} senderName={gift.senderName} /></section>
      <section><SectionHeading eyebrow="Our future" title="What I promise you" /><PromiseVault promises={gift.content.promises} /></section>
      <KeepsakeShareCard gift={gift} shareUrl={shareUrl} />
      <GuestbookSection gift={gift} previewMode={previewMode} onMilestone={onMilestone} />
    </div>
  );
}

/* ───────────────── APOLOGY SCENE ───────────────── */
export function ApologyScene({ gift, previewMode, onCelebrate, onMilestone }: SceneProps) {
  const [mended, setMended] = useState<number[]>([]);
  const shareUrl = typeof window !== "undefined" ? `${window.location.origin}/g/${gift.slug}` : "";
  const cracks = [
    { x: 30, y: 34, r: -15 }, { x: 52, y: 28, r: 8 }, { x: 70, y: 45, r: 20 },
    { x: 43, y: 58, r: -8 }, { x: 58, y: 70, r: 12 },
  ];
  const mend = (idx: number) => {
    if (mended.includes(idx)) return;
    const next = [...mended, idx];
    setMended(next);
    playEffect("sparkle");
    onMilestone("heart-mended");
    if (next.length === cracks.length) { playEffect("unlock"); onCelebrate(); }
  };
  return (
    <div className="mx-auto max-w-5xl space-y-12 px-4 pb-20 pt-6 sm:px-6">
      <section className="relative overflow-hidden rounded-[34px] border border-[var(--g-border)] bg-[var(--g-surface)] p-7 text-center shadow-md sm:p-12">
        <img src="/images/apology-editorial.png" alt="Mending heart" className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-12" />
        <div className="relative">
          <p className="text-[11px] font-bold tracking-[0.2em] uppercase gift-accent">An honest apology to {gift.recipientName}</p>
          <h1 className="font-display mt-3 text-4xl font-semibold sm:text-6xl">{gift.headline}</h1>
          <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed gift-muted">{gift.content.coverMessage}</p>
          <div className="relative mx-auto mt-8 flex h-52 w-64 items-center justify-center">
            <span className="text-[125px] leading-none drop-shadow-md transition-all duration-500" style={{ filter: mended.length === cracks.length ? "none" : "grayscale(0.25)" }}>{mended.length === cracks.length ? "❤️" : "💔"}</span>
            {cracks.map((spot, idx) => !mended.includes(idx) && <button key={idx} type="button" onClick={() => mend(idx)} style={{ left: `${spot.x}%`, top: `${spot.y}%`, transform: `translate(-50%, -50%) rotate(${spot.r}deg)` }} className="absolute flex h-10 w-10 items-center justify-center rounded-full border-2 border-[#d5a85e] bg-white text-sm font-bold text-[#8a6231] shadow-lg transition-transform hover:scale-115 animate-pulse-ring" aria-label="Mend this part of the heart">✦</button>)}
          </div>
          <p className="mt-2 text-sm font-semibold gift-accent">{mended.length} / {cracks.length} pieces mended</p>
          <p className="mt-1 text-xs gift-muted">{mended.length === cracks.length ? "A mended heart, with a promise to keep showing up for you. 💛" : "Tap each golden star to gently piece the heart back together."}</p>
        </div>
      </section>

      <section><SectionHeading eyebrow="What I want you to know" title="Read my full apology" /><LetterEnvelope content={gift.content} recipientName={gift.recipientName} senderName={gift.senderName} /></section>
      <section><SectionHeading eyebrow="Why you matter" title="What I never want you to forget" /><ReasonWall reasons={gift.content.reasons} /></section>
      <section><SectionHeading eyebrow="Not just words" title="What I will do differently" /><PromiseVault promises={gift.content.promises} /></section>
      {gift.content.photos.length > 0 && <section><SectionHeading eyebrow="The good moments" title="A reminder of us" /><PhotoGallery photos={gift.content.photos} /></section>}
      <FinalQuestion content={gift.content} gift={gift} previewMode={previewMode} onCelebrate={onCelebrate} onMilestone={onMilestone} />
      <KeepsakeShareCard gift={gift} shareUrl={shareUrl} />
      <GuestbookSection gift={gift} previewMode={previewMode} onMilestone={onMilestone} />
    </div>
  );
}

/* ───────────────── PUZZLE SCENE ───────────────── */
export function PuzzleScene({ gift, previewMode, onCelebrate, onMilestone }: SceneProps) {
  const puzzlePhoto = gift.content.photos.find((p) => p.id === gift.content.puzzlePhotoId) ?? gift.content.photos[0];
  const photoUrl = puzzlePhoto?.url || "/images/puzzle-editorial.png";
  const [tiles, setTiles] = useState<number[]>([2, 5, 1, 8, 4, 0, 6, 3, 7]);
  const [selected, setSelected] = useState<number | null>(null);
  const [moves, setMoves] = useState(0);
  const [solved, setSolved] = useState(false);
  const [hintIndex, setHintIndex] = useState<number | null>(null);
  const shareUrl = typeof window !== "undefined" ? `${window.location.origin}/g/${gift.slug}` : "";

  const shuffleTiles = () => {
    const next = [...tiles];
    for (let i = next.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [next[i], next[j]] = [next[j], next[i]];
    }
    if (next.every((v, i) => v === i)) [next[0], next[1]] = [next[1], next[0]];
    setTiles(next);
    setSelected(null);
    setSolved(false);
    playEffect("tap");
  };

  const clickTile = (pos: number) => {
    if (solved) return;
    if (selected === null) { setSelected(pos); playEffect("tap"); return; }
    if (selected === pos) { setSelected(null); return; }
    const next = [...tiles];
    [next[selected], next[pos]] = [next[pos], next[selected]];
    setTiles(next);
    setMoves((m) => m + 1);
    setSelected(null);
    setHintIndex(null);
    playEffect("pop");
    onMilestone("puzzle-move");
    if (next.every((value, idx) => value === idx)) {
      setSolved(true);
      playEffect("celebrate");
      onCelebrate();
      onMilestone("puzzle-solved");
    }
  };

  const matchedCount = tiles.filter((value, idx) => value === idx).length;
  const giveHint = () => {
    const wrongIndex = tiles.findIndex((value, idx) => value !== idx);
    if (wrongIndex !== -1) {
      setHintIndex(tiles.indexOf(wrongIndex));
      setSelected(null);
      playEffect("sparkle");
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-12 px-4 pb-20 pt-6 sm:px-6">
      <section className="rounded-[32px] border border-[var(--g-border)] bg-[var(--g-surface)] p-6 shadow-sm sm:p-9">
        <div className="text-center">
          <p className="text-[11px] font-bold tracking-[0.2em] uppercase gift-accent">🧩 A puzzle made just for {gift.recipientName}</p>
          <h1 className="font-display mt-2 text-3xl font-semibold sm:text-5xl">{gift.headline}</h1>
          <p className="mt-2 max-w-lg mx-auto text-sm gift-muted">Tap two tiles to swap them. Put the photo back together to unlock your hidden letter.</p>
        </div>
        <div className="mt-8 grid items-center gap-7 md:grid-cols-[1fr_1fr]">
          <div className="flex flex-col items-center">
            <div className="grid aspect-square w-full max-w-[340px] grid-cols-3 gap-1.5 rounded-2xl border-4 border-[var(--g-border)] bg-[var(--g-elevated)] p-1.5 shadow-inner">
              {tiles.map((tile, pos) => {
                const col = tile % 3;
                const row = Math.floor(tile / 3);
                const correct = tile === pos;
                return (
                  <button key={pos} type="button" onClick={() => clickTile(pos)} aria-label={`Puzzle tile at position ${pos + 1}`} className={`relative overflow-hidden rounded-lg transition-all duration-150 ${selected === pos ? "z-10 scale-95 ring-4 ring-white shadow-xl" : "hover:brightness-110"} ${hintIndex === pos ? "ring-4 ring-[#f3c35b]" : ""}`} style={{ backgroundImage: `url("${photoUrl}")`, backgroundSize: "300% 300%", backgroundPosition: `${col * 50}% ${row * 50}%` }}>
                    {correct && !solved && <span className="absolute right-1 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-white/85 text-[9px] text-[#287045]">✓</span>}
                  </button>
                );
              })}
            </div>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              <button type="button" onClick={shuffleTiles} className="gift-button-outline py-2 text-xs"><Shuffle className="h-3.5 w-3.5" /> Shuffle</button>
              <button type="button" onClick={giveHint} className="gift-button-outline py-2 text-xs"><Sparkles className="h-3.5 w-3.5" /> Hint</button>
              <button type="button" onClick={() => { setSolved(true); playEffect("unlock"); onMilestone("puzzle-skipped"); }} className="gift-button-outline py-2 text-xs"><Eye className="h-3.5 w-3.5" /> Skip to note</button>
            </div>
          </div>
          <div className="space-y-4 rounded-2xl bg-[var(--g-elevated)] p-5">
            <div className="flex items-center justify-between text-xs font-semibold"><span>Reference photo</span><span>{matchedCount}/9 in place · {moves} moves</span></div>
            <img src={photoUrl} alt="Puzzle reference" className="h-52 w-full rounded-xl object-cover shadow-sm" />
            {puzzlePhoto?.caption && <p className="font-hand text-center text-2xl gift-accent">{puzzlePhoto.caption}</p>}
            {solved && <div className="animate-pop rounded-xl border border-[var(--g-accent)] bg-[var(--g-surface)] p-3 text-center text-sm font-semibold">🎉 You solved it! Your hidden note is unlocked below.</div>}
          </div>
        </div>
      </section>

      {solved ? (
        <section className="animate-fade-up"><SectionHeading eyebrow="You found the hidden note!" title="Piece by piece, I adore you" /><LetterEnvelope content={gift.content} recipientName={gift.recipientName} senderName={gift.senderName} defaultOpen /></section>
      ) : (
        <section className="rounded-2xl border border-dashed border-[var(--g-border)] p-7 text-center"><LockKeyhole className="mx-auto h-7 w-7 gift-accent" /><p className="font-display mt-3 text-2xl font-semibold">Your secret letter is locked inside the puzzle</p><p className="mt-1 text-sm gift-muted">Solve the photo above — or tap &ldquo;Skip to note&rdquo; if you prefer.</p></section>
      )}

      {gift.content.photos.length > 1 && <section><SectionHeading eyebrow="More frames" title="The whole collection" /><PhotoGallery photos={gift.content.photos} /></section>}
      {gift.content.reasons.length > 0 && <section><SectionHeading eyebrow="Little pieces of love" title="Every reason fits" /><ReasonWall reasons={gift.content.reasons} /></section>}
      <FinalQuestion content={gift.content} gift={gift} previewMode={previewMode} onCelebrate={onCelebrate} onMilestone={onMilestone} />
      <KeepsakeShareCard gift={gift} shareUrl={shareUrl} />
      <GuestbookSection gift={gift} previewMode={previewMode} onMilestone={onMilestone} />
    </div>
  );
}
