import Link from "next/link";
import { Sparkles, BarChart3, Layers } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      {/* Subtle ambient glow */}
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-gold/5 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-gold/3 blur-[100px] rounded-full pointer-events-none" />

      {/* Nav */}
      <nav className="relative z-10 flex items-center justify-between px-8 md:px-16 py-6">
        <span className="font-serif text-xl tracking-wide text-foreground">Scent & Vibe</span>
        <Link
          href="/login"
          className="text-sm text-muted-foreground hover:text-gold transition-colors"
        >
          Sign In
        </Link>
      </nav>

      {/* Hero - Left Aligned */}
      <section className="relative z-10 px-8 md:px-16 pt-16 md:pt-28 pb-24 max-w-6xl">
        <div className="space-y-8 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-gold/20 bg-gold/5 text-gold text-xs tracking-widest uppercase">
            <span className="h-1.5 w-1.5 rounded-full bg-gold" />
            AI-Powered Fragrance Curation
          </div>

          <h1 className="font-serif text-5xl md:text-7xl font-semibold tracking-tight text-foreground leading-[1.1]">
            Your personal
            <br />
            <span className="gold-gradient">olfactory</span> archive.
          </h1>

          <p className="text-lg text-muted-foreground max-w-lg leading-relaxed">
            Build your digital collection, define your vibes in your own words, and let AI map your taste to discover your next signature scent.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 pt-2">
            <Link
              href="/login"
              className="inline-flex h-12 items-center justify-center rounded-lg bg-gold px-8 text-sm font-medium text-background shadow transition-all hover:bg-gold-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
            >
              Get Started
            </Link>
            <Link
              href="#features"
              className="inline-flex h-12 items-center justify-center rounded-lg border border-border bg-transparent px-8 text-sm font-medium text-muted-foreground transition-all hover:border-gold/30 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
            >
              How It Works
            </Link>
          </div>
        </div>
      </section>

      {/* Bento Grid */}
      <section id="features" className="relative z-10 px-8 md:px-16 pb-24 max-w-6xl">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Large card */}
          <div className="md:col-span-2 glass-card p-8 flex flex-col justify-between min-h-[240px]">
            <div className="flex items-center gap-3 mb-4">
              <div className="h-10 w-10 rounded-lg bg-gold/10 border border-gold/20 flex items-center justify-center">
                <Sparkles className="h-5 w-5 text-gold" strokeWidth={1.5} />
              </div>
              <h3 className="font-serif text-xl text-foreground">Capture the Vibe</h3>
            </div>
            <p className="text-muted-foreground leading-relaxed max-w-md">
              Describe how a fragrance makes you feel in your own words. Our AI maps your subjective impressions to specific olfactory notes, building a personal taste profile unique to you.
            </p>
          </div>

          {/* Small card */}
          <div className="glass-card p-8 flex flex-col justify-between min-h-[240px]">
            <div className="flex items-center gap-3 mb-4">
              <div className="h-10 w-10 rounded-lg bg-gold/10 border border-gold/20 flex items-center justify-center">
                <Layers className="h-5 w-5 text-gold" strokeWidth={1.5} />
              </div>
              <h3 className="font-serif text-xl text-foreground">Your Collection</h3>
            </div>
            <p className="text-muted-foreground leading-relaxed">
              Every fragrance you own, rated and tagged with your personal vibe words. Search, sort, and rediscover your library.
            </p>
          </div>

          {/* Small card */}
          <div className="glass-card p-8 flex flex-col justify-between min-h-[240px]">
            <div className="flex items-center gap-3 mb-4">
              <div className="h-10 w-10 rounded-lg bg-gold/10 border border-gold/20 flex items-center justify-center">
                <BarChart3 className="h-5 w-5 text-gold" strokeWidth={1.5} />
              </div>
              <h3 className="font-serif text-xl text-foreground">Smart Matching</h3>
            </div>
            <p className="text-muted-foreground leading-relaxed">
              Your ratings train a personal vibe-to-note map. Higher rated fragrances influence future recommendations more heavily.
            </p>
          </div>

          {/* Wide card */}
          <div className="md:col-span-2 glass-card p-8 flex flex-col justify-between min-h-[240px]">
            <div className="flex items-center gap-3 mb-4">
              <div className="h-10 w-10 rounded-lg bg-gold/10 border border-gold/20 flex items-center justify-center">
                <svg className="h-5 w-5 text-gold" strokeWidth={1.5} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 2L2 7l10 5 10-5-10-5z" />
                  <path d="M2 17l10 5 10-5" />
                  <path d="M2 12l10 5 10-5" />
                </svg>
              </div>
              <h3 className="font-serif text-xl text-foreground">AI Recommendations</h3>
            </div>
            <p className="text-muted-foreground leading-relaxed max-w-md">
              Tell us a mood, an occasion, or a feeling. Our AI cross-references your personal taste profile with its fragrance knowledge to surface your perfect match.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 px-8 md:px-16 py-8 border-t border-border">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
          <span className="font-serif text-foreground/60">Scent & Vibe</span>
          <span>&copy; 2026</span>
        </div>
      </footer>
    </div>
  );
}
