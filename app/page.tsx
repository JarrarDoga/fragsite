import Link from "next/link";

export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-8 text-center bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-900/20 via-background to-background">
      <div className="max-w-3xl space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-1000">
        <div className="space-y-4">
          <h1 className="text-6xl font-bold tracking-tighter sm:text-7xl bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 to-cyan-400">
            Scent & Vibe
          </h1>
          <p className="text-xl text-muted-foreground sm:text-2xl max-w-[42rem] mx-auto">
            Your personal fragrance database. Log your collection, define your vibes, and let AI discover your olfactory signature.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            href="/login"
            className="inline-flex h-12 items-center justify-center rounded-lg bg-primary px-8 text-sm font-medium text-primary-foreground shadow transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
          >
            Get Started
          </Link>
          <Link
            href="/about"
            className="inline-flex h-12 items-center justify-center rounded-lg border border-input bg-background/50 px-8 text-sm font-medium shadow-sm transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring glass"
          >
            Learn More
          </Link>
        </div>

        <div className="pt-16 grid grid-cols-1 sm:grid-cols-3 gap-8 text-left">
          <div className="glass-card">
            <h3 className="text-lg font-semibold mb-2 text-indigo-300">Log Your Scent</h3>
            <p className="text-muted-foreground text-sm">Build your digital collection. Track what you own and what you want.</p>
          </div>
          <div className="glass-card">
            <h3 className="text-lg font-semibold mb-2 text-purple-300">Define the Vibe</h3>
            <p className="text-muted-foreground text-sm">Tag fragrances with your personal feelings. "Mysterious", "Clean", "Boss".</p>
          </div>
          <div className="glass-card">
            <h3 className="text-lg font-semibold mb-2 text-cyan-300">AI Analysis</h3>
            <p className="text-muted-foreground text-sm">Our AI matches your vibes to specific notes to recommend your updated signature.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
