'use client';

import { createClient } from '@/lib/supabase/client';
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { DeleteButton } from './DeleteButton';

interface CollectionItem {
    id: string;
    user_description: string;
    user_vibe_tags: string[];
    fragrances: {
        name: string;
        brand: string;
        notes: any;
    };
}

export function CollectionGrid() {
    const [items, setItems] = useState<CollectionItem[]>([]);
    const [loading, setLoading] = useState(true);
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

    if (loading) {
        return <div className="text-center py-10 text-muted-foreground animate-pulse">Loading collection...</div>;
    }

    if (items.length === 0) {
        return (
            <div className="text-center py-20 border border-dashed border-white/10 rounded-xl">
                <p className="text-muted-foreground">Your collection is empty. Add a fragrance above.</p>
            </div>
        );
    }

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {items.map((item, idx) => (
                <motion.div
                    key={item.id}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: idx * 0.1 }}
                    className="glass-card hover:bg-white/5 transition-colors group relative overflow-hidden"
                >
                    <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                        <DeleteButton collectionId={item.id} fragranceName={item.fragrances.name} />
                    </div>

                    <div className="mb-4">
                        <h3 className="text-xl font-bold text-foreground">{item.fragrances.name}</h3>
                        <p className="text-sm text-muted-foreground">{item.fragrances.brand}</p>
                    </div>

                    <div className="mb-4 p-3 rounded bg-black/20 text-sm text-gray-300 italic border-l-2 border-purple-500">
                        "{item.user_description}"
                    </div>

                    <div className="flex flex-wrap gap-2">
                        {item.user_vibe_tags?.map((tag, i) => (
                            <span key={i} className="text-xs px-2 py-1 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30">
                                {tag}
                            </span>
                        ))}
                    </div>
                </motion.div>
            ))}
        </div>
    );
}
