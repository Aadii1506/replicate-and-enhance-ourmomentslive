"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, Check, Download, ExternalLink, Heart, LockKeyhole, MailOpen, Music2, Send, Sparkles, Volume2 } from "lucide-react";
import { playEffect } from "@/lib/audio";
import { downloadKeepsakeCard } from "@/lib/keepsake";
import type { GiftContent, GiftPhoto, GiftRecord, MemoryItem } from "@/lib/gifts";

export function LiveCounter({ dateString }: { dateString?: string }) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  if (!dateString) return null;
  const start = new Date(dateString).getTime();
  if (Number.isNaN(start) || now === null) return null;
  const diff = Math.max(0, now - start);
  const days = Math.floor(diff / 86_400_000);
  const hours = Math.floor((diff / 3_600_000) % 24);
  const minutes = Math.floor((diff / 60_000) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  const years = Math.floor(days / 365);
  const months = Math.floor((days % 365) / 30);
  return (
    <div className="rounded-3xl border border-[var(--g-border)] bg-[var(--g-surface)] p-5 text-center shadow-sm">
      <p className="text-[10px] font-bold tracking-[0.2em] uppercase gift-accent">Every second with you</p>
      <div className="mt-3 grid grid-cols-5 gap-1.5 sm:gap-3">
        {[{ n: years, l: "Years" }, { n: months, l: "Months" }, { n: days, l: "Days" }, { n: String(hours).padStart(2, "0"), l: "Hours" }, { n: String(minutes).padStart(2, "0"), l: "Mins" }].map((unit) => (
          <div key={unit.l} className="rounded-2xl bg-[var(--g-elevated)] py-3">
            <p className="font-display text-2xl font-semibold leading-none sm:text-3xl">{unit.n}</p>
            <p className="mt-1 text-[10px] font-semibold gift-muted">{unit.l}</p>
          </div>
        ))}
      </div>
      <p className="mt-2 font-mono text-[11px] gift-muted">{String(seconds).padStart(2, "0")} seconds ticking forward, right now ♡</p>
    </div>
  );
}

export function PhotoGallery({ photos, columns = 3 }: { photos: GiftPhoto[]; columns?: 2 | 3 }) {
  const [selected, setSelected] = useState<number | null>(null);
  if (!photos.length) return null;
  const next = () => setSelected((prev) => prev === null ? null : (prev + 1) % photos.length);
  const prev = () => setSelected((prev) => prev === null ? null : (prev - 1 + photos.length) % photos.length);

  return (
    <>
      <div className={`grid gap-4 ${columns === 2 ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-1 sm:grid-cols-2 md:grid-cols-3"}`}>
        {photos.map((photo, idx) => (
          <button key={photo.id} type="button" onClick={() => { playEffect("tap"); setSelected(idx); }} className="photo-polaroid group w-full text-left transition-transform duration-300 hover:-translate-y-2 hover:rotate-1 focus:outline-none">
            <div className="aspect-[4/3] overflow-hidden rounded-sm bg-[#e8dcd8]">
              <img src={photo.url} alt={photo.caption || `Memory ${idx + 1}`} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
            </div>
            <p className="font-hand mt-2.5 truncate px-1 text-xl text-[#4c2432]">{photo.caption || `Memory #${idx + 1}`}</p>
          </button>
        ))}
      </div>
      {selected !== null && (
        <div className="fixed inset-0 z-[115] flex items-center justify-center bg-black/85 p-4 backdrop-blur-md" onClick={() => setSelected(null)}>
          <div className="relative max-h-[88vh] max-w-3xl" onClick={(e) => e.stopPropagation()}>
            <img src={photos[selected].url} alt={photos[selected].caption || "Photo"} className="max-h-[70vh] w-auto rounded-2xl object-contain shadow-2xl" />
            <div className="mt-3 flex items-center justify-between gap-4 text-white">
              <button type="button" onClick={prev} className="rounded-full bg-white/15 p-2.5 hover:bg-white/25" aria-label="Previous photo"><ArrowLeft className="h-5 w-5" /></button>
              <div className="text-center"><p className="font-hand text-2xl">{photos[selected].caption || "A favorite moment"}</p><p className="text-xs text-white/60">{selected + 1} / {photos.length}</p></div>
              <button type="button" onClick={next} className="rounded-full bg-white/15 p-2.5 hover:bg-white/25" aria-label="Next photo"><ArrowRight className="h-5 w-5" /></button>
            </div>
            <button type="button" onClick={() => setSelected(null)} className="absolute -right-3 -top-3 rounded-full bg-white px-3 py-1.5 text-xs font-bold text-[#4a1a2c] shadow-lg">✕ Close</button>
          </div>
        </div>
      )}
    </>
  );
}

