"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight, ArrowUpRight, Camera, ChevronDown, Gift, Heart, LockKeyhole,
  MessageCircleHeart, Music2, Play, Sparkles, Star, WandSparkles, Check,
  Eye, Volume2, Clock3, QrCode, Send, Puzzle, Cake, DoorOpen, MailOpen,
} from "lucide-react";
import { BrandMark } from "@/components/BrandMark";
import { OCCASIONS, type OccasionId } from "@/lib/gifts";

const DEMO_MAP: Record<OccasionId, string> = {
  birthday: "demo-birthday",
  "best-friend": "demo-best-friend",
  girlfriend: "demo-girlfriend",
  boyfriend: "demo-boyfriend",
  anniversary: "demo-anniversary",
  proposal: "demo-proposal",
  apology: "demo-apology",
  puzzle: "demo-puzzle",
  family: "demo-family",
  "thank-you": "demo-thank-you",
};

const FAQS = [
  {
    q: "What exactly will the recipient get?",
    a: "They get a private, mobile-friendly interactive website made just for them. Depending on the occasion, it can include a ribbon gift box, birthday cake, friendship museum, live anniversary counter, photo puzzle, voice note, sealed letter, and a private note-back guestbook.",
  },
  {
    q: "Can I preview it before sharing the link?",
    a: "Absolutely. Watch your changes update in the live preview while you build, then open the full interactive preview before publishing. Nothing goes live until you choose to publish.",
  },
  {
    q: "Can I upload our own photos and record a voice note?",
    a: "Yes! Upload up to 8 photos with captions, rearrange them, and record a voice message right in your browser using your microphone. You can also attach a Spotify or YouTube song link.",
  },
  {
    q: "Is the gift private?",
    a: "Yes. Every gift gets its own unguessable link, and you can add an optional access code so only someone who knows the code can open it. You can also schedule a midnight or future unlock time.",
  },
  {
    q: "Can the recipient reply?",
    a: "Yes. Every gift includes floating heart reactions and a private guestbook so they can send a note straight back to you. Your creator dashboard shows views, reactions, and responses.",
  },
  {
    q: "Is the full premium version really free?",
    a: "Yes. Every premium feature is unlocked from the very first step — photo puzzles, voice notes, private access codes, scheduled midnight unlock, QR keepsake cards, guestbook notes, and live analytics. There is no payment, checkout, trial, or subscription.",
  },
];

