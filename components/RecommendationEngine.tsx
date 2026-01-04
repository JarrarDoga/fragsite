'use client';

import { useState } from 'react';
import { getRecommendations } from '@/app/actions/recommend';
import { Search, Sparkles, Loader2, ArrowRight } from 'lucide-react';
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
            <div className="glass-card p-8 text-center space-y-6 bg-gradient-to-br from-indigo-900/40 to-black/40 border-indigo-500/20">
                <div className="space-y-2">
                    <h2 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-300 via-indigo-300 to-purple-300">
                        Find Your Next Vibe
                    </h2>
                    <p className="text-muted-foreground">
                        Tell us what you're looking for (e.g., "Something dark for a winter date") and we'll use your personal history to find a match.
                    </p>
                </div>

                <div className="relative max-w-xl mx-auto space-y-4">
                    <div className="relative">
                        <input
                            type="text"
                            placeholder="Describe the vibe..."
                            className="w-full bg-black/30 border border-white/10 rounded-full px-6 py-4 pl-12 focus:ring-2 focus:ring-indigo-500/50 outline-none transition-all text-lg placeholder:text-white/20"
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                        />
                        <Sparkles className="absolute left-4 top-1/2 -translate-y-1/2 text-indigo-400 h-5 w-5" />

                        <button
                            onClick={handleSearch}
                            disabled={loading || !query}
                            className={`absolute right-2 top-1/2 -translate-y-1/2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-full p-2 transition-all ${(!query && !loading) ? 'opacity-0 scale-90' : 'opacity-100 scale-100'}`}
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

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <AnimatePresence mode="popLayout">
                    {results.map((item, idx) => (
                        <motion.div
                            key={idx}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: idx * 0.1 }}
                            className="glass-card group hover:border-indigo-500/40 transition-all flex flex-col"
                        >
                            <div className="h-32 bg-gradient-to-br from-white/5 to-transparent rounded-t-xl flex items-center justify-center mb-4 relative overflow-hidden">
                                <div className="absolute inset-0 bg-indigo-500/10 opacity-0 group-hover:opacity-100 transition-opacity" />
                                <span className="text-4xl font-bold text-white/5 group-hover:text-white/10 transition-colors">
                                    {item.match_score}%
                                </span>
                            </div>

                            <div className="p-6 pt-0 space-y-4 flex-1 flex flex-col">
                                <div>
                                    <h3 className="text-xl font-bold text-foreground leading-tight">{item.name}</h3>
                                    <p className="text-sm text-indigo-300">{item.brand}</p>
                                </div>

                                <p className="text-sm text-muted-foreground flex-1">"{item.reason}"</p>

                                <div className="flex flex-wrap gap-2 pt-2 pb-4">
                                    {item.key_notes.map((note: string, i: number) => (
                                        <span key={i} className="text-[10px] uppercase tracking-wider bg-white/5 border border-white/5 rounded px-2 py-1 text-white/60">
                                            {note}
                                        </span>
                                    ))}
                                </div>

                                <div className="pt-4 border-t border-white/5 mt-auto flex justify-end">
                                    <QuickAddButton
                                        fragranceName={item.name}
                                        description={query} // Pass the "vibe" search query as the description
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
