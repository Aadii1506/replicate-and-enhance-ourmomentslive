"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Copy, Heart, Music2, Sparkles, Volume2, VolumeX, X } from "lucide-react";
import { BrandMark } from "@/components/BrandMark";
import { ConfettiBurst } from "@/components/ConfettiBurst";
import { ApologyScene, BirthdayScene, MuseumScene, ProposalScene, PuzzleScene } from "@/components/GiftScenes";
import { playEffect, setAmbientMusic } from "@/lib/audio";
import { getOccasion, THEMES, themeStyle, type GiftRecord } from "@/lib/gifts";

export function GiftExperience({ gift, previewMode = false, onClose }: { gift: GiftRecord; previewMode?: boolean; onClose?: () => void }) {
  const [opened, setOpened] = useState(false);
  const [flipped, setFlipped] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const [confetti, setConfetti] = useState(false);
  const [copied, setCopied] = useState(false);
  const [bowsDragged, setBowsDragged] = useState(false);
  const [dragStart, setDragStart] = useState<number | null>(null);
  const occasion = getOccasion(gift.occasion);
  const coverImage = gift.content.photos[0]?.url || occasion.image;

  useEffect(() => {
    return () => setAmbientMusic(false);
  }, []);

  const toggleSound = () => {
    const next = !soundOn;
    setSoundOn(next);
    setAmbientMusic(next);
    if (next) playEffect("sparkle");
  };

  const openGift = () => {
    playEffect("unlock");
    setOpened(true);
    setAmbientMusic(soundOn);
    setTimeout(() => setConfetti(true), 260);
  };

  const milestone = (stage: string) => {
    if (previewMode || !gift.id || gift.id === "studio-preview") return;
    fetch(`/api/gifts/${gift.id}/interact`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind: "milestone", stage }),
    }).catch(() => {});
  };

  const copyUrl = async () => {
    if (typeof window === "undefined") return;
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/g/${gift.slug}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch { /* ignore */ }
  };

  if (!opened) {
    return (
      <div className="gift-theme relative flex min-h-screen flex-col overflow-hidden" style={themeStyle(gift.theme)}>
        <div className="pointer-events-none absolute -left-24 top-1/4 h-72 w-72 rounded-full bg-[var(--g-elevated)] blur-3xl opacity-80" />
        <div className="pointer-events-none absolute -right-24 bottom-1/4 h-72 w-72 rounded-full bg-[var(--g-elevated)] blur-3xl opacity-80" />
        <header className="relative z-10 flex items-center justify-between px-5 py-4 sm:px-8">
          <BrandMark href={previewMode ? "#" : "/"} light={!!THEMES[gift.theme]?.isDark} />
          <div className="flex items-center gap-2">
            <button type="button" onClick={toggleSound} className="gift-button-outline py-2 text-xs"><span>{soundOn ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}</span><span className="hidden sm:inline">{soundOn ? "Sound on" : "Sound off"}</span></button>
            {onClose ? <button type="button" onClick={onClose} className="gift-button-outline py-2 text-xs"><X className="h-4 w-4" /> Exit preview</button> : <Link href="/create" className="gift-button-outline py-2 text-xs">Make your own <ArrowRight className="h-3.5 w-3.5" /></Link>}
          </div>
        </header>

        <main className="relative z-10 mx-auto flex w-full max-w-4xl flex-1 flex-col items-center justify-center px-4 py-8 text-center">
          <p className="text-[11px] font-bold tracking-[0.22em] uppercase gift-accent">✦ {occasion.eyebrow} · Made by {gift.senderName} ✦</p>
          <h1 className="font-display mt-3 text-4xl font-semibold leading-tight sm:text-6xl">A little something, <span className="italic font-normal gift-accent">for {gift.recipientName}.</span></h1>
          <p className="mt-3 max-w-md text-sm gift-muted">{gift.content.coverMessage || "Pull the ribbon to unwrap your surprise."}</p>

          <div className="relative mt-8 w-full max-w-[460px]">
            <div className="pointer-events-none absolute -inset-3 rounded-[40px] border border-dashed border-[var(--g-border)] opacity-70" />
            <div className="relative overflow-hidden rounded-[32px] border border-[var(--g-border)] bg-[var(--g-surface)] p-3.5 shadow-[0_35px_70px_-22px_rgba(64,21,39,0.34)] sm:p-4">
              <div className="relative h-[340px] overflow-hidden rounded-[24px]">
                <img src={coverImage} alt="Gift cover" className="h-full w-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-black/10" />
                <span className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1.5 text-[11px] font-bold text-[#6e2540] shadow-sm">{occasion.label}</span>
                <span className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-white/85 text-lg shadow-sm">💌</span>

                <button type="button" onClick={() => { playEffect("tap"); setFlipped(!flipped); }} className="absolute bottom-4 left-4 right-4 rounded-2xl border border-white/40 bg-white/92 p-4 text-center text-[#361b26] shadow-lg backdrop-blur-md transition-transform hover:-translate-y-1">
                  {!flipped ? (
                    <>
                      <p className="text-[10px] font-bold tracking-[0.18em] uppercase text-[#ab5470]">For {gift.recipientName}</p>
                      <p className="font-display mt-1 text-2xl font-semibold leading-tight">{gift.headline}</p>
                      <p className="font-hand mt-1 text-xl text-[#a63c5d]">with love, {gift.senderName} ♡</p>
                    </>
                  ) : (
                    <>
                      <p className="text-[10px] font-bold tracking-[0.18em] uppercase text-[#ab5470]">Shh... inside this gift</p>
                      <div className="mt-2 flex flex-wrap justify-center gap-1.5">{occasion.experiences.map((e) => <span key={e} className="rounded-full bg-[#f7e7ea] px-2.5 py-1 text-[10px] font-semibold text-[#743148]">✦ {e}</span>)}</div>
                    </>
                  )}
                  <span className="absolute -top-3 right-4 rounded-full bg-[#74223d] px-2.5 py-0.5 text-[10px] font-semibold text-white">{flipped ? "Front ↻" : "Tap to peek ↻"}</span>
                </button>
              </div>
              {/* Interactive bow */}
              <button type="button" onClick={openGift} onPointerDown={(e) => { setDragStart(e.clientX); setBowsDragged(false); }} onPointerUp={(e) => { if (dragStart !== null && Math.abs(e.clientX - dragStart) > 22) { setBowsDragged(true); openGift(); } setDragStart(null); }} className="group absolute -top-6 left-1/2 z-20 flex -translate-x-1/2 flex-col items-center" aria-label="Pull the ribbon to open gift">
                <span className={`flex h-16 w-16 items-center justify-center rounded-full border-4 border-white bg-[#f5ced8] text-3xl shadow-xl transition-all duration-300 group-hover:scale-115 ${bowsDragged ? "translate-y-4 scale-125 opacity-60" : "animate-sway"}`}>🎀</span>
                <span className="mt-1 whitespace-nowrap rounded-full bg-[var(--g-accent)] px-3.5 py-1 text-[11px] font-bold text-white shadow-md">Pull ribbon or tap to unwrap</span>
              </button>
            </div>
          </div>

          <button type="button" onClick={openGift} className="gift-button mt-8 px-7 py-3.5"><Sparkles className="h-4 w-4" /> Open your surprise <ArrowRight className="h-4 w-4" /></button>
          <p className="mt-3 text-xs gift-muted">A private interactive keepsake · Best on mobile or desktop</p>
        </main>
        <footer className="relative z-10 px-5 py-4 text-center text-xs gift-muted">Made with love on <Link href="/" className="font-bold gift-accent hover:underline">dearly.</Link></footer>
      </div>
    );
  }

  const sceneProps = { gift, previewMode, onCelebrate: () => setConfetti(true), onMilestone: milestone };

  return (
    <div className="gift-theme min-h-screen" style={themeStyle(gift.theme)}>
      <ConfettiBurst active={confetti} onDone={() => setConfetti(false)} />
      <header className="sticky top-0 z-30 border-b border-[var(--g-border)] bg-[var(--g-bg)]/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            {onClose ? <button type="button" onClick={onClose} className="gift-button-outline py-1.5 text-xs"><X className="h-3.5 w-3.5" /> Back to studio</button> : <BrandMark light={!!THEMES[gift.theme]?.isDark} />}
            <span className="hidden h-5 w-px bg-[var(--g-border)] sm:block" />
            <div className="hidden sm:block"><p className="text-xs font-bold">For {gift.recipientName}</p><p className="text-[10px] gift-muted">{occasion.label} · by {gift.senderName}</p></div>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" onClick={toggleSound} className="gift-button-outline py-1.5 text-xs" aria-label="Toggle ambient music">{soundOn ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}<span className="hidden md:inline">{soundOn ? "Music on" : "Play music"}</span></button>
            {!previewMode && <button type="button" onClick={() => void copyUrl()} className="gift-button-outline py-1.5 text-xs">{copied ? "Copied ✓" : <><Copy className="h-3.5 w-3.5" /> Copy link</>}</button>}
            {onClose ? <button type="button" onClick={() => setOpened(false)} className="gift-button-outline py-1.5 text-xs">Gift cover</button> : <Link href="/create" className="hidden rounded-full bg-[var(--g-accent)] px-4 py-2 text-xs font-semibold text-white hover:opacity-90 sm:inline-flex">Make your own <Heart className="ml-1 h-3 w-3" /></Link>}
          </div>
        </div>
      </header>

      <main>
        {occasion.scene === "birthday" && <BirthdayScene {...sceneProps} />}
        {occasion.scene === "museum" && <MuseumScene {...sceneProps} />}
        {occasion.scene === "proposal" && <ProposalScene {...sceneProps} />}
        {occasion.scene === "apology" && <ApologyScene {...sceneProps} />}
        {occasion.scene === "puzzle" && <PuzzleScene {...sceneProps} />}
      </main>

      <footer className="border-t border-[var(--g-border)] bg-[var(--g-surface)] px-4 py-8 text-center">
        <p className="font-hand text-2xl gift-accent">Made by hand, with love, for {gift.recipientName}.</p>
        <div className="mt-2 flex flex-wrap items-center justify-center gap-3 text-xs gift-muted">
          <span>Powered by <Link href="/" className="font-bold gift-accent hover:underline">dearly.</Link></span>
          {!previewMode && <Link href="/create" className="font-semibold gift-accent hover:underline">Create your own surprise →</Link>}
        </div>
      </footer>
    </div>
  );
}
