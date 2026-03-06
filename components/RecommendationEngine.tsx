'use client';

import { useState } from 'react';
import { getRecommendations } from '@/app/actions/recommend';
import { Sparkles, Loader2, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { QuickAddButton } from './QuickAddButton';

export function RecommendationEngine() {
    const [query, setQuery] = useState('');
    const [loading, setLoading] = useState(false);
    const [results, setResults] = useState<any[]>([]);
    const [error, setError] = useState('');

    const handleSearch = async () => {
        if (!query.trim()) return;
        setLoading(true);
        setResults([]);
        setError('');

        const response = await getRecommendations(query);
        if (response.success) {
            setResults(response.data || []);
        } else {
            setError(response.error || 'Something went wrong');
        }
        setLoading(false);
    };

    return (
        <div className="space-y-8 pb-12">
            <div className="glass-card p-8 text-center space-y-6 border-gold/10">
                <div className="space-y-2">
                    <h2 className="font-serif text-3xl text-foreground">
                        Find Your Next Vibe
                    </h2>
                    <p className="text-muted-foreground">
                        Tell us what you&apos;re looking for and we&apos;ll use your personal history to find a match.
                    </p>
                </div>

                <div className="relative max-w-xl mx-auto space-y-4">
                    <div className="relative">
                        <input
                            type="text"
                            placeholder="Describe the vibe..."
                            className="w-full bg-background/50 border border-border rounded-full px-6 py-4 pl-12 focus:ring-2 focus:ring-gold/30 focus:border-gold/30 outline-none transition-all text-lg placeholder:text-muted-foreground/30"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                        />
                        <Sparkles className="absolute left-4 top-1/2 -translate-y-1/2 text-gold h-5 w-5" strokeWidth={1.5} />

                        <button
                            onClick={handleSearch}
                            disabled={loading || !query}
                            className={`absolute right-2 top-1/2 -translate-y-1/2 bg-gold hover:bg-gold-light text-background rounded-full p-2 transition-all ${(!query && !loading) ? 'opacity-0 scale-90' : 'opacity-100 scale-100'}`}
                        >
                            {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <ArrowRight className="h-5 w-5" />}
                        </button>
                    </div>
                    {error && (
                        <div className="text-red-400 bg-red-900/20 p-3 rounded-lg border border-red-500/20 text-sm">
                            {error}
                        </div>
                    )}
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <AnimatePresence mode="popLayout">
                    {results.map((item, idx) => (
                        <motion.div
                            key={idx}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: idx * 0.1 }}
                            className="glass-card group flex flex-col"
                        >
                            <div className="h-28 bg-gradient-to-br from-gold/5 to-transparent rounded-t-xl flex items-center justify-center mb-4 relative overflow-hidden">
                                <div className="absolute inset-0 bg-gold/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                                <span className="text-4xl font-bold text-foreground/5 group-hover:text-foreground/10 transition-colors">
                                    {item.match_score}%
                                </span>
                            </div>

                            <div className="p-6 pt-0 space-y-4 flex-1 flex flex-col">
                                <div>
                                    <h3 className="font-serif text-xl text-foreground leading-tight">{item.name}</h3>
                                    <p className="text-sm text-gold/80">{item.brand}</p>
                                </div>

                                <p className="text-sm text-muted-foreground flex-1">&ldquo;{item.reason}&rdquo;</p>

                                <div className="flex flex-wrap gap-2 pt-2 pb-4">
                                    {item.key_notes.map((note: string, i: number) => (
                                        <span key={i} className="text-[10px] uppercase tracking-wider bg-white/3 border border-white/5 rounded px-2 py-1 text-muted-foreground">
                                            {note}
                                        </span>
                                    ))}
                                </div>

                                <div className="pt-4 border-t border-border mt-auto flex justify-end">
                                    <QuickAddButton
                                        fragranceName={item.name}
                                        description={query}
                                        knownNotes={item.key_notes}
                                    />
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>
        </div>
    );
}
