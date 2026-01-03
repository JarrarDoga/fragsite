'use client';

import { useState, useEffect, useRef } from 'react';
import { searchFragrances } from '@/app/actions/search';
import { Search, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';

interface SearchResult {
    name: string;
    brand: string;
    type: string;
    imageUrl?: string | null;
}

interface Props {
    value: string;
    onChange: (value: string) => void;
}

export function FragranceAutocomplete({ value, onChange }: Props) {
    const [query, setQuery] = useState(value);
    const [results, setResults] = useState<SearchResult[]>([]);
    const [loading, setLoading] = useState(false);
    const [isOpen, setIsOpen] = useState(false);
    const debouncedTimeout = useRef<NodeJS.Timeout | null>(null);

    // Sync internal state if external value changes (e.g. clear)
    useEffect(() => {
        setQuery(value);
    }, [value]);

    const handleInput = (e: React.ChangeEvent<HTMLInputElement>) => {
        const val = e.target.value;
        setQuery(val);
        onChange(val); // Propagate up immediately for basic typing

        if (debouncedTimeout.current) clearTimeout(debouncedTimeout.current);

        if (val.length < 3) {
            setResults([]);
            setIsOpen(false);
            return;
        }

        setLoading(true);
        debouncedTimeout.current = setTimeout(async () => {
            const { results } = await searchFragrances(val);
            setResults(results);
            setLoading(false);
            setIsOpen(true);
        }, 800);
    };

    const handleSelect = (result: SearchResult) => {
        const fullName = `${result.brand} ${result.name} ${result.type}`;
        setQuery(fullName);
        onChange(fullName);
        setIsOpen(false);
    };

    return (
        <div className="relative w-full">
            <div className="relative">
                <input
                    type="text"
                    placeholder="e.g. Dior Sauvage"
                    className="w-full bg-background/50 border border-input rounded-lg pl-10 pr-4 py-3 focus:ring-2 focus:ring-primary outline-none transition-all"
                    value={query}
                    onChange={handleInput}
                    onFocus={() => results.length > 0 && setIsOpen(true)}
                    // onBlur delayed to allow click
                    onBlur={() => setTimeout(() => setIsOpen(false), 200)}
                />
                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                    {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
                </div>
            </div>

            <AnimatePresence>
                {isOpen && results.length > 0 && (
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 10 }}
                        className="absolute z-10 w-full mt-2 bg-[#1a1a2e] border border-white/10 rounded-xl shadow-2xl overflow-hidden backdrop-blur-xl"
                    >
                        {results.map((result, idx) => (
                            <button
                                key={idx}
                                onClick={() => handleSelect(result)}
                                className="w-full flex items-center gap-3 p-3 hover:bg-white/5 transition-colors text-left border-b border-white/5 last:border-0"
                            >
                                {/* Picture Box Placeholder */}
                                <div className={cn(
                                    "h-12 w-12 rounded-lg flex items-center justify-center text-xs font-bold text-white/50 shrink-0",
                                    "bg-gradient-to-br from-indigo-500/20 to-purple-500/20 border border-white/10"
                                )}>
                                    {result.brand[0]}{result.name[0]}
                                </div>

                                <div>
                                    <div className="font-semibold text-foreground text-sm">
                                        {result.name} <span className="text-xs text-muted-foreground font-normal ml-1 border border-white/10 rounded px-1">{result.type}</span>
                                    </div>
                                    <div className="text-xs text-muted-foreground">{result.brand}</div>
                                </div>
                            </button>
                        ))}
                        <div className="p-2 bg-black/20 text-[10px] text-center text-muted-foreground uppercase tracking-wider">
                            Suggestions by AI
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
