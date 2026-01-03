'use client';

import { VibeLogger } from '@/components/VibeLogger';
import { CollectionGrid } from '@/components/CollectionGrid';
import { RecommendationEngine } from '@/components/RecommendationEngine';
import { createClient } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

export default function Dashboard() {
    const [user, setUser] = useState<any>(null);
    const router = useRouter();
    const supabase = createClient();

    useEffect(() => {
        const checkUser = async () => {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) {
                router.push('/login');
            } else {
                setUser(user);
            }
        };
        checkUser();
    }, [router, supabase]);

    if (!user) return null;

    return (
        <div className="min-h-screen p-8 bg-background relative overflow-hidden">
            {/* Background Decor */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[500px] bg-indigo-900/20 blur-3xl rounded-full -z-10 pointer-events-none" />

            <div className="max-w-6xl mx-auto space-y-12">
                <header className="flex justify-between items-center border-b border-white/10 pb-6">
                    <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 to-cyan-400">
                        Your Collection
                    </h1>
                    <button
                        onClick={async () => {
                            await supabase.auth.signOut();
                            router.push('/');
                        }}
                        className="text-sm text-muted-foreground hover:text-foreground transition-colors px-4 py-2 hover:bg-white/5 rounded-lg"
                    >
                        Sign Out
                    </button>
                </header>

                <VibeLogger />

                <div className="pt-8 space-y-12">
                    <RecommendationEngine />

                    <div>
                        <h2 className="text-xl font-semibold mb-6 text-foreground/80">My Fragrances</h2>
                        <CollectionGrid />
                    </div>
                </div>
            </div>
        </div>
    );
}