export default function LandingPage() {
  const [recipient, setRecipient] = useState("Ananya");
  const [sender, setSender] = useState("Rahul");
  const [heroOccasion, setHeroOccasion] = useState<OccasionId>("birthday");
  const [flipped, setFlipped] = useState(false);
  const [unwrapped, setUnwrapped] = useState(false);
  const [candlesOut, setCandlesOut] = useState(false);
  const [activeDemo, setActiveDemo] = useState<"birthday" | "museum" | "puzzle" | "letter">("birthday");
  const [knocks, setKnocks] = useState(0);
  const [sealOpen, setSealOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const selectedOccasion = OCCASIONS.find((o) => o.id === heroOccasion) ?? OCCASIONS[0];

  return (
    <div id="top" className="min-h-screen bg-[#fbf6f1] text-[#2d1a22]">
      {/* Announcement */}
      <div className="bg-[#74223d] px-4 py-2 text-center text-xs font-medium tracking-wide text-[#ffe8ed] sm:text-[13px]">
        <span className="mr-2">✦</span> Full premium gift studio unlocked free <span className="mx-2 opacity-45">•</span> No payment, start creating now <span className="ml-2">✦</span>
      </div>

      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-[#eadbd7]/80 bg-[#fbf6f1]/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
          <BrandMark />
          <nav className="hidden items-center gap-7 text-sm font-medium text-[#6a535d] md:flex">
            <a href="#occasions" className="transition-colors hover:text-[#74223d]">Occasions</a>
            <a href="#experiences" className="transition-colors hover:text-[#74223d]">Experiences</a>
            <a href="#how-it-works" className="transition-colors hover:text-[#74223d]">How it works</a>
            <Link href="/my-gifts" className="transition-colors hover:text-[#74223d]">My gifts</Link>
          </nav>
          <div className="flex items-center gap-2.5">
            <Link href="/g/demo-birthday" className="hidden items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-semibold text-[#6e4755] transition-colors hover:bg-[#f3e5e3] sm:inline-flex">
              <Play className="h-3.5 w-3.5 fill-current" /> Live demo
            </Link>
            <Link href="/create" className="inline-flex items-center gap-2 rounded-full bg-[#74223d] px-4 py-2.5 text-sm font-semibold text-white shadow-[0_8px_20px_-8px_rgba(116,34,61,0.7)] transition-all hover:-translate-y-0.5 hover:bg-[#8e2c4c] sm:px-5">
              Create a gift <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden pb-16 pt-10 sm:pb-24 sm:pt-14">
        <div className="pointer-events-none absolute -left-40 top-10 h-[420px] w-[420px] rounded-full bg-[#f6dce2]/60 blur-[100px]" />
        <div className="pointer-events-none absolute -right-24 top-24 h-[460px] w-[460px] rounded-full bg-[#f4e4ce]/65 blur-[100px]" />
        <div className="relative mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)] items-center gap-12 px-4 sm:px-6 lg:grid-cols-[minmax(0,1.03fr)_minmax(0,0.97fr)] lg:gap-8 lg:px-8">
          <div className="animate-fade-up min-w-0">
            <div className="mb-6 inline-flex max-w-full flex-wrap items-center justify-center gap-2 rounded-full border border-[#e9cfd4] bg-white/80 px-4 py-1.5 text-center text-[11px] font-semibold tracking-[0.08em] text-[#8f3653] shadow-sm uppercase sm:text-xs sm:tracking-[0.1em]">
              <Sparkles className="h-3.5 w-3.5 shrink-0" /> Full premium experience · 100% free, no payment
            </div>
            <h1 className="font-display text-[clamp(3.2rem,6.2vw,5.9rem)] leading-[0.98] font-semibold tracking-[-0.055em] text-[#2d1a22]">
              Make them feel <span className="block italic font-normal text-[#c44b6c]">unforgettable.</span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-[#6f5962] sm:text-lg">
              Turn your photos, memories, voice, and words into a magical interactive surprise website for your best friend, partner, birthday star, or anyone you adore. Every premium feature is already unlocked.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link href="/create" className="inline-flex items-center gap-2.5 rounded-full bg-[#74223d] px-7 py-4 text-sm font-semibold text-white shadow-[0_14px_28px_-10px_rgba(116,34,61,0.7)] transition-all hover:-translate-y-0.5 hover:bg-[#8e2c4c]">
                Start free premium studio <ArrowRight className="h-4 w-4" />
              </Link>
              <Link href="/g/demo-best-friend" className="inline-flex items-center gap-2 rounded-full border border-[#dfc4c9] bg-white/85 px-5 py-4 text-sm font-semibold text-[#5e3040] transition-all hover:-translate-y-0.5 hover:bg-white">
                <Eye className="h-4 w-4" /> Walk through a gift
              </Link>
            </div>
            <div className="mt-9 flex flex-wrap items-center gap-6 border-t border-[#e7d9d6] pt-5 text-xs font-medium text-[#7f6971]">
              <div className="flex items-center gap-2"><span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#f5dfe5] text-[#a43b5a]"><Heart className="h-3.5 w-3.5 fill-current" /></span> Made in ~3 minutes</div>
              <div className="flex items-center gap-2"><span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#f7ebd7] text-[#a57130]"><Camera className="h-3.5 w-3.5" /></span> Upload real photos & voice</div>
              <div className="flex items-center gap-2"><span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#e6ebf8] text-[#506b9e]"><LockKeyhole className="h-3.5 w-3.5" /></span> Private shareable link</div>
            </div>
          </div>

          {/* Interactive hero gift studio mockup */}
          <div className="relative mx-auto w-full min-w-0 max-w-[560px]">
            <div className="pointer-events-none absolute -left-12 top-12 hidden h-28 w-28 rotate-[-12deg] rounded-2xl border-8 border-white bg-[#f3d7dc] opacity-90 shadow-xl lg:block">
              <img src="/images/bestfriend-editorial.png" alt="Friendship keepsake" className="h-full w-full object-cover" />
              <span className="font-hand absolute -bottom-7 left-3 text-2xl text-[#74223d]">our favorite chaos ♡</span>
            </div>
            <div className="pointer-events-none absolute -right-7 bottom-10 hidden w-32 rotate-[9deg] rounded-2xl border-[6px] border-white bg-white p-1.5 shadow-2xl lg:block">
              <img src="/images/proposal-editorial.png" alt="Romantic keepsake" className="h-28 w-full rounded-lg object-cover" />
              <span className="font-hand block pt-1 text-center text-base text-[#74223d]">forever starts here</span>
            </div>

            <div className="relative mx-auto max-w-[460px] rounded-[36px] border border-[#ebd6d6] bg-[#fffdf9]/90 p-3.5 shadow-[0_35px_80px_-24px_rgba(84,28,49,0.28)] backdrop-blur-md sm:p-5">
              {/* Top controls */}
              <div className="flex items-center justify-between border-b border-[#f0e3df] pb-3.5">
                <div className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#e8a5b4]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#efd09d]" />
                  <span className="h-2.5 w-2.5 rounded-full bg-[#b6cfa9]" />
                </div>
                <span className="text-[11px] font-semibold tracking-[0.14em] text-[#9a7b84] uppercase">Interactive gift preview</span>
                <button type="button" onClick={() => { setFlipped(!flipped); setUnwrapped(false); }} className="text-xs font-semibold text-[#a13b5a] hover:underline">
                  {flipped ? "Front" : "Flip tag"}
                </button>
              </div>

              {/* Occasion pills */}
              <div className="mt-3.5 flex flex-wrap gap-1.5">
                {(["birthday", "best-friend", "girlfriend", "anniversary", "proposal"] as OccasionId[]).map((id) => {
                  const meta = OCCASIONS.find((o) => o.id === id)!;
                  return (
                    <button key={id} type="button" onClick={() => { setHeroOccasion(id); setUnwrapped(false); setFlipped(false); }}
                      className={`rounded-full px-3 py-1.5 text-[11px] font-semibold transition-all ${heroOccasion === id ? "bg-[#74223d] text-white shadow-sm" : "bg-[#f6ebe8] text-[#765461] hover:bg-[#eedbd9]"}`}>
                      {meta.label.split(" /")[0]}
                    </button>
                  );
                })}
              </div>

              {/* Interactive gift visual */}
              <div className="relative mt-3.5 min-h-[380px] overflow-hidden rounded-[26px] border border-[#eddad9] bg-gradient-to-br from-[#fdf3ee] via-[#f9e5e8] to-[#f1dfd7] p-5">
                <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/40 blur-2xl" />
                <div className="pointer-events-none absolute -bottom-12 -left-10 h-44 w-44 rounded-full bg-[#de89a4]/25 blur-2xl" />
                <span className="absolute left-5 top-4 text-base animate-twinkle">✦</span>
                <span className="absolute right-8 top-8 text-sm animate-twinkle" style={{ animationDelay: "0.8s" }}>✧</span>

                {!unwrapped ? (
                  <div className="relative flex h-[342px] flex-col items-center justify-between py-2">
                    <div className="flex w-full items-center justify-between text-[11px] font-semibold text-[#9a6f7d]">
                      <span>FOR YOU, {recipient.toUpperCase() || "YOU"}</span>
                      <button type="button" onClick={() => setFlipped(!flipped)} className="rounded-full bg-white/70 px-2.5 py-1 hover:bg-white">Tap to flip ↻</button>
                    </div>
                    <button type="button" onClick={() => setUnwrapped(true)} className="group relative flex w-full max-w-[300px] flex-col items-center rounded-[26px] border border-[#e8c6ca] bg-[#fffdf9] p-6 text-center shadow-[0_18px_35px_-14px_rgba(91,36,53,0.28)] transition-transform duration-300 hover:-translate-y-1.5">
                      <span className="absolute -top-5 left-1/2 flex h-10 w-10 -translate-x-1/2 items-center justify-center rounded-full bg-[#f6d9e0] text-xl shadow-md animate-sway">🎀</span>
                      {!flipped ? (
                        <>
                          <span className="text-[11px] font-semibold tracking-[0.18em] text-[#a97784] uppercase">A little gift from</span>
                          <span className="font-hand mt-2 text-4xl font-semibold text-[#74223d]">{sender || "someone special"}</span>
                          <div className="my-4 h-px w-28 bg-[#ebd6d8]" />
                          <p className="font-display text-3xl font-medium text-[#3a1d28]">for {recipient || "you"}<span className="text-[#c44b6c]">.</span></p>
                          <p className="mt-2 text-xs text-[#8a6d76]">{selectedOccasion.eyebrow} · {selectedOccasion.label}</p>
                        </>
                      ) : (
                        <>
                          <span className="text-[11px] font-semibold tracking-[0.18em] text-[#a97784] uppercase">Shh, inside this gift</span>
                          <div className="mt-4 space-y-2.5 text-left text-sm font-medium text-[#5a3743]">
                            {selectedOccasion.experiences.map((item) => <div key={item} className="flex items-center gap-2"><span>✦</span>{item}</div>)}
                          </div>
                        </>
                      )}
                      <span className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#74223d] px-5 py-2.5 text-xs font-semibold text-white transition-transform group-hover:scale-105">
                        Pull the ribbon <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    </button>
                    <div className="flex w-full items-center justify-between gap-2 rounded-2xl bg-white/60 px-3 py-2 text-xs text-[#74505d] backdrop-blur-sm">
                      <label className="flex items-center gap-1.5">To: <input value={recipient} maxLength={18} onChange={(e) => setRecipient(e.target.value)} className="w-24 border-b border-[#c99da8] bg-transparent font-semibold text-[#5a2336] outline-none" aria-label="Recipient name" /></label>
                      <label className="flex items-center gap-1.5">From: <input value={sender} maxLength={18} onChange={(e) => setSender(e.target.value)} className="w-24 border-b border-[#c99da8] bg-transparent font-semibold text-[#5a2336] outline-none" aria-label="Sender name" /></label>
                      <Link href={`/create?occasion=${heroOccasion}`} className="rounded-full bg-[#74223d] p-1.5 text-white" aria-label="Use this in builder"><ArrowUpRight className="h-3.5 w-3.5" /></Link>
                    </div>
                  </div>
                ) : (
                  <div className="animate-pop flex h-[342px] flex-col justify-between rounded-2xl border border-white/70 bg-[#fffdf9]/95 p-5 text-center shadow-inner">
                    <div className="flex items-center justify-between text-[11px] font-semibold text-[#a14d68]">
                      <span>✦ IT&apos;S UNWRAPPED</span>
                      <button type="button" onClick={() => { setUnwrapped(false); setCandlesOut(false); }} className="underline">Wrap again</button>
                    </div>
                    <div className="flex flex-col items-center">
                      <div className="mb-3 text-4xl">{heroOccasion === "birthday" ? "🎂" : heroOccasion === "proposal" ? "💍" : heroOccasion === "anniversary" ? "🥂" : "💌"}</div>
                      <h3 className="font-display text-3xl font-semibold text-[#4c1c2e]">{heroOccasion === "birthday" ? `Happy birthday, ${recipient || "you"}!` : selectedOccasion.sampleHeadline}</h3>
                      <p className="mt-2 max-w-[270px] text-xs leading-relaxed text-[#7d626b]">{selectedOccasion.shortDescription}</p>
                      {heroOccasion === "birthday" && (
                        <div className="mt-4 flex items-center gap-3">
                          {[0, 1, 2, 3].map((i) => <button key={i} type="button" onClick={() => setCandlesOut(!candlesOut)} aria-label="Toggle candles" className={`text-2xl transition-all ${candlesOut ? "opacity-30 grayscale" : "animate-flicker"}`}>🕯️</button>)}
                          <button type="button" onClick={() => setCandlesOut(!candlesOut)} className="rounded-full border border-[#e6c8ce] bg-white px-3 py-1.5 text-[11px] font-semibold text-[#74223d] hover:bg-[#fbeef1]">{candlesOut ? "Relight" : "Blow out!"}</button>
                        </div>
                      )}
                    </div>
                    <Link href={`/create?occasion=${heroOccasion}`} className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#74223d] py-3 text-xs font-semibold text-white hover:bg-[#8d2b4b]">
                      Make this for {recipient || "someone"} <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Ticker */}
      <div className="overflow-hidden border-y border-[#ead9d4] bg-[#fffdf9] py-3.5">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-7 gap-y-2 text-xs font-semibold tracking-[0.12em] text-[#8d6572] uppercase sm:text-[13px]">
          <span>Birthdays</span><span className="text-[#cf94a3]">✦</span>
          <span>Best friends</span><span className="text-[#cf94a3]">✦</span>
          <span>Girlfriends & boyfriends</span><span className="text-[#cf94a3]">✦</span>
          <span>Anniversaries</span><span className="text-[#cf94a3]">✦</span>
          <span>Proposals</span><span className="text-[#cf94a3]">✦</span>
          <span>Apologies</span><span className="text-[#cf94a3]">✦</span>
          <span>Family</span><span className="text-[#cf94a3]">✦</span>
          <span>Just because</span>
        </div>
      </div>

      {/* Occasions grid */}
      <section id="occasions" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-24 lg:px-8">
        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
          <div>
            <p className="text-xs font-bold tracking-[0.18em] text-[#b94667] uppercase">Pick their world</p>
            <h2 className="font-display mt-3 text-4xl font-semibold tracking-[-0.04em] text-[#2d1a22] sm:text-5xl">A surprise for <span className="italic font-normal text-[#c44b6c]">every story.</span></h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-[#765e67]">Every template is a starting point. Make it entirely yours with their name, your photos, your words, your color palette, and your favorite little rituals.</p>
        </div>
        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {OCCASIONS.map((occasion, idx) => (
            <div key={occasion.id} className="group relative flex min-h-[332px] flex-col overflow-hidden rounded-[24px] border border-[#eadbd8] bg-[#fffdf9] shadow-[0_8px_22px_-16px_rgba(74,26,43,0.28)] transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_22px_42px_-16px_rgba(74,26,43,0.25)]">
              <div className="relative h-[176px] overflow-hidden bg-[#efe1dd]">
                <img src={occasion.image} alt={`${occasion.label} personalized gift`} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#2d1520]/45 via-transparent to-transparent" />
                {occasion.badge && <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-bold text-[#74223d] shadow-sm">{occasion.badge}</span>}
                <span className="absolute bottom-3 right-3 flex h-7 w-7 items-center justify-center rounded-full bg-white/90 text-[#74223d] opacity-0 transition-all group-hover:opacity-100"><ArrowUpRight className="h-4 w-4" /></span>
              </div>
              <div className="flex flex-1 flex-col p-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-xl font-semibold text-[#341d26]">{occasion.label}</h3>
                  <span className="font-hand text-xl text-[#c44b6c]">0{idx + 1}</span>
                </div>
                <p className="mt-1.5 flex-1 text-xs leading-relaxed text-[#7c646d]">{occasion.shortDescription}</p>
                <div className="mt-4 flex items-center justify-between border-t border-[#f0e4e1] pt-3">
                  <Link href={`/create?occasion=${occasion.id}`} className="inline-flex items-center gap-1 text-xs font-bold text-[#862d4b] hover:underline">Customize <ArrowRight className="h-3.5 w-3.5" /></Link>
                  <Link href={`/g/${DEMO_MAP[occasion.id]}`} className="text-[11px] font-semibold text-[#947581] hover:text-[#74223d]">Live demo ↗</Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Interactive experience playground */}
      <section id="experiences" className="relative overflow-hidden bg-[#f4e8e4] py-20 sm:py-24">
        <div className="pointer-events-none absolute inset-0 paper-texture opacity-60" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-12 lg:grid-cols-[1.15fr_0.85fr]">
            <div>
              <p className="text-xs font-bold tracking-[0.18em] text-[#b94667] uppercase">Not just another digital card</p>
              <h2 className="font-display mt-3 text-4xl font-semibold tracking-[-0.04em] text-[#2d1a22] sm:text-5xl">Little moments they can <span className="italic font-normal text-[#c44b6c]">actually play with.</span></h2>
              <p className="mt-4 max-w-lg text-sm leading-relaxed text-[#705761] sm:text-base">Tap the interactive demos below. These are the same tactile touches that make our gifts feel like opening something made by hand.</p>

              <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-2">
                {[
                  { icon: Cake, label: "Candles & balloons", sub: "Birthday magic" },
                  { icon: DoorOpen, label: "Knock-to-enter doors", sub: "Secret museums" },
                  { icon: Puzzle, label: "Photo tile puzzles", sub: "Hidden notes" },
                  { icon: MailOpen, label: "Wax-sealed letters", sub: "Voice & words" },
                ].map(({ icon: Icon, label, sub }) => (
                  <div key={label} className="rounded-2xl border border-[#e6d2ce] bg-white/75 p-3.5 backdrop-blur-sm">
                    <Icon className="h-5 w-5 text-[#ad3f60]" />
                    <p className="mt-2 text-xs font-bold text-[#3b212b]">{label}</p>
                    <p className="text-[11px] text-[#866d75]">{sub}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Playable mini experience card */}
            <div className="rounded-[30px] border border-[#ead4d1] bg-[#fffdf9] p-4 shadow-[0_30px_70px_-25px_rgba(82,27,46,0.28)] sm:p-5">
              <div className="flex flex-wrap gap-1.5 rounded-full bg-[#f6ebea] p-1.5">
                {[
                  { id: "birthday", label: "🎂 Birthday" },
                  { id: "museum", label: "🚪 Museum" },
                  { id: "letter", label: "💌 Wax letter" },
                  { id: "puzzle", label: "🧩 Puzzle" },
                ].map((tab) => (
                  <button key={tab.id} type="button" onClick={() => setActiveDemo(tab.id as typeof activeDemo)}
                    className={`flex-1 rounded-full px-2.5 py-2 text-[11px] font-semibold transition-all sm:text-xs ${activeDemo === tab.id ? "bg-[#74223d] text-white shadow-sm" : "text-[#74525e] hover:bg-white/60"}`}>{tab.label}</button>
                ))}
              </div>
              <div className="mt-4 flex min-h-[310px] flex-col items-center justify-center rounded-[22px] border border-[#f0e0dc] bg-gradient-to-br from-[#fbf1ed] to-[#f4e0e2] p-6 text-center">
                {activeDemo === "birthday" && (
                  <div className="animate-fade-up">
                    <p className="font-hand text-3xl text-[#a23a5b]">make a wish, {recipient || "friend"}!</p>
                    <div className="relative mx-auto my-4 flex h-36 w-52 items-end justify-center">
                      <div className="absolute bottom-12 h-16 w-40 rounded-b-[44px] rounded-t-2xl bg-gradient-to-b from-[#f6b6c4] to-[#e787a2] shadow-[inset_0_8px_14px_rgba(255,255,255,0.5),0_12px_20px_rgba(132,45,75,0.2)]" />
                      <div className="absolute bottom-[100px] h-7 w-44 rounded-full bg-[#fff6f3] shadow-md" />
                      <div className="absolute bottom-[112px] flex gap-5">
                        {[0, 1, 2].map((i) => <div key={i} className="flex flex-col items-center">
                          <div className={`h-6 w-1.5 rounded-full bg-[#fbe3ad] ${candlesOut ? "opacity-30" : ""}`} />
                          {!candlesOut && <div className="animate-flicker -mt-1 h-5 w-3 rounded-full bg-gradient-to-t from-[#ff9f43] to-[#fff196] shadow-[0_0_14px_#ffbd59]" />}
                        </div>)}
                      </div>
                      <div className="absolute bottom-1 flex gap-1.5">{["#ffe0e8", "#f8a9bc", "#fff0d8", "#e788a2", "#ffd3dd"].map((c) => <span key={c} className="h-3.5 w-3.5 rounded-full" style={{ background: c }} />)}</div>
                    </div>
                    <button type="button" onClick={() => setCandlesOut(!candlesOut)} className="rounded-full bg-[#74223d] px-5 py-2.5 text-xs font-semibold text-white shadow-md hover:bg-[#8e2c4c]">{candlesOut ? "Relight & wish again ✨" : "Tap candles to make a wish ✨"}</button>
                    {candlesOut && <p className="mt-3 text-xs font-semibold text-[#8a3452]">Wish sent! Now imagine popping 6 reasons balloons 🎈</p>}
                  </div>
                )}
                {activeDemo === "museum" && (
                  <div className="animate-fade-up">
                    <span className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#e8d3d8] text-xl">🗝️</span>
                    <p className="text-[11px] font-bold tracking-[0.18em] text-[#9e4d68] uppercase">The museum of us · VIP guest: {recipient}</p>
                    <h3 className="font-display mt-2 text-3xl font-semibold text-[#3c1b2a]">{knocks >= 3 ? "Welcome inside! ✨" : "Knock three times to enter."}</h3>
                    <p className="mt-2 max-w-xs text-xs text-[#7e606b]">{knocks >= 3 ? "Room 1: Our story. Room 2: Our photos. Room 3: Little love notes. Room 4: Your sealed letter." : "Every room holds a memory, a secret note, or a promise only you can unlock."}</p>
                    <button type="button" onClick={() => setKnocks(knocks >= 3 ? 0 : knocks + 1)} className="mt-5 rounded-full bg-[#74223d] px-5 py-2.5 text-xs font-semibold text-white shadow-md hover:bg-[#8e2c4c]">
                      {knocks >= 3 ? "Start over" : `Knock on the door (${knocks}/3)`}
                    </button>
                  </div>
                )}
                {activeDemo === "letter" && (
                  <div className="animate-fade-up">
                    <span className="text-[11px] font-bold tracking-[0.18em] text-[#9e4d68] uppercase">A sealed note from {sender}</span>
                    {!sealOpen ? (
                      <>
                        <button type="button" onClick={() => setSealOpen(true)} className="wax-seal mx-auto my-4 flex h-24 w-24 items-center justify-center rounded-full text-3xl text-white transition-transform hover:scale-110" aria-label="Break wax seal">💗</button>
                        <p className="text-xs font-semibold text-[#7f5765]">Tap the wax seal to break it open</p>
                      </>
                    ) : (
                      <div className="mt-4 max-w-sm rounded-2xl border border-[#ead9d4] bg-white p-4 text-left shadow-sm">
                        <p className="font-hand text-2xl text-[#a43b5b]">Dear {recipient},</p>
                        <p className="mt-1 text-xs leading-relaxed text-[#674d56]">You make ordinary days feel extraordinary. Every memory, every laugh, and every quiet moment with you is my favorite.</p>
                        <p className="mt-2 text-right font-hand text-xl text-[#a43b5b]">Forever yours, {sender} ♡</p>
                      </div>
                    )}
                  </div>
                )}
                {activeDemo === "puzzle" && (
                  <div className="animate-fade-up">
                    <p className="font-hand text-3xl text-[#a23a5b]">Piece by piece...</p>
                    <div className="mx-auto my-4 grid h-36 w-36 grid-cols-3 gap-1 overflow-hidden rounded-xl border-4 border-white shadow-lg">
                      {[2, 0, 7, 5, 4, 1, 6, 8, 3].map((tile, i) => (
                        <div key={i} className="relative overflow-hidden bg-[#e8bcc8] transition-transform hover:scale-105" style={{ backgroundImage: "url('/images/bestfriend-editorial.png')", backgroundSize: "300% 300%", backgroundPosition: `${(tile % 3) * 50}% ${Math.floor(tile / 3) * 50}%` }}>
                          <span className="absolute bottom-0.5 right-1 text-[9px] font-bold text-white drop-shadow">{i + 1}</span>
                        </div>
                      ))}
                    </div>
                    <p className="max-w-xs text-xs text-[#7b5e69]">In the full gift, tap two tiles to swap them. Solving it opens a hidden letter — with hint and skip always available.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-24 lg:px-8">
        <div className="text-center">
          <p className="text-xs font-bold tracking-[0.18em] text-[#b94667] uppercase">Effortless from start to surprise</p>
          <h2 className="font-display mt-3 text-4xl font-semibold tracking-[-0.04em] text-[#2d1a22] sm:text-5xl">Three steps to a <span className="italic font-normal text-[#c44b6c]">happy-tears moment.</span></h2>
        </div>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {[
            { number: "01", icon: WandSparkles, title: "Pick a world & make it theirs", text: "Choose an occasion, add their name, drop in your favorite photos, write a letter, and record your voice — nothing locked behind a paywall.", image: "/images/bestfriend-editorial.png", tag: "All premium tools unlocked" },
            { number: "02", icon: Eye, title: "Live-preview every interaction", text: "Walk through the whole gift in real time before sharing. Change themes, edit captions, tune the mood, and perfect every word.", image: "/images/birthday-editorial.png", tag: "Free interactive preview" },
            { number: "03", icon: Send, title: "Share one magical link", text: "Copy a private link, scan the keepsake QR, or send it straight to WhatsApp. Watch views, reactions, and their reply appear on your dashboard.", image: "/images/romance-editorial.png", tag: "Free private sharing" },
          ].map(({ number, icon: Icon, title, text, image, tag }) => (
            <div key={number} className="overflow-hidden rounded-[26px] border border-[#eadad6] bg-[#fffdf9] shadow-[0_12px_30px_-20px_rgba(74,26,43,0.26)]">
              <div className="relative h-52 overflow-hidden bg-[#f2e3df]">
                <img src={image} alt={title} className="h-full w-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#2b111b]/55 to-transparent" />
                <span className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-[11px] font-bold text-[#74223d]">{tag}</span>
                <span className="font-display absolute bottom-3 right-4 text-5xl font-semibold text-white/85">{number}</span>
              </div>
              <div className="p-6">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#f9e4e9] text-[#ab3e5e]"><Icon className="h-5 w-5" /></div>
                <h3 className="font-display mt-4 text-2xl font-semibold text-[#341c25]">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#7a626b]">{text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Powerful features bento */}
      <section className="bg-[#2e1822] py-20 text-[#fff8f4] sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <p className="text-xs font-bold tracking-[0.18em] text-[#ef9bb1] uppercase">Full premium edition · $0 forever</p>
              <h2 className="font-display mt-3 text-4xl font-semibold tracking-[-0.04em] sm:text-5xl">Every premium feature, <span className="italic font-normal text-[#f2a3b7]">already yours.</span></h2>
            </div>
            <Link href="/create" className="inline-flex w-fit items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-semibold text-[#4a1c2c] transition-transform hover:-translate-y-0.5">Open premium studio free <ArrowRight className="h-4 w-4" /></Link>
          </div>
          <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {[
              { icon: Music2, title: "Real voice notes", desc: "Record a message straight from your heart — they'll hear it inside your sealed letter." },
              { icon: Clock3, title: "Midnight unlock", desc: "Schedule the exact date and time your surprise opens for the biggest reaction." },
              { icon: LockKeyhole, title: "Private access code", desc: "Keep it just between the two of you with an optional secret code and private link." },
              { icon: MessageCircleHeart, title: "Notes back to you", desc: "Floating hearts and a private guestbook let them respond right inside the gift." },
              { icon: QrCode, title: "QR keepsake card", desc: "A beautiful digital card they can reopen anytime, or print for a physical gift." },
              { icon: Star, title: "Live days counter", desc: "Let every second you've been together tick forward in real time." },
              { icon: Camera, title: "Caption-worthy photos", desc: "Upload up to 8 photos, style them like polaroids, and turn one into a puzzle." },
              { icon: Gift, title: "10 occasion worlds", desc: "Birthdays, friendship museums, proposals, apologies, family, gratitude & more." },
            ].map(({ icon: Icon, title, desc }) => (
              <div key={title} className="rounded-2xl border border-white/10 bg-white/[0.06] p-5 transition-colors hover:bg-white/[0.1]">
                <Icon className="h-5 w-5 text-[#f2a3b7]" />
                <h3 className="mt-4 text-base font-semibold text-white">{title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#d4bfc7]">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Sample notes */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-24 lg:px-8">
        <div className="text-center">
          <p className="text-xs font-bold tracking-[0.18em] text-[#b94667] uppercase">The reactions we build for</p>
          <h2 className="font-display mt-3 text-4xl font-semibold tracking-[-0.04em] sm:text-5xl">Made for the <span className="italic font-normal text-[#c44b6c]">“wait, you made this?!”</span> look.</h2>
        </div>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {[
            { quote: "“I opened it on my birthday morning and the cake AND the letter completely caught me off guard. I replayed the voice note five times.”", tag: "Birthday surprise", color: "#f6dfe5", emoji: "🎂" },
            { quote: "“Knocking three times to enter our own little friendship museum felt so personal. The sticky notes and photo wall had me smiling nonstop.”", tag: "Best friend keepsake", color: "#e0eaf8", emoji: "🤍" },
            { quote: "“I scheduled it to unlock at midnight on our anniversary. Seeing our timeline and the days-together counter live was pure magic.”", tag: "Anniversary keepsake", color: "#f5e8d3", emoji: "🥂" },
          ].map(({ quote, tag, color, emoji }) => (
            <div key={tag} className="flex flex-col justify-between rounded-[24px] border border-[#eadbd8] p-6 shadow-sm" style={{ background: color }}>
              <div className="text-3xl">{emoji}</div>
              <p className="font-display mt-5 text-lg leading-relaxed text-[#3d1c29]">{quote}</p>
              <div className="mt-5 flex items-center justify-between border-t border-[#3d1c29]/10 pt-4 text-xs font-semibold text-[#7c4c5e]">
                <span>{tag}</span><span>✦ Dearly story</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="border-t border-[#eadad6] bg-[#fffdf9] py-20 sm:py-24">
        <div className="mx-auto grid max-w-5xl gap-10 px-4 sm:px-6 md:grid-cols-[0.8fr_1.2fr]">
          <div>
            <p className="text-xs font-bold tracking-[0.18em] text-[#b94667] uppercase">Good to know</p>
            <h2 className="font-display mt-3 text-4xl font-semibold tracking-[-0.04em] text-[#2d1a22]">Questions? <span className="italic font-normal text-[#c44b6c]">We&apos;ve got you.</span></h2>
            <p className="mt-3 text-sm text-[#7d646d]">Everything you need to create and share a thoughtful surprise with confidence.</p>
            <Link href="/create" className="mt-6 inline-flex items-center gap-1.5 text-sm font-bold text-[#922f50] hover:underline">Start building now <ArrowRight className="h-4 w-4" /></Link>
          </div>
          <div className="space-y-3">
            {FAQS.map((item, i) => (
              <div key={item.q} className="overflow-hidden rounded-2xl border border-[#ecdeda] bg-[#fbf6f3]">
                <button type="button" onClick={() => setOpenFaq(openFaq === i ? null : i)} className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-[#3d202b] hover:bg-[#f8efec]">
                  {item.q}<ChevronDown className={`h-4 w-4 shrink-0 text-[#a34060] transition-transform ${openFaq === i ? "rotate-180" : ""}`} />
                </button>
                {openFaq === i && <p className="px-5 pb-4 text-sm leading-relaxed text-[#775f68]">{item.a}</p>}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="relative overflow-hidden px-4 py-16 sm:px-6 sm:py-20">
        <div className="relative mx-auto max-w-5xl overflow-hidden rounded-[36px] bg-gradient-to-br from-[#7b2542] via-[#a13d5d] to-[#69203a] px-6 py-14 text-center text-white shadow-[0_30px_70px_-22px_rgba(92,23,46,0.55)] sm:px-12 sm:py-16">
          <div className="pointer-events-none absolute -left-20 -top-20 h-56 w-56 rounded-full bg-white/10 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -right-16 h-72 w-72 rounded-full bg-[#f6b5c4]/25 blur-3xl" />
          <div className="relative">
            <p className="font-hand text-3xl text-[#ffd7e0]">someone out there would love this</p>
            <h2 className="font-display mx-auto mt-2 max-w-2xl text-4xl font-semibold tracking-[-0.04em] sm:text-5xl">Make a little magic <span className="italic font-normal text-[#ffc2d0]">today.</span></h2>
            <p className="mx-auto mt-4 max-w-md text-sm text-[#f7dce3]">Every premium feature is unlocked for free. No payment, no checkout, no downloads — just your memories and a few heartfelt words.</p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link href="/create" className="inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 text-sm font-bold text-[#74223d] shadow-lg transition-transform hover:-translate-y-0.5"><WandSparkles className="h-4 w-4" /> Start free premium studio <ArrowRight className="h-4 w-4" /></Link>
              <Link href="/g/demo-birthday" className="inline-flex items-center gap-2 rounded-full border border-white/40 bg-white/10 px-6 py-3.5 text-sm font-semibold text-white transition-colors hover:bg-white/20"><Play className="h-4 w-4 fill-current" /> Try a live demo</Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#e8d9d5] bg-[#fffdf9] px-4 py-10 sm:px-6">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 sm:flex-row">
          <div className="flex flex-col items-center gap-2 sm:items-start">
            <BrandMark />
            <p className="text-xs text-[#8b747c]">Little worlds, made for the people you love. ♡</p>
          </div>
          <div className="flex flex-wrap justify-center gap-5 text-xs font-semibold text-[#745b64]">
            <Link href="/create" className="hover:text-[#74223d]">Create a gift</Link>
            <Link href="/my-gifts" className="hover:text-[#74223d]">My gifts</Link>
            <a href="#occasions" className="hover:text-[#74223d]">Occasions</a>
            <Link href="/g/demo-best-friend" className="hover:text-[#74223d]">Live demo</Link>
          </div>
          <p className="text-[11px] text-[#a28b93]">© {new Date().getFullYear()} Dearly Studio</p>
        </div>
      </footer>
    </div>
  );
}
