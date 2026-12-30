import Link from "next/link";

export function BrandMark({ href = "/", compact = false, light = false }: { href?: string; compact?: boolean; light?: boolean }) {
  return (
    <Link href={href} className="group inline-flex items-center gap-2.5 focus:outline-none">
      <span className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-[#74223d] text-white shadow-[0_6px_16px_rgba(116,34,61,0.25)] transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-105">
        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M12 20.4 4.7 13.7C2.1 11.2 2.1 7 4.6 4.5c2.4-2.5 6.3-2.5 8.7 0l-1.1 1.1c-1.8-1.8-4.7-1.8-6.5 0-1.7 1.7-1.7 4.5 0 6.3L12 17.3l6.3-5.4c1.7-1.8 1.7-4.6 0-6.3-1.8-1.8-4.7-1.8-6.5 0L10.7 6.7C12.9 4.5 16.7 4.5 19 6.7c2.4 2.5 2.4 6.7-.2 9.2L12 20.4Z" fill="currentColor"/>
          <path d="M12 7.2c.4-1.5 1.8-2.5 3.5-2.2-.2 1.6-1.3 2.8-3.5 2.2Z" fill="#F3C6D1"/>
        </svg>
      </span>
      {!compact && <span className={`font-display text-[1.55rem] font-semibold tracking-[-0.05em] ${light ? "text-[#fff7f5]" : "text-[#2d1a22]"}`}>dearly<span className={light ? "text-[#f39bb3]" : "text-[#c44b6c]"}>.</span></span>}
    </Link>
  );
}
