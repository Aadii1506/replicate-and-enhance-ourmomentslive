"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type ChangeEvent, type DragEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft, ArrowRight, ArrowUpRight, Camera, Check, CheckCircle2, ChevronLeft, ChevronRight,
  Clock3, Copy, Download, Eye, Gift, Heart, ImagePlus, Link2, LockKeyhole, MessageSquareHeart,
  Music2, Plus, QrCode, Save, Send, ShieldCheck, Sparkles, Trash2, UploadCloud, WandSparkles, X,
} from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { BrandMark } from "@/components/BrandMark";
import { PhonePreview, type StudioDraft } from "@/components/PhonePreview";
import { VoiceRecorder } from "@/components/VoiceRecorder";
import { ConfettiBurst } from "@/components/ConfettiBurst";
import { GiftExperience } from "@/components/GiftExperience";
import { downloadKeepsakeCard } from "@/lib/keepsake";
import {
  buildDefaultContent, generateSlug, OCCASIONS, THEMES, uid,
  type GiftContent, type GiftRecord, type OccasionId, type ThemeId,
} from "@/lib/gifts";

const STEPS = [
  { id: 0, label: "Occasion", short: "Basics", icon: Gift },
  { id: 1, label: "Photos", short: "Photos", icon: Camera },
  { id: 2, label: "Memories", short: "Memories", icon: Sparkles },
  { id: 3, label: "Letter & voice", short: "Letter", icon: Heart },
  { id: 4, label: "Rituals", short: "Extras", icon: LockKeyhole },
  { id: 5, label: "Publish", short: "Share", icon: Send },
] as const;

const SEAL_OPTIONS = ["💗", "🎂", "💙", "💍", "🥂", "🕊️", "🧩", "✨", "🌸", "🏡"];
const SAMPLE_PHOTOS = [
  "/images/birthday-editorial.png",
  "/images/bestfriend-editorial.png",
  "/images/romance-editorial.png",
  "/images/anniversary-editorial.png",
  "/images/proposal-editorial.png",
  "/images/apology-editorial.png",
  "/images/puzzle-editorial.png",
  "/images/family-editorial.png",
];

function makeDraft(occasion: OccasionId = "birthday"): StudioDraft {
  const meta = OCCASIONS.find((o) => o.id === occasion) ?? OCCASIONS[0];
  return {
    id: null,
    slug: "",
    occasion,
    recipientName: meta.sampleRecipient,
    senderName: meta.sampleSender,
    headline: meta.sampleHeadline,
    theme: occasion === "best-friend" ? "sky" : occasion === "anniversary" ? "gold" : occasion === "apology" ? "lilac" : "rose",
    accessCode: "",
    unlockAt: "",
    isPublished: false,
    content: buildDefaultContent(occasion, meta.sampleRecipient, meta.sampleSender),
  };
}

