import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Dearly — Personalized Digital Gifts That Feel Real",
  description: "Create unforgettable personalized surprise websites for birthdays, best friends, partners, anniversaries, proposals, and every person you love — all premium features free.",
  openGraph: {
    title: "Dearly — Little worlds, made for the people you love",
    description: "Build an interactive digital gift in minutes with every premium feature unlocked for free: photos, letters, voice notes, puzzles, museums, and private links.",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="antialiased min-h-screen">{children}</body>
    </html>
  );
}