export function MemoryTimeline({ memories }: { memories: MemoryItem[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  if (!memories.length) return null;
  return (
    <div className="relative mx-auto max-w-3xl space-y-4 before:absolute before:bottom-4 before:left-5 before:top-4 before:w-px before:bg-[var(--g-border)] sm:before:left-1/2">
      {memories.map((item, idx) => {
        const open = openIndex === idx;
        return (
          <div key={item.id} className={`relative pl-12 sm:w-[calc(50%-16px)] sm:pl-0 ${idx % 2 === 0 ? "sm:mr-auto" : "sm:ml-auto"}`}>
            <span className="absolute left-3.5 top-6 z-10 flex h-3.5 w-3.5 rounded-full border-2 border-[var(--g-surface)] bg-[var(--g-accent)] sm:left-auto sm:right-[-23px]" style={idx % 2 === 1 ? { right: "auto", left: "-23px" } : undefined} />
            <button type="button" onClick={() => { playEffect("tap"); setOpenIndex(open ? null : idx); }} className={`w-full rounded-[22px] border p-5 text-left transition-all ${open ? "border-[var(--g-accent)] shadow-md" : "border-[var(--g-border)]"} bg-[var(--g-surface)]`}>
              <p className="text-[10px] font-bold tracking-[0.16em] uppercase gift-accent">{item.date || `Chapter ${idx + 1}`}</p>
              <h4 className="font-display mt-1.5 text-xl font-semibold">{item.title}</h4>
              {(open || idx === 0) && <p className="mt-2 whitespace-pre-line text-sm leading-relaxed gift-muted">{item.story}</p>}
              <p className="mt-3 text-[11px] font-semibold gift-accent">{open ? "Close chapter ↑" : "Read chapter ↓"}</p>
            </button>
          </div>
        );
      })}
    </div>
  );
}

export function ReasonWall({ reasons }: { reasons: string[] }) {
  const [open, setOpen] = useState<number | null>(null);
  if (!reasons.length) return null;
  const colors = ["#FFF2D9", "#FCE2EA", "#E5ECF9", "#E8F1E4", "#F1E5F9", "#FFF1E5"];
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {reasons.map((reason, idx) => (
        <button key={idx} type="button" onClick={() => { playEffect("sparkle"); setOpen(open === idx ? null : idx); }} className="group relative min-h-[142px] rounded-2xl border border-black/5 p-5 text-left shadow-md transition-transform duration-300 hover:-translate-y-1.5 hover:rotate-1" style={{ background: colors[idx % colors.length], color: "#35202a", transform: `rotate(${idx % 2 === 0 ? -1.1 : 1.1}deg)` }}>
          <span className="absolute -top-2.5 left-1/2 h-5 w-16 -translate-x-1/2 -rotate-2 bg-white/65 shadow-sm" />
          <span className="font-hand text-xl text-[#a63f5f]">reason #{String(idx + 1).padStart(2, "0")}</span>
          <p className="mt-2 text-sm font-medium leading-relaxed">{open === idx ? reason : reason.length > 88 ? `${reason.slice(0, 88)}... tap to unfold` : reason}</p>
        </button>
      ))}
    </div>
  );
}

export function LetterEnvelope({ content, recipientName, senderName, defaultOpen = false }: { content: GiftContent; recipientName: string; senderName: string; defaultOpen?: boolean }) {
  const [opened, setOpened] = useState(defaultOpen);
  return (
    <div className="mx-auto max-w-2xl">
      {!opened ? (
        <div className="relative mx-auto max-w-lg py-6 text-center">
          <button type="button" onClick={() => { playEffect("unlock"); setOpened(true); }} className="group relative mx-auto block h-64 w-full max-w-md overflow-hidden rounded-3xl border-2 border-[#e5c9c9] bg-[#f8e5e3] shadow-[0_24px_45px_-18px_rgba(85,31,50,0.32)] transition-transform duration-300 hover:-translate-y-2">
            <div className="absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-[#fff0ed] to-[#f8e1df] [clip-path:polygon(0_0,100%_0,50%_100%)]" />
            <div className="absolute inset-x-0 bottom-0 h-36 bg-[#f2d1d0] [clip-path:polygon(0_100%,100%_100%,50%_0)]" />
            <div className="absolute inset-0 flex flex-col items-center justify-center pt-4">
              <span className="wax-seal flex h-20 w-20 items-center justify-center rounded-full text-3xl text-white transition-transform duration-300 group-hover:scale-115">{content.sealEmoji || "💗"}</span>
              <span className="mt-5 rounded-full bg-white/85 px-4 py-1.5 text-xs font-bold text-[#75233f] shadow-sm">Tap to break the seal</span>
            </div>
          </button>
          <p className="font-hand mt-5 text-2xl text-[#914260]">A letter for {recipientName}, sealed by {senderName}</p>
        </div>
      ) : (
        <div className="animate-fade-up relative overflow-hidden rounded-[28px] border border-[#ebd8d3] bg-[#fffdf9] p-6 text-[#3b1e29] shadow-[0_25px_55px_-25px_rgba(80,28,47,0.3)] sm:p-10">
          <div className="pointer-events-none absolute right-5 top-5 text-4xl opacity-75">{content.sealEmoji || "💗"}</div>
          <p className="text-[10px] font-bold tracking-[0.2em] text-[#b65070] uppercase">A letter just for you</p>
          <h3 className="font-display mt-3 max-w-md pr-10 text-3xl font-semibold leading-tight">{content.letterTitle}</h3>
          <div className="my-5 h-px w-24 bg-[#e4c6cb]" />
          <p className="whitespace-pre-line text-[15px] leading-[1.9] text-[#543642]">{content.letterBody}</p>
          <p className="font-hand mt-6 text-right text-3xl text-[#9f3958]">With love, {senderName} ♡</p>

          {content.voiceNoteUrl && (
            <div className="mt-7 rounded-2xl border border-[#ebd8d3] bg-[#faf0ec] p-4">
              <div className="mb-2 flex items-center gap-2 text-xs font-bold text-[#7f2a47]"><Volume2 className="h-4 w-4" /> A voice note from {senderName}</div>
              <audio controls src={content.voiceNoteUrl} className="h-10 w-full" />
            </div>
          )}
          {content.songUrl && (
            <a href={content.songUrl} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-2 rounded-full border border-[#e4c8ce] bg-white px-4 py-2 text-xs font-semibold text-[#7b2c48] hover:bg-[#fdf0f3]"><Music2 className="h-4 w-4" /> Play our song <ExternalLink className="h-3 w-3" /></a>
          )}
          {content.futureNote && (
            <div className="mt-6 rounded-2xl border border-dashed border-[#dfbec5] bg-[#fbf3f1] p-4 text-xs leading-relaxed text-[#805a68]"><span className="font-bold text-[#8d3451]">One more note:</span> {content.futureNote}</div>
          )}
        </div>
      )}
    </div>
  );
}

export function PromiseVault({ promises }: { promises: string[] }) {
  const [unlocked, setUnlocked] = useState<number[]>([]);
  if (!promises.length) return null;
  const toggle = (idx: number) => {
    if (!unlocked.includes(idx)) {
      playEffect("sparkle");
      setUnlocked((prev) => [...prev, idx]);
    }
  };
  return (
    <div>
      <div className="mb-4 flex items-center justify-between text-xs font-semibold gift-muted">
        <span>Tap each seal to reveal your promise</span>
        <span>{unlocked.length} / {promises.length} opened</span>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {promises.map((promise, idx) => {
          const isOpen = unlocked.includes(idx);
          return (
            <button key={idx} type="button" onClick={() => toggle(idx)} className={`flex min-h-[96px] items-center gap-4 rounded-2xl border p-4 text-left transition-all ${isOpen ? "border-[var(--g-accent)] bg-[var(--g-surface)] shadow-sm" : "border-[var(--g-border)] bg-[var(--g-elevated)] hover:scale-[1.02]"}`}>
              <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${isOpen ? "bg-[var(--g-accent)] text-white" : "border border-[var(--g-border)] bg-[var(--g-surface)]"}`}>
                {isOpen ? <Check className="h-5 w-5" /> : <LockKeyhole className="h-4 w-4 gift-accent" />}
              </span>
              <span className="text-sm font-medium">{isOpen ? promise : `Promise #${idx + 1} · Tap to unseal`}</span>
            </button>
          );
        })}
      </div>
      {unlocked.length === promises.length && <p className="mt-4 text-center font-hand text-2xl gift-accent">All promises sealed with love 💞</p>}
    </div>
  );
}

export function GuestbookSection({ gift, previewMode, onMilestone }: { gift: GiftRecord; previewMode?: boolean; onMilestone?: (stage: string) => void }) {
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [notes, setNotes] = useState<{ name: string; message: string }[]>([]);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [floating, setFloating] = useState<{ id: number; emoji: string }[]>([]);
  const [reactionCounts, setReactionCounts] = useState<Record<string, number>>({});

  useEffect(() => {
    if (previewMode || !gift.id || gift.id === "studio-preview") return;
    fetch(`/api/gifts/${gift.id}`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data.stats?.notes)) setNotes(data.stats.notes);
      })
      .catch(() => {});
  }, [gift.id, previewMode]);

  const react = async (emoji: string) => {
    playEffect("pop");
    const id = Date.now() + Math.random();
    setFloating((prev) => [...prev, { id, emoji }]);
    setTimeout(() => setFloating((prev) => prev.filter((item) => item.id !== id)), 1250);
    setReactionCounts((prev) => ({ ...prev, [emoji]: (prev[emoji] || 0) + 1 }));
    if (!previewMode && gift.id && gift.id !== "studio-preview") {
      await fetch(`/api/gifts/${gift.id}/interact`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ kind: "reaction", emoji }) }).catch(() => {});
    }
    onMilestone?.(`reaction-${emoji}`);
  };

  const submitNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;
    const note = { name: name.trim() || gift.recipientName, message: message.trim() };
    if (previewMode || gift.id === "studio-preview") {
      setNotes((prev) => [note, ...prev]);
      setMessage("");
      setSent(true);
      setTimeout(() => setSent(false), 2500);
      return;
    }
    setSending(true);
    try {
      const res = await fetch(`/api/gifts/${gift.id}/interact`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ kind: "guestbook", ...note }) });
      if (res.ok) {
        setNotes((prev) => [note, ...prev]);
        setMessage("");
        setSent(true);
        setTimeout(() => setSent(false), 2800);
        onMilestone?.("guestbook");
      }
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="rounded-[28px] border border-[var(--g-border)] bg-[var(--g-surface)] p-6 shadow-sm sm:p-8">
      <div className="text-center">
        <p className="text-[10px] font-bold tracking-[0.2em] uppercase gift-accent">Send a little love back</p>
        <h3 className="font-display mt-2 text-3xl font-semibold">Leave a note for {gift.senderName}</h3>
        <p className="mt-1.5 text-sm gift-muted">Tap a reaction, or write a message just between you two.</p>
      </div>
      <div className="relative mt-5 flex flex-wrap justify-center gap-3">
        {floating.map((f) => <span key={f.id} className="animate-rise-heart pointer-events-none absolute bottom-6 text-3xl">{f.emoji}</span>)}
        {["💖", "🥹", "✨", "😂", "🫶", "💌"].map((emoji) => (
          <button key={emoji} type="button" onClick={() => void react(emoji)} className="flex items-center gap-1.5 rounded-full border border-[var(--g-border)] bg-[var(--g-elevated)] px-4 py-2 text-xl transition-transform hover:scale-115 active:scale-95">
            <span>{emoji}</span>{reactionCounts[emoji] ? <span className="text-xs font-bold gift-muted">{reactionCounts[emoji]}</span> : null}
          </button>
        ))}
      </div>
      <form onSubmit={submitNote} className="mt-6 space-y-3">
        <input value={name} onChange={(e) => setName(e.target.value)} maxLength={60} placeholder={`Your name (default: ${gift.recipientName})`} className="w-full rounded-2xl border border-[var(--g-border)] bg-[var(--g-bg)] px-4 py-3 text-sm outline-none focus:border-[var(--g-accent)]" />
        <textarea value={message} onChange={(e) => setMessage(e.target.value)} maxLength={500} rows={3} required placeholder="Tell them what you thought..." className="w-full rounded-2xl border border-[var(--g-border)] bg-[var(--g-bg)] px-4 py-3 text-sm outline-none focus:border-[var(--g-accent)]" />
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs gift-muted">{sent ? "Your note was sent! 💌" : "Only the gift creator can read these notes."}</span>
          <button type="submit" disabled={sending || !message.trim()} className="gift-button disabled:opacity-50"><Send className="h-4 w-4" /> {sending ? "Sending..." : "Send note back"}</button>
        </div>
      </form>
      {notes.length > 0 && (
        <div className="mt-6 space-y-2.5 border-t border-[var(--g-border)] pt-5">
          <p className="text-xs font-bold gift-muted">Notes inside this gift ({notes.length})</p>
          {notes.slice(0, 4).map((note, idx) => <div key={idx} className="rounded-2xl bg-[var(--g-elevated)] px-4 py-3 text-xs leading-relaxed"><p className="font-bold gift-accent">{note.name}</p><p className="mt-1">{note.message}</p></div>)}
        </div>
      )}
    </div>
  );
}

