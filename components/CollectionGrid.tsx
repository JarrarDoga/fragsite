'use client';

import { createClient } from '@/lib/supabase/client';
import { useEffect, useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { DeleteButton } from './DeleteButton';
import { Search, ArrowUpDown, Star } from 'lucide-react';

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

    const filteredAndSortedItems = useMemo(() => {
        let result = [...items];

        if (searchQuery) {
            const query = searchQuery.toLowerCase();
            result = result.filter(item =>
                item.fragrances.name.toLowerCase().includes(query) ||
                item.fragrances.brand.toLowerCase().includes(query) ||
                item.user_description.toLowerCase().includes(query)
            );
        }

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
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <h2 className="font-serif text-xl text-foreground/80">My Fragrances</h2>

                <div className="flex items-center gap-2">
                    <div className="relative group">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-focus-within:text-gold transition-colors" strokeWidth={1.5} />
                        <input
                            type="text"
                            placeholder="Search collection..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="bg-card border border-border rounded-lg pl-9 pr-4 py-2 text-sm text-foreground focus:ring-1 focus:ring-gold/30 outline-none w-full md:w-64 transition-all"
                        />
                    </div>

                    <div className="relative">
                        <select
                            value={sortBy}
                            onChange={(e) => setSortBy(e.target.value as SortOption)}
                            className="appearance-none bg-card border border-border rounded-lg pl-4 pr-10 py-2 text-sm text-foreground focus:ring-1 focus:ring-gold/30 outline-none cursor-pointer transition-all hover:border-gold/20"
                        >
                            <option value="date_desc" className="bg-card text-foreground">Newest First</option>
                            <option value="date_asc" className="bg-card text-foreground">Oldest First</option>
                            <option value="name_asc" className="bg-card text-foreground">Name (A-Z)</option>
                            <option value="rating_desc" className="bg-card text-foreground">Highest Rated</option>
                        </select>
                        <ArrowUpDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" strokeWidth={1.5} />
                    </div>
                </div>
            </div>

            {items.length > 0 && filteredAndSortedItems.length === 0 && (
                <div className="text-center py-20 border border-dashed border-border rounded-xl">
                    <p className="text-muted-foreground">No fragrances match &ldquo;{searchQuery}&rdquo;</p>
                    <button onClick={() => setSearchQuery('')} className="text-gold text-sm mt-2 hover:underline">Clear Search</button>
                </div>
            )}

            {items.length === 0 && (
                <div className="text-center py-20 border border-dashed border-border rounded-xl">
                    <p className="text-muted-foreground">Your collection is empty. Add a fragrance above.</p>
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <AnimatePresence mode="popLayout">
                    {filteredAndSortedItems.map((item) => (
                        <motion.div
                            layout
                            key={item.id}
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                            transition={{ duration: 0.2 }}
                            className="glass-card group relative overflow-hidden flex flex-col h-full"
                        >
                            <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                                <DeleteButton collectionId={item.id} fragranceName={item.fragrances.name} />
                            </div>

                            <div className="mb-4">
                                <div className="flex justify-between items-start pr-8">
                                    <h3 className="font-serif text-xl text-foreground leading-tight">{item.fragrances.name}</h3>
                                    {item.rating && (
                                        <div className="flex items-center gap-1 bg-gold/10 px-1.5 py-0.5 rounded text-xs text-gold font-bold border border-gold/20">
                                            <span>{item.rating}</span>
                                            <Star className="h-3 w-3 fill-gold text-gold" />
                                        </div>
                                    )}
                                </div>
                                <p className="text-sm text-muted-foreground">{item.fragrances.brand}</p>
                            </div>

                            <div className="mb-4 p-3 rounded bg-background/50 text-sm text-muted-foreground italic border-l-2 border-gold/30 flex-grow">
                                &ldquo;{item.user_description}&rdquo;
                            </div>

                            <div className="flex flex-wrap gap-2 mt-auto">
                                {item.user_vibe_tags?.map((tag, i) => (
                                    <span key={i} className="text-xs px-2 py-1 rounded-full bg-gold/10 text-gold/80 border border-gold/20">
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
