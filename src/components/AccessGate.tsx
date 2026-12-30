"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Clock3, Heart, LockKeyhole, Sparkles } from "lucide-react";
import { BrandMark } from "@/components/BrandMark";
import type { GiftRecord } from "@/lib/gifts";

export function AccessGate({ giftId, recipientName, senderName, hasCode, unlockAt }: { giftId: string; recipientName: string; senderName: string; hasCode: boolean; unlockAt: string | null }) {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [unlockedGift, setUnlockedGift] = useState<GiftRecord | null>(null);
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => { setNow(Date.now()); const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);

  const unlockTime = unlockAt ? new Date(unlockAt).getTime() : 0;
  const lockedByTime = !!unlockAt && now !== null && now < unlockTime;

  const submitCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/gifts/${giftId}/unlock`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Incorrect code");
      setUnlockedGift(data.gift);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not unlock this gift");
    } finally {
      setLoading(false);
    }
  };

  if (unlockedGift) {
    return <GiftUnlockedView gift={unlockedGift} />;
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#fbf4f1] p-4 text-[#341c26] paper-texture">
      <div className="mb-8"><BrandMark /></div>
      <div className="w-full max-w-md rounded-[30px] border border-[#ebd8d4] bg-[#fffdf9] p-7 text-center shadow-[0_30px_65px_-25px_rgba(84,25,46,0.28)] sm:p-9">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#f8e1e8] text-2xl text-[#a4395b]">{lockedByTime ? <Clock3 className="h-7 w-7" /> : <LockKeyhole className="h-7 w-7" />}</span>
        <p className="mt-5 text-[11px] font-bold tracking-[0.18em] text-[#b84c6c] uppercase">A private surprise awaits</p>
        <h1 className="font-display mt-2 text-3xl font-semibold">For {recipientName}, from {senderName}</h1>
        {lockedByTime ? (
          <div className="mt-6">
            <p className="text-sm text-[#7d606b]">This surprise unlocks at a special moment. Hold tight!</p>
            <p className="font-display mt-3 text-2xl font-semibold text-[#8e2c4c]">{new Date(unlockAt!).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" })}</p>
            {hasCode && (
              <form onSubmit={submitCode} className="mt-5 text-left">
                <label className="text-xs font-semibold text-[#6d4c58]">Enter your access code to unlock early</label>
                <div className="mt-2 flex gap-2"><input value={code} onChange={(e) => setCode(e.target.value)} placeholder="Secret code" className="flex-1 rounded-xl border border-[#e4cdd0] bg-[#fbf5f3] px-3 py-2.5 text-sm outline-none focus:border-[#a43b5b]" /><button type="submit" disabled={loading} className="rounded-xl bg-[#74223d] px-4 py-2.5 text-xs font-semibold text-white">Unlock</button></div>
                {error && <p className="mt-2 text-xs text-[#b02d49]">{error}</p>}
              </form>
            )}
            <button type="button" onClick={() => router.refresh()} className="mt-5 text-xs font-semibold text-[#8a2e4d] hover:underline">Check if it&apos;s time yet ↻</button>
          </div>
        ) : (
          <form onSubmit={submitCode} className="mt-6 space-y-3 text-left">
            <p className="text-center text-sm text-[#7d606b]">Someone made you something special. Enter the secret code they shared with you to open it.</p>
            <input value={code} onChange={(e) => setCode(e.target.value)} required placeholder="Enter access code" className="w-full rounded-2xl border border-[#e4cdd0] bg-[#fbf5f3] px-4 py-3.5 text-sm font-semibold text-[#4a1e2e] outline-none focus:border-[#a43b5b]" />
            {error && <p className="text-xs font-semibold text-[#b02d49]">{error}</p>}
            <button type="submit" disabled={loading} className="gift-button w-full"><Heart className="h-4 w-4" /> {loading ? "Opening..." : "Open my surprise"}</button>
          </form>
        )}
      </div>
      <p className="mt-6 flex items-center gap-1.5 text-xs text-[#9b7e87]"><Sparkles className="h-3.5 w-3.5" /> Made on Dearly, just for you</p>
    </div>
  );
}

// Dynamic import avoids circular route render while sharing gate UI.
import dynamic from "next/dynamic";
const GiftUnlockedView = dynamic(() => import("@/components/GiftExperience").then((mod) => mod.GiftExperience), {
  loading: () => <div className="flex min-h-screen items-center justify-center bg-[#fbf4f1] text-[#74223d]">Opening your surprise...</div>,
});
