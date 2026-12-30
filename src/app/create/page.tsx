import { Suspense } from "react";
import { GiftStudio } from "@/components/GiftStudio";

export const dynamic = "force-dynamic";

export default function CreatePage() {
  return (
    <Suspense fallback={<div className="flex min-h-screen items-center justify-center bg-[#fbf6f1] text-[#74223d]">Loading your gift studio...</div>}>
      <GiftStudio />
    </Suspense>
  );
}
