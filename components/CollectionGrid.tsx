'use client';

import { createClient } from '@/lib/supabase/client';
import { useEffect, useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { DeleteButton } from './DeleteButton';
import { Search, ArrowUpDown, Calendar, Star, Type } from 'lucide-react';

interface CollectionItem {
    id: string;
    user_description: string;
    user_vibe_tags: string[];
    rating?: number;
    created_at: string;
    fragrances: {
        name: string;
        brand: string;
        notes: any;
    };
}

type SortOption = 'date_desc' | 'date_asc' | 'name_asc' | 'rating_desc';

export function CollectionGrid() {
    const [items, setItems] = useState<CollectionItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [sortBy, setSortBy] = useState<SortOption>('date_desc');

    const supabase = createClient();

    useEffect(() => {
        async function fetchCollection() {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) return;

            const { data, error } = await supabase
                .from('user_collection')
                .select(`
                  id,
                  user_description,
                  user_vibe_tags,
                  rating,
                  created_at,
                  fragrances (
                    name,
                    brand,
                    notes
                  )
                `)
                .eq('user_id', user.id);

            if (error) {
                console.error('Error fetching collection:', error);
            } else {
                setItems(data as any || []);
            }
            setLoading(false);
        }
        fetchCollection();
    }, []);

    // Filter and Sort Logic
    const filteredAndSortedItems = useMemo(() => {
        let result = [...items];

        // 1. Filter
        if (searchQuery) {
            const query = searchQuery.toLowerCase();
            result = result.filter(item =>
                item.fragrances.name.toLowerCase().includes(query) ||
                item.fragrances.brand.toLowerCase().includes(query) ||
                item.user_description.toLowerCase().includes(query)
            );
        }

        // 2. Sort
        result.sort((a, b) => {
            switch (sortBy) {
                case 'date_desc':
                    return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
                case 'date_asc':
                    return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
                case 'name_asc':
                    return a.fragrances.name.localeCompare(b.fragrances.name);
                case 'rating_desc':
                    return (b.rating || 0) - (a.rating || 0);
                default:
                    return 0;
            }
        });

        return result;
    }, [items, searchQuery, sortBy]);

    if (loading) {
        return <div className="text-center py-10 text-muted-foreground animate-pulse">Loading collection...</div>;
    }

    return (
        <div className="space-y-6">
            {/* Controls Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <h2 className="text-xl font-semibold text-foreground/80">My Fragrances</h2>

                <div className="flex items-center gap-2">
                    {/* Search Input */}
                    <div className="relative group">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-indigo-400 transition-colors" />
                        <input
                            type="text"
                            placeholder="Search collection..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="bg-black/20 border border-white/10 rounded-lg pl-9 pr-4 py-2 text-sm text-foreground focus:ring-1 focus:ring-indigo-500/50 outline-none w-full md:w-64 transition-all"
                        />
                    </div>

                    {/* Sort Dropdown */}
                    <div className="relative">
                        <select
                            value={sortBy}
                            onChange={(e) => setSortBy(e.target.value as SortOption)}
                            className="appearance-none bg-black/20 border border-white/10 rounded-lg pl-4 pr-10 py-2 text-sm text-foreground focus:ring-1 focus:ring-indigo-500/50 outline-none cursor-pointer transition-all hover:bg-white/5"
                        >
                            <option value="date_desc" className="bg-black text-white">Newest First</option>
                            <option value="date_asc" className="bg-black text-white">Oldest First</option>
                            <option value="name_asc" className="bg-black text-white">Name (A-Z)</option>
                            <option value="rating_desc" className="bg-black text-white">Highest Rated</option>
                        </select>
                        <ArrowUpDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                    </div>
                </div>
            </div>

            {/* Empty State (Filtered) */}
            {items.length > 0 && filteredAndSortedItems.length === 0 && (
                <div className="text-center py-20 border border-dashed border-white/10 rounded-xl">
                    <p className="text-muted-foreground">No fragrances match "{searchQuery}"</p>
                    <button onClick={() => setSearchQuery('')} className="text-indigo-400 text-sm mt-2 hover:underline">Clear Search</button>
                </div>
            )}

            {/* Empty State (No Items) */}
            {items.length === 0 && (
                <div className="text-center py-20 border border-dashed border-white/10 rounded-xl">
                    <p className="text-muted-foreground">Your collection is empty. Add a fragrance above.</p>
                </div>
            )}

            {/* Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <AnimatePresence mode="popLayout">
                    {filteredAndSortedItems.map((item) => (
                        <motion.div
                            layout
                            key={item.id}
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                            transition={{ duration: 0.2 }}
                            className="glass-card hover:bg-white/5 transition-colors group relative overflow-hidden flex flex-col h-full"
                        >
                            <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                                <DeleteButton collectionId={item.id} fragranceName={item.fragrances.name} />
                            </div>

                            <div className="mb-4">
                                <div className="flex justify-between items-start pr-8">
                                    <h3 className="text-xl font-bold text-foreground leading-tight">{item.fragrances.name}</h3>
                                    {item.rating && (
                                        <div className="flex items-center gap-1 bg-yellow-500/10 px-1.5 py-0.5 rounded text-xs text-yellow-500 font-bold border border-yellow-500/20">
                                            <span>{item.rating}</span>
                                            <Star className="h-3 w-3 fill-yellow-500" />
                                        </div>
                                    )}
                                </div>
                                <p className="text-sm text-muted-foreground">{item.fragrances.brand}</p>
                            </div>

                            <div className="mb-4 p-3 rounded bg-black/20 text-sm text-gray-300 italic border-l-2 border-purple-500 flex-grow">
                                "{item.user_description}"
                            </div>

                            <div className="flex flex-wrap gap-2 mt-auto">
                                {item.user_vibe_tags?.map((tag, i) => (
                                    <span key={i} className="text-xs px-2 py-1 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30">
                                        {tag}
                                    </span>
                                ))}
                            </div>
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>
        </div>
    );
}