async function compressImage(file: File): Promise<string> {
  if (!file.type.startsWith("image/")) throw new Error("Please choose JPG, PNG, WebP, or GIF images.");
  if (file.size > 15_000_000) throw new Error("Each image must be under 15 MB.");
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read that image."));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Could not process that image."));
      img.onload = () => {
        const maxSide = 1050;
        const ratio = Math.min(1, maxSide / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(img.width * ratio));
        canvas.height = Math.max(1, Math.round(img.height * ratio));
        const ctx = canvas.getContext("2d");
        if (!ctx) return reject(new Error("Image processing isn't available here."));
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        let data = canvas.toDataURL("image/jpeg", 0.8);
        if (data.length > 420_000) {
          canvas.width = Math.round(canvas.width * 0.75);
          canvas.height = Math.round(canvas.height * 0.75);
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          data = canvas.toDataURL("image/jpeg", 0.68);
        }
        resolve(data);
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function GiftStudio() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [draft, setDraft] = useState<StudioDraft>(() => makeDraft((searchParams.get("occasion") as OccasionId) || "birthday"));
  const draftRef = useRef(draft);
  draftRef.current = draft;
  const [step, setStep] = useState(0);
  const [ownerToken, setOwnerToken] = useState("");
  const ownerTokenRef = useRef("");
  const [loadingExisting, setLoadingExisting] = useState(false);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [dirtyCount, setDirtyCount] = useState(0);
  const [toast, setToast] = useState("");
  const [error, setError] = useState("");
  const [dragging, setDragging] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [confetti, setConfetti] = useState(false);
  const [copied, setCopied] = useState(false);
  const [newReason, setNewReason] = useState("");
  const [newPromise, setNewPromise] = useState("");

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    let token = localStorage.getItem("dearly_owner_token");
    if (!token) {
      token = typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `owner-${Date.now()}-${Math.random().toString(36).slice(2)}`;
      localStorage.setItem("dearly_owner_token", token);
    }
    setOwnerToken(token);
    ownerTokenRef.current = token;

    const giftId = searchParams.get("gift");
    if (giftId) {
      setLoadingExisting(true);
      fetch(`/api/gifts/${giftId}`, { headers: { "x-owner-token": token } })
        .then((res) => res.json().then((data) => ({ ok: res.ok, data })))
        .then(({ ok, data }) => {
          if (!ok || !data.isOwner || !data.gift) {
            setError("This gift couldn't be opened for editing from this browser. You can start a fresh one below.");
            return;
          }
          const g = data.gift as GiftRecord;
          setDraft({
            id: g.id,
            slug: g.slug,
            occasion: g.occasion,
            recipientName: g.recipientName,
            senderName: g.senderName,
            headline: g.headline,
            theme: g.theme,
            accessCode: g.accessCode || "",
            unlockAt: g.unlockAt ? new Date(g.unlockAt).toISOString().slice(0, 16) : "",
            isPublished: g.isPublished,
            content: g.content,
          });
          setSaveState("saved");
        })
        .catch(() => setError("Couldn't load that saved gift. You can keep editing here."))
        .finally(() => setLoadingExisting(false));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const markDirty = () => {
    setDirtyCount((n) => n + 1);
    setSaveState("idle");
  };

  const updateDraft = (patch: Partial<StudioDraft>) => {
    setDraft((prev) => ({ ...prev, ...patch }));
    markDirty();
  };

  const updateContent = (patch: Partial<GiftContent>) => {
    setDraft((prev) => ({ ...prev, content: { ...prev.content, ...patch } }));
    markDirty();
  };

  const handleOccasionChange = (occasion: OccasionId) => {
    const meta = OCCASIONS.find((o) => o.id === occasion)!;
    setDraft((prev) => ({
      ...prev,
      occasion,
      headline: meta.sampleHeadline,
      theme: occasion === "best-friend" ? "sky" : occasion === "anniversary" ? "gold" : occasion === "apology" ? "lilac" : prev.theme,
      content: buildDefaultContent(occasion, prev.recipientName || meta.sampleRecipient, prev.senderName || meta.sampleSender, {
        photos: prev.content.photos,
      }),
    }));
    markDirty();
    setToast(`Switched to ${meta.label} — your photos were kept!`);
  };

  const saveToServer = useCallback(async (publish = false): Promise<StudioDraft | null> => {
    const current = draftRef.current;
    const token = ownerTokenRef.current;
    if (!token) return null;
    setSaveState("saving");
    setError("");
    try {
      let saved = current;
      if (!current.id) {
        const res = await fetch("/api/gifts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ownerToken: token,
            occasion: current.occasion,
            recipientName: current.recipientName,
            senderName: current.senderName,
            headline: current.headline,
            theme: current.theme,
            accessCode: current.accessCode,
            unlockAt: current.unlockAt ? new Date(current.unlockAt).toISOString() : null,
            content: current.content,
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Could not create draft");
        if (data.ownerToken && data.ownerToken !== token) {
          ownerTokenRef.current = data.ownerToken;
          setOwnerToken(data.ownerToken);
          localStorage.setItem("dearly_owner_token", data.ownerToken);
        }
        saved = {
          ...current,
          id: data.gift.id,
          slug: data.gift.slug,
          isPublished: false,
        };
        setDraft(saved);
        draftRef.current = saved;
        window.history.replaceState(null, "", `/create?gift=${saved.id}`);
      }
      if (publish || current.id) {
        const slugValue = current.slug && current.slug !== saved.slug ? current.slug : saved.slug;
        const res = await fetch(`/api/gifts/${saved.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json", "x-owner-token": token },
          body: JSON.stringify({
            occasion: saved.occasion,
            recipientName: saved.recipientName,
            senderName: saved.senderName,
            headline: saved.headline,
            theme: saved.theme,
            slug: slugValue,
            accessCode: saved.accessCode,
            unlockAt: saved.unlockAt ? new Date(saved.unlockAt).toISOString() : null,
            content: saved.content,
            isPublished: publish ? true : saved.isPublished,
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Could not save draft");
        saved = { ...saved, slug: data.gift.slug, isPublished: data.gift.isPublished };
        setDraft(saved);
        draftRef.current = saved;
      }
      setSaveState("saved");
      setDirtyCount(0);
      return saved;
    } catch (err) {
      setSaveState("error");
      const message = err instanceof Error ? err.message : "Couldn't save your gift.";
      setError(message);
      return null;
    }
  }, []);

  useEffect(() => {
    if (!draft.id || dirtyCount === 0) return;
    const timer = setTimeout(() => {
      void saveToServer(false);
    }, 2200);
    return () => clearTimeout(timer);
  }, [dirtyCount, draft.id, saveToServer]);

  const handleFiles = async (files: FileList | File[]) => {
    const slots = Math.max(0, 8 - draft.content.photos.length);
    if (!slots) {
      setError("You can add up to 8 photos per gift.");
      return;
    }
    const list = Array.from(files).slice(0, slots);
    const added: GiftContent["photos"] = [];
    for (const file of list) {
      try {
        const url = await compressImage(file);
        added.push({ id: uid("photo"), url, caption: file.name.replace(/\.[^.]+$/, "").replace(/[-_]/g, " ") });
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not upload that image.");
      }
    }
    if (added.length) {
      updateContent({ photos: [...draft.content.photos, ...added], puzzlePhotoId: draft.content.puzzlePhotoId || added[0].id });
      setToast(`${added.length} photo${added.length > 1 ? "s" : ""} added!`);
    }
  };

  const onDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    if (e.dataTransfer.files?.length) void handleFiles(e.dataTransfer.files);
  };

  const addSamplePhoto = () => {
    if (draft.content.photos.length >= 8) return;
    const sample = SAMPLE_PHOTOS[draft.content.photos.length % SAMPLE_PHOTOS.length];
    const photo = { id: uid("photo"), url: sample, caption: "One of my favorite memories" };
    updateContent({ photos: [...draft.content.photos, photo], puzzlePhotoId: draft.content.puzzlePhotoId || photo.id });
  };

  const magicDraft = () => {
    const r = draft.recipientName || "you";
    const s = draft.senderName || "Someone who loves you";
    const occasionLabel = OCCASIONS.find((o) => o.id === draft.occasion)?.label || "gift";
    const extra = draft.occasion === "best-friend"
      ? `You are my favorite person to laugh with, vent to, and make unforgettable memories with. Life is infinitely brighter with you in it.`
      : draft.occasion === "apology"
        ? `I truly value our relationship and I'm committed to listening better, communicating more kindly, and earning back your trust through my actions.`
        : draft.occasion === "proposal"
          ? `I want to build a whole life with you — filled with late-night conversations, ordinary Tuesdays, big adventures, and a love that only grows deeper.`
          : `I hope this little ${occasionLabel.toLowerCase()} surprise reminds you how deeply appreciated, admired, and loved you are — today and on every ordinary day after.`;
    updateContent({
      letterBody: `Dear ${r},\n\nI made this little world because you deserve something as thoughtful and wonderful as you are. ${extra}\n\nThank you for being such a beautiful part of my story. I'll always be cheering for you.\n\nWith all my heart,\n${s}`,
      coverMessage: `A little world of memories, made with love for ${r}.`,
    });
    setToast("Personalized letter and cover message written! Edit any word you like.");
  };

  const handlePublish = async () => {
    setPublishing(true);
    const saved = await saveToServer(true);
    setPublishing(false);
    if (saved) {
      setStep(5);
      setConfetti(true);
      setToast("Your surprise is live! Copy the link or share it on WhatsApp.");
    }
  };

  const shareUrl = useMemo(() => {
    if (typeof window === "undefined") return "";
    return `${window.location.origin}/g/${draft.slug || "your-gift"}`;
  }, [draft.slug]);

  const copyShare = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setError("Could not copy automatically. Select the link and copy it manually.");
    }
  };

  const virtualGift: GiftRecord = {
    id: draft.id || "studio-preview",
    slug: draft.slug || "preview",
    occasion: draft.occasion,
    recipientName: draft.recipientName || "You",
    senderName: draft.senderName || "Me",
    headline: draft.headline || "A surprise just for you",
    theme: draft.theme,
    isPublished: draft.isPublished,
    accessCode: draft.accessCode || null,
    unlockAt: draft.unlockAt ? new Date(draft.unlockAt).toISOString() : null,
    views: 0,
    content: draft.content,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  if (loadingExisting) {
    return <div className="flex min-h-screen items-center justify-center bg-[#fbf6f1] text-[#74223d]"><div className="text-center"><div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-[#e9cdd3] border-t-[#74223d]" /><p className="font-display text-2xl">Opening your studio...</p></div></div>;
  }

  return (
    <div className="min-h-screen bg-[#fbf6f1] text-[#2d1a22]">
      <ConfettiBurst active={confetti} onDone={() => setConfetti(false)} />

      {/* Studio Header */}
      <header className="sticky top-0 z-40 border-b border-[#eadbd7] bg-[#fffdf9]/95 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-4">
            <BrandMark href="/" />
            <span className="hidden h-5 w-px bg-[#e4d3d0] sm:block" />
            <span className="hidden text-xs font-semibold text-[#946c78] sm:block">Gift Studio</span>
            <span className="hidden items-center gap-1 rounded-full bg-gradient-to-r from-[#f9e5e9] to-[#f7ebd4] px-2.5 py-1 text-[10px] font-bold text-[#8a2d4b] md:inline-flex"><Sparkles className="h-3 w-3" /> Premium Free</span>
            <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ${draft.isPublished ? "bg-[#e3f1e7] text-[#2f7649]" : "bg-[#f5e8e9] text-[#8c4d5d]"}`}>
              <span className={`h-1.5 w-1.5 rounded-full ${draft.isPublished ? "bg-[#38965a]" : "bg-[#c46b7f]"}`} />
              {draft.isPublished ? "Published" : "Draft"}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="mr-2 hidden text-[11px] font-medium text-[#947a82] md:inline">
              {saveState === "saving" ? "Saving..." : saveState === "saved" ? "All changes saved ✓" : saveState === "error" ? "Save failed" : draft.id ? "Unsaved changes" : "Auto-save after first save"}
            </span>
            <button type="button" onClick={() => setPreviewOpen(true)} className="inline-flex items-center gap-1.5 rounded-full border border-[#e1c8cc] bg-white px-3.5 py-2 text-xs font-semibold text-[#5c2b3b] transition-colors hover:bg-[#fbedf0]">
              <Eye className="h-3.5 w-3.5" /> <span className="hidden sm:inline">Full preview</span><span className="sm:hidden">Preview</span>
            </button>
            <button type="button" onClick={() => void saveToServer(false)} className="inline-flex items-center gap-1.5 rounded-full border border-[#e1c8cc] bg-white px-3.5 py-2 text-xs font-semibold text-[#5c2b3b] transition-colors hover:bg-[#fbedf0]">
              <Save className="h-3.5 w-3.5" /> Save
            </button>
            <button type="button" onClick={handlePublish} disabled={publishing} className="inline-flex items-center gap-1.5 rounded-full bg-[#74223d] px-4 py-2 text-xs font-semibold text-white shadow-sm transition-all hover:bg-[#8e2c4c] disabled:opacity-60">
              <Send className="h-3.5 w-3.5" /> {publishing ? "Publishing..." : draft.isPublished ? "Update live gift" : "Publish gift"}
            </button>
          </div>
        </div>
      </header>

      {/* Stepper */}
      <div className="border-b border-[#eadbd7] bg-[#fffdf9]/80">
        <div className="mx-auto flex max-w-[1600px] gap-1 overflow-x-auto px-4 py-2.5 sm:px-6">
          {STEPS.map((item) => {
            const Icon = item.icon;
            const active = step === item.id;
            return (
              <button key={item.id} type="button" onClick={() => setStep(item.id)} className={`flex shrink-0 items-center gap-2 rounded-full px-3.5 py-2 text-xs font-semibold transition-all ${active ? "bg-[#74223d] text-white shadow-sm" : "text-[#7f646d] hover:bg-[#f4e8e6] hover:text-[#4f2030]"}`}>
                <Icon className="h-3.5 w-3.5" />
                <span>{item.label}</span>
                {item.id < step && <Check className="h-3 w-3 opacity-80" />}
              </button>
            );
          })}
        </div>
      </div>

      {error && <div className="mx-auto mt-4 max-w-[1560px] px-4"><div className="flex items-center justify-between rounded-2xl border border-[#f1cad0] bg-[#fff0f2] px-4 py-3 text-xs font-medium text-[#9b3047]"><span>{error}</span><button type="button" onClick={() => setError("")} aria-label="Dismiss error"><X className="h-4 w-4" /></button></div></div>}

      {/* Main Studio Grid */}
      <div className="mx-auto grid max-w-[1600px] gap-8 px-4 py-7 sm:px-6 lg:grid-cols-[minmax(0,1.28fr)_minmax(360px,0.72fr)]">
        <div className="min-w-0 pb-20">
          {/* STEP 1: OCCASION & BASICS */}
          {step === 0 && (
            <div className="animate-fade-up space-y-6">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="text-[11px] font-bold tracking-[0.16em] text-[#b54566] uppercase">Step 01 · Premium edition unlocked free</p>
                  <h1 className="font-display mt-1 text-3xl font-semibold sm:text-4xl">Who is this little world for?</h1>
                  <p className="mt-1.5 text-sm text-[#7d646d]">Choose an occasion, personalize their details, and set the mood — every feature is ready immediately.</p>
                </div>
                <button type="button" onClick={magicDraft} className="inline-flex items-center gap-1.5 rounded-full border border-[#e3bfc8] bg-[#fff0f3] px-4 py-2 text-xs font-semibold text-[#8c2c4d] hover:bg-[#fbe2e8]"><WandSparkles className="h-3.5 w-3.5" /> Magic write my letter</button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#eed0d6] bg-gradient-to-r from-[#fff2f4] via-[#fff8ef] to-[#f9f1fb] px-4 py-3.5">
                <div className="flex items-center gap-2.5 text-xs font-semibold text-[#5b2437]"><span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#74223d] text-white"><Sparkles className="h-3.5 w-3.5" /></span> Full premium unlocked free — voice notes, photo puzzles, private codes, scheduled unlock & QR keepsakes are ready to use.</div>
                <span className="rounded-full bg-white/85 px-3 py-1 text-[10px] font-bold text-[#3c8a58]">$0 · No payment step</span>
              </div>

              <div className="rounded-[24px] border border-[#eadad6] bg-[#fffdf9] p-5 shadow-sm sm:p-6">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="text-sm font-bold text-[#3a1e28]">Choose an experience</h2>
                  <span className="text-xs text-[#947982]">10 interactive templates</span>
                </div>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
                  {OCCASIONS.map((o) => {
                    const active = draft.occasion === o.id;
                    return (
                      <button key={o.id} type="button" onClick={() => handleOccasionChange(o.id)} className={`group overflow-hidden rounded-2xl border text-left transition-all ${active ? "border-[#a23556] bg-[#fff5f7] ring-2 ring-[#c44b6c]/35" : "border-[#eadcd9] bg-white hover:border-[#d5a4b1]"}`}>
                        <div className="relative h-20 overflow-hidden bg-[#f1e2de]">
                          <img src={o.image} alt={o.label} className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105" />
                          {active && <span className="absolute right-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-[#74223d] text-white"><Check className="h-3 w-3" /></span>}
                        </div>
                        <div className="p-2.5"><p className="truncate text-xs font-bold text-[#3a1e28]">{o.label}</p><p className="mt-0.5 truncate text-[10px] text-[#8f747d]">{o.eyebrow}</p></div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-[24px] border border-[#eadad6] bg-[#fffdf9] p-5 shadow-sm sm:p-6">
                <h2 className="text-sm font-bold text-[#3a1e28]">Make it unmistakably theirs</h2>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <label className="block text-xs font-semibold text-[#644a54]">Their name <span className="text-[#c44b6c]">*</span>
                    <input value={draft.recipientName} maxLength={80} onChange={(e) => updateDraft({ recipientName: e.target.value })} placeholder="e.g. Ananya" className="mt-1.5 w-full rounded-xl border border-[#e4d1ce] bg-[#fdfaf8] px-3.5 py-3 text-sm font-medium text-[#351c26] outline-none transition-colors focus:border-[#b54566] focus:bg-white" />
                  </label>
                  <label className="block text-xs font-semibold text-[#644a54]">Your name
                    <input value={draft.senderName} maxLength={80} onChange={(e) => updateDraft({ senderName: e.target.value })} placeholder="e.g. Rahul" className="mt-1.5 w-full rounded-xl border border-[#e4d1ce] bg-[#fdfaf8] px-3.5 py-3 text-sm font-medium text-[#351c26] outline-none transition-colors focus:border-[#b54566] focus:bg-white" />
                  </label>
                  <label className="block text-xs font-semibold text-[#644a54] sm:col-span-2">Cover headline
                    <input value={draft.headline} maxLength={140} onChange={(e) => updateDraft({ headline: e.target.value })} placeholder="Happy birthday, my favorite person!" className="mt-1.5 w-full rounded-xl border border-[#e4d1ce] bg-[#fdfaf8] px-3.5 py-3 text-sm font-medium text-[#351c26] outline-none focus:border-[#b54566] focus:bg-white" />
                  </label>
                  <label className="block text-xs font-semibold text-[#644a54] sm:col-span-2">A little teaser on the wrapped gift
                    <input value={draft.content.coverMessage} maxLength={180} onChange={(e) => updateContent({ coverMessage: e.target.value })} placeholder="Shh... there's a little something inside." className="mt-1.5 w-full rounded-xl border border-[#e4d1ce] bg-[#fdfaf8] px-3.5 py-3 text-sm text-[#351c26] outline-none focus:border-[#b54566] focus:bg-white" />
                  </label>
                  <label className="block text-xs font-semibold text-[#644a54] sm:col-span-2">Special date <span className="font-normal text-[#9a8189]">(powers live days/years counter & optional birthday countdown)</span>
                    <input type="date" value={draft.content.specialDate || ""} onChange={(e) => updateContent({ specialDate: e.target.value })} className="mt-1.5 w-full rounded-xl border border-[#e4d1ce] bg-[#fdfaf8] px-3.5 py-3 text-sm text-[#351c26] outline-none focus:border-[#b54566] focus:bg-white sm:w-64" />
                  </label>
                </div>
              </div>

              <div className="rounded-[24px] border border-[#eadad6] bg-[#fffdf9] p-5 shadow-sm sm:p-6">
                <h2 className="text-sm font-bold text-[#3a1e28]">Choose a color mood</h2>
                <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {(Object.keys(THEMES) as ThemeId[]).map((key) => {
                    const theme = THEMES[key];
                    const active = draft.theme === key;
                    return (
                      <button key={key} type="button" onClick={() => updateDraft({ theme: key })} className={`flex items-center gap-3 rounded-2xl border p-3 text-left transition-all ${active ? "border-[#74223d] ring-2 ring-[#74223d]/25" : "border-[#eadad6] hover:border-[#cca3ad]"}`} style={{ background: theme.bg, color: theme.ink }}>
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border shadow-sm" style={{ background: theme.accent, borderColor: theme.border, color: "#fff" }}>{active ? <Check className="h-4 w-4" /> : "✦"}</span>
                        <div className="min-w-0"><p className="truncate text-xs font-bold">{theme.label}</p><p className="text-[10px] opacity-70">{theme.isDark ? "Dreamy & dramatic" : "Soft & tactile"}</p></div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: PHOTOS */}
          {step === 1 && (
            <div className="animate-fade-up space-y-6">
              <div>
                <p className="text-[11px] font-bold tracking-[0.16em] text-[#b54566] uppercase">Step 02 · The photos</p>
                <h1 className="font-display mt-1 text-3xl font-semibold sm:text-4xl">Frame your favorite moments.</h1>
                <p className="mt-1.5 text-sm text-[#7d646d]">Add up to 8 photos. We gently compress them for fast mobile loading. Make one a puzzle in the next step or right here.</p>
              </div>

              <div onDragOver={(e) => { e.preventDefault(); setDragging(true); }} onDragLeave={() => setDragging(false)} onDrop={onDrop} className={`flex flex-col items-center justify-center rounded-[24px] border-2 border-dashed p-7 text-center transition-all ${dragging ? "border-[#b94366] bg-[#f9e4e9]" : "border-[#d9b7bf] bg-[#fffdf9]"}`}>
                <span className="flex h-13 w-13 items-center justify-center rounded-2xl bg-[#f8e4e9] text-[#9f3556]"><UploadCloud className="h-6 w-6" /></span>
                <p className="mt-3 text-sm font-semibold text-[#3d1f2a]">Drop your photos here, or choose from your device</p>
                <p className="mt-1 text-xs text-[#8c737b]">JPG, PNG, WebP · up to 8 photos · automatically optimized</p>
                <div className="mt-4 flex flex-wrap justify-center gap-2">
                  <label className="cursor-pointer rounded-full bg-[#74223d] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#8e2c4c]">
                    Choose photos <input type="file" accept="image/*" multiple className="hidden" onChange={(e: ChangeEvent<HTMLInputElement>) => { if (e.target.files) void handleFiles(e.target.files); e.target.value = ""; }} />
                  </label>
                  <button type="button" onClick={addSamplePhoto} disabled={draft.content.photos.length >= 8} className="rounded-full border border-[#e0c5ca] bg-white px-4 py-2.5 text-xs font-semibold text-[#6c3547] hover:bg-[#fbedf0] disabled:opacity-50">+ Add sample photo</button>
                </div>
              </div>

              {draft.content.photos.length > 0 ? (
                <div className="grid gap-4 sm:grid-cols-2">
                  {draft.content.photos.map((photo, idx) => (
                    <div key={photo.id} className="overflow-hidden rounded-[20px] border border-[#eadad6] bg-[#fffdf9] p-3 shadow-sm">
                      <div className="relative overflow-hidden rounded-xl bg-[#efe1dd]">
                        <img src={photo.url} alt={photo.caption || `Photo ${idx + 1}`} className="h-48 w-full object-cover" />
                        <span className="absolute left-2 top-2 rounded-full bg-white/90 px-2.5 py-1 text-[10px] font-bold text-[#61263a]">Photo {idx + 1}</span>
                        <button type="button" onClick={() => updateContent({ photos: draft.content.photos.filter((p) => p.id !== photo.id), puzzlePhotoId: draft.content.puzzlePhotoId === photo.id ? undefined : draft.content.puzzlePhotoId })} className="absolute right-2 top-2 rounded-full bg-[#3f1d29]/80 p-1.5 text-white hover:bg-[#9b2845]" aria-label="Remove photo"><Trash2 className="h-3.5 w-3.5" /></button>
                      </div>
                      <input value={photo.caption} maxLength={120} onChange={(e) => updateContent({ photos: draft.content.photos.map((p) => p.id === photo.id ? { ...p, caption: e.target.value } : p) })} placeholder="Write a sweet caption for this photo..." className="mt-2.5 w-full rounded-lg border border-[#eadad6] bg-[#fcf8f5] px-3 py-2 text-xs text-[#4d2b36] outline-none focus:border-[#b54566]" />
                      <div className="mt-2 flex items-center justify-between">
                        <button type="button" onClick={() => updateContent({ puzzlePhotoId: draft.content.puzzlePhotoId === photo.id ? undefined : photo.id })} className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${draft.content.puzzlePhotoId === photo.id ? "bg-[#74223d] text-white" : "bg-[#f3e6e7] text-[#7d394e]"}`}>
                          {draft.content.puzzlePhotoId === photo.id ? "✓ Puzzle photo" : "Make puzzle photo 🧩"}
                        </button>
                        <div className="flex gap-1">
                          <button type="button" disabled={idx === 0} onClick={() => { const next = [...draft.content.photos]; [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]]; updateContent({ photos: next }); }} className="rounded-full border border-[#e4d1ce] p-1.5 text-[#795660] disabled:opacity-35" aria-label="Move photo earlier"><ChevronLeft className="h-3.5 w-3.5" /></button>
                          <button type="button" disabled={idx === draft.content.photos.length - 1} onClick={() => { const next = [...draft.content.photos]; [next[idx + 1], next[idx]] = [next[idx], next[idx + 1]]; updateContent({ photos: next }); }} className="rounded-full border border-[#e4d1ce] p-1.5 text-[#795660] disabled:opacity-35" aria-label="Move photo later"><ChevronRight className="h-3.5 w-3.5" /></button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="rounded-2xl border border-[#eadbd7] bg-[#fffdf9] px-5 py-6 text-center text-xs text-[#8b727a]">No photos added yet. Upload your own, or try a sample photo so you can see how the gallery looks.</div>
              )}
            </div>
          )}

          {/* STEP 3: MEMORIES & REASONS */}
          {step === 2 && (
            <div className="animate-fade-up space-y-6">
              <div>
                <p className="text-[11px] font-bold tracking-[0.16em] text-[#b54566] uppercase">Step 03 · The story</p>
                <h1 className="font-display mt-1 text-3xl font-semibold sm:text-4xl">The moments and little reasons.</h1>
                <p className="mt-1.5 text-sm text-[#7d646d]">Build a timeline of chapters they&apos;ll walk through, plus heartfelt notes they can tap open one by one.</p>
              </div>

              <div className="rounded-[24px] border border-[#eadad6] bg-[#fffdf9] p-5 shadow-sm sm:p-6">
                <div className="mb-4 flex items-center justify-between">
                  <div><h2 className="text-sm font-bold text-[#3d1f2a]">Memory timeline</h2><p className="text-xs text-[#937881]">Shown as interactive chapters in their gift</p></div>
                  <button type="button" onClick={() => updateContent({ memories: [...draft.content.memories, { id: uid("mem"), title: "New favorite chapter", date: "A day to remember", story: "" }] })} className="inline-flex items-center gap-1 rounded-full bg-[#74223d] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#8e2c4c]"><Plus className="h-3.5 w-3.5" /> Add memory</button>
                </div>
                <div className="space-y-4">
                  {draft.content.memories.map((memory, idx) => (
                    <div key={memory.id} className="relative rounded-2xl border border-[#ead9d6] bg-[#fdf8f6] p-4 pl-5">
                      <span className="absolute left-1.5 top-5 h-2.5 w-2.5 rounded-full bg-[#b74767]" />
                      <div className="mb-3 flex items-center justify-between gap-2">
                        <span className="text-[11px] font-bold tracking-wider text-[#a74764] uppercase">Chapter {String(idx + 1).padStart(2, "0")}</span>
                        <button type="button" onClick={() => updateContent({ memories: draft.content.memories.filter((m) => m.id !== memory.id) })} className="text-[#9c5d6d] hover:text-[#a92240]" aria-label="Delete memory"><Trash2 className="h-4 w-4" /></button>
                      </div>
                      <div className="grid gap-3 sm:grid-cols-2">
                        <input value={memory.title} maxLength={80} onChange={(e) => updateContent({ memories: draft.content.memories.map((m) => m.id === memory.id ? { ...m, title: e.target.value } : m) })} placeholder="Memory title" className="rounded-xl border border-[#e6d4d0] bg-white px-3 py-2 text-xs font-semibold text-[#41212c] outline-none focus:border-[#b54566]" />
                        <input value={memory.date} maxLength={60} onChange={(e) => updateContent({ memories: draft.content.memories.map((m) => m.id === memory.id ? { ...m, date: e.target.value } : m) })} placeholder="When was it? (e.g. Summer 2024)" className="rounded-xl border border-[#e6d4d0] bg-white px-3 py-2 text-xs text-[#41212c] outline-none focus:border-[#b54566]" />
                      </div>
                      <textarea value={memory.story} maxLength={650} rows={3} onChange={(e) => updateContent({ memories: draft.content.memories.map((m) => m.id === memory.id ? { ...m, story: e.target.value } : m) })} placeholder="Tell the story of this moment..." className="mt-3 w-full resize-y rounded-xl border border-[#e6d4d0] bg-white px-3 py-2 text-xs leading-relaxed text-[#41212c] outline-none focus:border-[#b54566]" />
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-[24px] border border-[#eadad6] bg-[#fffdf9] p-5 shadow-sm sm:p-6">
                <div className="mb-3 flex items-center justify-between">
                  <div><h2 className="text-sm font-bold text-[#3d1f2a]">Reasons I adore you</h2><p className="text-xs text-[#937881]">These become tappable notes or floating birthday balloons</p></div>
                  <span className="text-xs font-semibold text-[#a24360]">{draft.content.reasons.length} added</span>
                </div>
                <div className="space-y-2">
                  {draft.content.reasons.map((reason, idx) => (
                    <div key={idx} className="flex items-center gap-2 rounded-xl border border-[#e9d8d4] bg-[#fcf6f4] px-3 py-2">
                      <span className="text-sm">✦</span>
                      <input value={reason} maxLength={180} onChange={(e) => updateContent({ reasons: draft.content.reasons.map((r, i) => i === idx ? e.target.value : r) })} className="flex-1 bg-transparent text-xs text-[#492733] outline-none" />
                      <button type="button" onClick={() => updateContent({ reasons: draft.content.reasons.filter((_, i) => i !== idx) })} className="text-[#a06b78] hover:text-[#b92849]" aria-label="Remove reason"><X className="h-3.5 w-3.5" /></button>
                    </div>
                  ))}
                </div>
                <div className="mt-3 flex gap-2">
                  <input value={newReason} maxLength={180} onChange={(e) => setNewReason(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && newReason.trim()) { e.preventDefault(); updateContent({ reasons: [...draft.content.reasons, newReason.trim()] }); setNewReason(""); } }} placeholder="Add a little reason..." className="flex-1 rounded-xl border border-[#e4d1ce] bg-white px-3.5 py-2.5 text-xs text-[#4d2b36] outline-none focus:border-[#b54566]" />
                  <button type="button" onClick={() => { if (newReason.trim()) { updateContent({ reasons: [...draft.content.reasons, newReason.trim()] }); setNewReason(""); } }} className="rounded-xl bg-[#74223d] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#8e2c4c]">Add</button>
                </div>
              </div>
            </div>
          )}

          {/* STEP 4: LETTER & VOICE */}
          {step === 3 && (
            <div className="animate-fade-up space-y-6">
              <div>
                <p className="text-[11px] font-bold tracking-[0.16em] text-[#b54566] uppercase">Step 04 · Straight from your heart</p>
                <h1 className="font-display mt-1 text-3xl font-semibold sm:text-4xl">The letter they&apos;ll keep forever.</h1>
                <p className="mt-1.5 text-sm text-[#7d646d]">Arrives sealed with a wax stamp. Add your voice and a song link to make it even more personal.</p>
              </div>

              <div className="rounded-[24px] border border-[#eadad6] bg-[#fffdf9] p-5 shadow-sm sm:p-6">
                <div className="flex items-center justify-between gap-3">
                  <label className="text-xs font-bold text-[#3d1f2a]">Letter title</label>
                  <button type="button" onClick={magicDraft} className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#9c3555] hover:underline"><WandSparkles className="h-3.5 w-3.5" /> Need words? Spark an idea</button>
                </div>
                <input value={draft.content.letterTitle} maxLength={130} onChange={(e) => updateContent({ letterTitle: e.target.value })} placeholder="To my favorite person..." className="mt-2 w-full rounded-xl border border-[#e4d1ce] bg-[#fdfaf8] px-3.5 py-2.5 text-sm font-semibold text-[#3d1e29] outline-none focus:border-[#b54566]" />
                <textarea value={draft.content.letterBody} maxLength={3500} rows={12} onChange={(e) => updateContent({ letterBody: e.target.value })} placeholder="Write from the heart..." className="mt-3 w-full resize-y rounded-2xl border border-[#e4d1ce] bg-[#fffdfa] p-4 text-sm leading-relaxed text-[#472632] outline-none focus:border-[#b54566]" />
                <p className="mt-1.5 text-right text-[11px] text-[#9a8189]">{draft.content.letterBody.length} / 3500 characters</p>

                <div className="mt-5 border-t border-[#efe2df] pt-4">
                  <p className="text-xs font-bold text-[#3d1f2a]">Choose your wax-seal sticker</p>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {SEAL_OPTIONS.map((emoji) => <button key={emoji} type="button" onClick={() => updateContent({ sealEmoji: emoji })} className={`flex h-10 w-10 items-center justify-center rounded-full border text-lg transition-transform hover:scale-110 ${draft.content.sealEmoji === emoji ? "border-[#74223d] bg-[#f8e1e7] ring-2 ring-[#c44b6c]/35" : "border-[#e7d6d3] bg-white"}`}>{emoji}</button>)}
                  </div>
                </div>
              </div>

              <VoiceRecorder value={draft.content.voiceNoteUrl} onChange={(url) => updateContent({ voiceNoteUrl: url })} />

              <div className="rounded-[24px] border border-[#eadad6] bg-[#fffdf9] p-5 shadow-sm sm:p-6">
                <div className="flex items-center gap-2 text-sm font-bold text-[#3d1f2a]"><Music2 className="h-4 w-4 text-[#a93d5e]" /> Add a song <span className="font-normal text-[#9a8189]">(optional)</span></div>
                <input value={draft.content.songUrl || ""} maxLength={300} onChange={(e) => updateContent({ songUrl: e.target.value })} placeholder="Paste a Spotify, YouTube, or Apple Music link..." className="mt-3 w-full rounded-xl border border-[#e4d1ce] bg-[#fdfaf8] px-3.5 py-3 text-xs text-[#4d2b36] outline-none focus:border-[#b54566]" />
                <p className="mt-1.5 text-[11px] text-[#947a82]">A play-song button will appear inside their gift.</p>
              </div>
            </div>
          )}

          {/* STEP 5: RITUALS, PROMISES & PRIVACY */}
          {step === 4 && (
            <div className="animate-fade-up space-y-6">
              <div>
                <p className="text-[11px] font-bold tracking-[0.16em] text-[#b54566] uppercase">Step 05 · Interactive rituals & privacy</p>
                <h1 className="font-display mt-1 text-3xl font-semibold sm:text-4xl">Promises, questions & secret doors.</h1>
                <p className="mt-1.5 text-sm text-[#7d646d]">Add promises they can unlock, customize the final question, schedule an unlock, or add a secret passcode.</p>
              </div>

              <div className="rounded-[24px] border border-[#eadad6] bg-[#fffdf9] p-5 shadow-sm sm:p-6">
                <h2 className="text-sm font-bold text-[#3d1f2a]">Your promises</h2>
                <p className="text-xs text-[#937881]">Shown in the interactive promise vault</p>
                <div className="mt-3 space-y-2">
                  {draft.content.promises.map((promise, idx) => (
                    <div key={idx} className="flex items-center gap-2 rounded-xl border border-[#e9d8d4] bg-[#fdf8f6] px-3 py-2">
                      <span className="text-xs">💞</span>
                      <input value={promise} maxLength={160} onChange={(e) => updateContent({ promises: draft.content.promises.map((p, i) => i === idx ? e.target.value : p) })} className="flex-1 bg-transparent text-xs text-[#492733] outline-none" />
                      <button type="button" onClick={() => updateContent({ promises: draft.content.promises.filter((_, i) => i !== idx) })} className="text-[#a06b78] hover:text-[#b92849]"><X className="h-3.5 w-3.5" /></button>
                    </div>
                  ))}
                </div>
                <div className="mt-3 flex gap-2">
                  <input value={newPromise} maxLength={160} onChange={(e) => setNewPromise(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && newPromise.trim()) { e.preventDefault(); updateContent({ promises: [...draft.content.promises, newPromise.trim()] }); setNewPromise(""); } }} placeholder="Add a promise..." className="flex-1 rounded-xl border border-[#e4d1ce] bg-white px-3.5 py-2.5 text-xs text-[#4d2b36] outline-none focus:border-[#b54566]" />
                  <button type="button" onClick={() => { if (newPromise.trim()) { updateContent({ promises: [...draft.content.promises, newPromise.trim()] }); setNewPromise(""); } }} className="rounded-xl bg-[#74223d] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#8e2c4c]">Add</button>
                </div>
              </div>

              <div className="rounded-[24px] border border-[#eadad6] bg-[#fffdf9] p-5 shadow-sm sm:p-6">
                <h2 className="text-sm font-bold text-[#3d1f2a]">The final interactive question</h2>
                <div className="mt-3 grid gap-3 sm:grid-cols-3">
                  <label className="text-xs font-semibold text-[#744f5c] sm:col-span-3">Question
                    <input value={draft.content.question} maxLength={200} onChange={(e) => updateContent({ question: e.target.value })} className="mt-1.5 w-full rounded-xl border border-[#e4d1ce] bg-[#fdfaf8] px-3 py-2.5 text-xs text-[#42222d] outline-none focus:border-[#b54566]" />
                  </label>
                  <label className="text-xs font-semibold text-[#744f5c]">Yes button
                    <input value={draft.content.yesLabel} maxLength={65} onChange={(e) => updateContent({ yesLabel: e.target.value })} className="mt-1.5 w-full rounded-xl border border-[#e4d1ce] bg-[#fdfaf8] px-3 py-2.5 text-xs text-[#42222d] outline-none focus:border-[#b54566]" />
                  </label>
                  <label className="text-xs font-semibold text-[#744f5c] sm:col-span-2">Playful alternative
                    <input value={draft.content.noLabel} maxLength={65} onChange={(e) => updateContent({ noLabel: e.target.value })} className="mt-1.5 w-full rounded-xl border border-[#e4d1ce] bg-[#fdfaf8] px-3 py-2.5 text-xs text-[#42222d] outline-none focus:border-[#b54566]" />
                  </label>
                </div>
                {draft.content.memories.length > 0 && (
                  <div className="mt-4 border-t border-[#efe2df] pt-4">
                    <label className="text-xs font-semibold text-[#744f5c]">Choose a photo for the puzzle</label>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {draft.content.photos.map((photo) => <button key={photo.id} type="button" onClick={() => updateContent({ puzzlePhotoId: photo.id })} className={`overflow-hidden rounded-xl border-2 ${draft.content.puzzlePhotoId === photo.id ? "border-[#74223d]" : "border-transparent"}`}><img src={photo.url} alt={photo.caption} className="h-14 w-14 rounded-lg object-cover" /></button>)}
                      {draft.content.photos.length === 0 && <p className="text-xs text-[#947a82]">Add a photo in Step 2 to turn it into a 3×3 puzzle.</p>}
                    </div>
                  </div>
                )}
              </div>

              <div className="rounded-[24px] border border-[#eadad6] bg-[#fffdf9] p-5 shadow-sm sm:p-6">
                <div className="flex items-center gap-2 text-sm font-bold text-[#3d1f2a]"><ShieldCheck className="h-4 w-4 text-[#a93d5e]" /> Privacy & midnight magic</div>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <label className="block text-xs font-semibold text-[#744f5c]">Private access code <span className="font-normal">(optional)</span>
                    <input value={draft.accessCode} maxLength={20} onChange={(e) => updateDraft({ accessCode: e.target.value })} placeholder="e.g. our-secret" className="mt-1.5 w-full rounded-xl border border-[#e4d1ce] bg-[#fdfaf8] px-3 py-2.5 text-xs text-[#42222d] outline-none focus:border-[#b54566]" />
                    <span className="mt-1 block text-[11px] font-normal text-[#9b828a]">Only people with this code can open the gift.</span>
                  </label>
                  <label className="block text-xs font-semibold text-[#744f5c]">Schedule unlock time <span className="font-normal">(optional)</span>
                    <input type="datetime-local" value={draft.unlockAt} onChange={(e) => updateDraft({ unlockAt: e.target.value })} className="mt-1.5 w-full rounded-xl border border-[#e4d1ce] bg-[#fdfaf8] px-3 py-2.5 text-xs text-[#42222d] outline-none focus:border-[#b54566]" />
                    <span className="mt-1 block text-[11px] font-normal text-[#9b828a]">Perfect for a birthday or anniversary at midnight.</span>
                  </label>
                </div>
              </div>
            </div>
          )}

          {/* STEP 6: PUBLISH & SHARE */}
          {step === 5 && (
            <div className="animate-fade-up space-y-6">
              <div>
                <p className="text-[11px] font-bold tracking-[0.16em] text-[#b54566] uppercase">Step 06 · Ready to send</p>
                <h1 className="font-display mt-1 text-3xl font-semibold sm:text-4xl">{draft.isPublished ? "Your surprise is live! ✨" : "One tap away from magic."}</h1>
                <p className="mt-1.5 text-sm text-[#7d646d]">Customize your private link, download a keepsake card, and share it anywhere — completely free, with no payment required.</p>
              </div>

              <div className="rounded-[24px] border border-[#eadad6] bg-[#fffdf9] p-5 shadow-sm sm:p-6">
                <label className="text-xs font-bold text-[#3d1f2a]">Custom link ending
                  <div className="mt-2 flex items-center overflow-hidden rounded-xl border border-[#e4d1ce] bg-[#fdfaf8] focus-within:border-[#b54566]">
                    <span className="border-r border-[#e4d1ce] bg-[#f5eae7] px-3 py-3 text-xs font-semibold text-[#785862]">/g/</span>
                    <input value={draft.slug} onChange={(e) => updateDraft({ slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-") })} placeholder={generateSlug(draft.recipientName, draft.occasion)} className="flex-1 bg-transparent px-3 py-3 text-xs font-semibold text-[#42222d] outline-none" />
                  </div>
                </label>
                <div className="mt-5 flex flex-wrap gap-3">
                  <button type="button" onClick={handlePublish} disabled={publishing} className="inline-flex items-center gap-2 rounded-full bg-[#74223d] px-6 py-3 text-xs font-semibold text-white shadow-md hover:bg-[#8e2c4c] disabled:opacity-60">
                    <Send className="h-4 w-4" /> {publishing ? "Publishing..." : draft.isPublished ? "Save & refresh live gift" : "Publish my surprise"}
                  </button>
                  <button type="button" onClick={() => setPreviewOpen(true)} className="inline-flex items-center gap-2 rounded-full border border-[#e1c6cb] bg-white px-5 py-3 text-xs font-semibold text-[#6b2d41] hover:bg-[#fbedf0]"><Eye className="h-4 w-4" /> Walk through full gift</button>
                </div>
              </div>

              {draft.isPublished && (
                <div className="rounded-[24px] border border-[#dfc5ca] bg-gradient-to-br from-[#fffdf9] to-[#fbedf0] p-5 shadow-sm sm:p-6">
                  <div className="flex items-center gap-2 text-sm font-bold text-[#3d1f2a]"><CheckCircle2 className="h-5 w-5 text-[#3c965a]" /> Share your gift link</div>
                  <p className="mt-1 text-xs text-[#7d646d]">Anyone with this link can open your gift{draft.accessCode ? " using your secret access code" : ""}.</p>
                  <div className="mt-4 flex flex-wrap items-center gap-2 rounded-2xl border border-[#e5d0d3] bg-white p-2.5">
                    <Link2 className="ml-1 h-4 w-4 text-[#a94968]" />
                    <span className="flex-1 truncate text-xs font-semibold text-[#4a2532]">{shareUrl}</span>
                    <button type="button" onClick={copyShare} className="inline-flex items-center gap-1.5 rounded-full bg-[#74223d] px-4 py-2 text-xs font-semibold text-white hover:bg-[#8e2c4c]">{copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />} {copied ? "Copied!" : "Copy"}</button>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <a href={`https://wa.me/?text=${encodeURIComponent(`Hey ${draft.recipientName}! I made you a little surprise ✨ ${shareUrl}${draft.accessCode ? ` (Access code: ${draft.accessCode})` : ""}`)}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full bg-[#287a4b] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#20633d]"><Send className="h-3.5 w-3.5" /> Share on WhatsApp</a>
                    <a href={`/g/${draft.slug}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full border border-[#e0c4c9] bg-white px-4 py-2.5 text-xs font-semibold text-[#68293d] hover:bg-[#f9e9ec]"><ArrowUpRight className="h-3.5 w-3.5" /> Open live page</a>
                    <button type="button" onClick={() => downloadKeepsakeCard(virtualGift, shareUrl)} className="inline-flex items-center gap-2 rounded-full border border-[#e0c4c9] bg-white px-4 py-2.5 text-xs font-semibold text-[#68293d] hover:bg-[#f9e9ec]"><Download className="h-3.5 w-3.5" /> Download keepsake card</button>
                  </div>
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-[#eadad6] bg-[#fffdf9] p-4">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#4a2331]"><QrCode className="h-4 w-4 text-[#b24363]" /> Instant QR code</div>
                  <p className="mt-1 text-[11px] text-[#8d737b]">Print it on a card or send it to their phone.</p>
                  <div className="mt-4 flex justify-center rounded-xl bg-white p-3">
                    {draft.isPublished && typeof window !== "undefined" ? <QRCodeSVG value={shareUrl} size={132} fgColor="#5d1c33" /> : <div className="flex h-[132px] w-[132px] flex-col items-center justify-center rounded-xl bg-[#f8eded] text-center text-[10px] text-[#9d717e]"><QrCode className="mb-2 h-8 w-8 opacity-50" />Publish for free QR</div>}
                  </div>
                </div>
                <div className="rounded-2xl border border-[#eadad6] bg-[#fffdf9] p-4">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#4a2331]"><MessageSquareHeart className="h-4 w-4 text-[#b24363]" /> What happens next?</div>
                  <ul className="mt-3 space-y-2.5 text-xs text-[#745b64]">
                    <li className="flex items-start gap-2"><Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#b24363]" /> They unwrap your gift on any phone, with no app.</li>
                    <li className="flex items-start gap-2"><Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#b24363]" /> Their reactions and personal note go to your dashboard.</li>
                    <li className="flex items-start gap-2"><Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#b24363]" /> Come back anytime to edit themes, photos, or your letter.</li>
                    <li className="flex items-start gap-2"><Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#b24363]" /> Download a keepsake card to pair with a physical present.</li>
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* Bottom navigation */}
          <div className="mt-8 flex items-center justify-between border-t border-[#eadad6] pt-5">
            <button type="button" disabled={step === 0} onClick={() => setStep(step - 1)} className="inline-flex items-center gap-1.5 rounded-full border border-[#e2cdca] bg-white px-4 py-2.5 text-xs font-semibold text-[#6c3a4a] disabled:opacity-40"><ArrowLeft className="h-3.5 w-3.5" /> Previous</button>
            <span className="text-xs font-medium text-[#9b828a]">Step {step + 1} of {STEPS.length}</span>
            {step < STEPS.length - 1 ? (
              <button type="button" onClick={() => setStep(step + 1)} className="inline-flex items-center gap-1.5 rounded-full bg-[#74223d] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#8e2c4c]">Continue <ArrowRight className="h-3.5 w-3.5" /></button>
            ) : (
              <Link href="/my-gifts" className="inline-flex items-center gap-1.5 rounded-full bg-[#74223d] px-5 py-2.5 text-xs font-semibold text-white">My gifts dashboard <ArrowRight className="h-3.5 w-3.5" /></Link>
            )}
          </div>
        </div>

        {/* Right sticky live preview */}
        <aside className="hidden lg:block">
          <div className="sticky top-[128px] rounded-[30px] border border-[#eadad6] bg-[#fffdf9]/90 p-5 shadow-[0_20px_50px_-28px_rgba(74,26,43,0.24)] backdrop-blur-md">
            <div className="mb-4 flex items-center justify-between">
              <div><p className="text-[10px] font-bold tracking-[0.15em] text-[#b54566] uppercase">Always by your side</p><h2 className="font-display text-xl font-semibold text-[#351b25]">Live gift preview</h2></div>
              <button type="button" onClick={() => setPreviewOpen(true)} className="inline-flex items-center gap-1 rounded-full border border-[#e3c8cd] bg-white px-3 py-1.5 text-[11px] font-semibold text-[#762d45] hover:bg-[#fbedf0]"><Eye className="h-3 w-3" /> Full screen</button>
            </div>
            <PhonePreview draft={draft} />
            <p className="mt-4 text-center text-[11px] text-[#8e747d]">Interactive preview · Click &ldquo;Open gift&rdquo; to play with it</p>
          </div>
        </aside>
      </div>

      {/* Mobile preview button */}
      <button type="button" onClick={() => setPreviewOpen(true)} className="fixed bottom-5 right-5 z-30 inline-flex items-center gap-2 rounded-full bg-[#74223d] px-4 py-3 text-xs font-semibold text-white shadow-xl lg:hidden"><Eye className="h-4 w-4" /> Preview gift</button>

      {toast && <div className="fixed bottom-6 left-1/2 z-[110] -translate-x-1/2 rounded-full bg-[#321924] px-5 py-3 text-xs font-semibold text-white shadow-xl animate-fade-up">{toast}</div>}

      {previewOpen && (
        <div className="fixed inset-0 z-[100] flex flex-col bg-[#24151d]">
          <div className="flex items-center justify-between border-b border-white/15 bg-[#2b1822] px-4 py-3 text-white sm:px-6">
            <div className="flex items-center gap-3"><span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#9e3657]"><Eye className="h-4 w-4" /></span><div><p className="text-xs font-bold">Full interactive preview</p><p className="text-[11px] text-white/65">This is how {draft.recipientName || "they"} will experience your gift</p></div></div>
            <button type="button" onClick={() => setPreviewOpen(false)} className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-4 py-2 text-xs font-semibold text-white hover:bg-white/25"><X className="h-4 w-4" /> Exit preview</button>
          </div>
          <div className="flex-1 overflow-y-auto"><GiftExperience gift={virtualGift} previewMode onClose={() => setPreviewOpen(false)} /></div>
        </div>
      )}
    </div>
  );
}