export function FinalQuestion({ content, gift, previewMode, onCelebrate, onMilestone }: { content: GiftContent; gift: GiftRecord; previewMode?: boolean; onCelebrate: () => void; onMilestone?: (stage: string) => void }) {
  const [accepted, setAccepted] = useState(false);
  const [teaseCount, setTeaseCount] = useState(0);
  const [busy, setBusy] = useState(false);
  const sendChoice = async (choice: string) => {
    if (!previewMode && gift.id && gift.id !== "studio-preview") {
      await fetch(`/api/gifts/${gift.id}/interact`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ kind: "response", choice }) }).catch(() => {});
    }
    onMilestone?.(`choice-${choice}`);
  };
  const handleYes = async () => {
    setAccepted(true);
    playEffect("celebrate");
    onCelebrate();
    setBusy(true);
    await sendChoice(content.yesLabel || "Yes!");
    setBusy(false);
  };
  return (
    <div className="overflow-hidden rounded-[30px] border border-[var(--g-border)] bg-[var(--g-surface)] p-7 text-center shadow-md sm:p-10">
      {!accepted ? (
        <>
          <span className="text-4xl">{gift.occasion === "proposal" ? "💍" : gift.occasion === "apology" ? "🕊️" : "💌"}</span>
          <p className="mt-3 text-[10px] font-bold tracking-[0.2em] uppercase gift-accent">One last little question</p>
          <h3 className="font-display mx-auto mt-2 max-w-lg text-3xl font-semibold leading-tight">{content.question}</h3>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button type="button" onClick={() => void handleYes()} className="gift-button px-7 py-3.5">{content.yesLabel || "Yes! 💖"}</button>
            <button type="button" onClick={() => { playEffect("tap"); setTeaseCount((n) => n + 1); }} className="gift-button-outline">{teaseCount > 1 ? "Okay, okay... maybe yes 😉" : content.noLabel || "Let me think"}</button>
          </div>
          {teaseCount > 0 && <p className="mt-4 font-hand text-2xl gift-accent">{teaseCount === 1 ? "Hmm, let me make it worth your while... ✨" : "The yes button is looking pretty lovely! 💕"}</p>}
        </>
      ) : (
        <div className="animate-pop py-3">
          <span className="text-5xl">{gift.occasion === "proposal" ? "💍" : "🎉"}</span>
          <h3 className="font-display mt-3 text-4xl font-semibold">{gift.occasion === "proposal" ? "SHE SAID YES!" : "You just made their day!"}</h3>
          <p className="mt-2 text-sm gift-muted">{busy ? "Saving your response..." : "Your answer has been sent straight back to them 💌"}</p>
        </div>
      )}
    </div>
  );
}

export function KeepsakeShareCard({ gift, shareUrl }: { gift: GiftRecord; shareUrl: string }) {
  return (
    <div className="rounded-[28px] border border-[var(--g-border)] bg-[var(--g-surface)] p-6 text-center">
      <Sparkles className="mx-auto h-5 w-5 gift-accent" />
      <h3 className="font-display mt-2 text-2xl font-semibold">A keepsake of this little world</h3>
      <p className="mt-1 text-xs gift-muted">Save this card so you can reopen the magic anytime.</p>
      <button type="button" onClick={() => downloadKeepsakeCard(gift, shareUrl)} className="gift-button mt-4"><Download className="h-4 w-4" /> Save keepsake card</button>
    </div>
  );
}

export function LetterIcon() { return <MailOpen className="h-4 w-4" />; }
