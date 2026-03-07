import type { Metadata } from "next";
import { Cormorant_Garamond } from "next/font/google";
import { GeistSans } from "geist/font/sans";
import { Analytics } from "@vercel/analytics/react";
import "./globals.css";
import { cn } from "@/lib/utils";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-serif",
});

export const metadata: Metadata = {
  title: "Scent & Vibe",
  description: "Your personal fragrance database. Log your collection, define your vibes, and let AI discover your olfactory signature.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className={cn(GeistSans.className, cormorant.variable, "min-h-screen bg-background text-foreground antialiased")}>
        <main className="relative flex min-h-screen flex-col">
          {children}
        </main>
        <Analytics />
      </body>
    </html>
  );
}
