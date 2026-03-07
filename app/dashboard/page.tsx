'use client';

import { VibeLogger } from '@/components/VibeLogger';
import { CollectionGrid } from '@/components/CollectionGrid';
import { RecommendationEngine } from '@/components/RecommendationEngine';
import { createClient } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { LogOut } from 'lucide-react';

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
        <div className="min-h-screen bg-background relative overflow-hidden">
            <div className="absolute top-0 right-0 w-[600px] h-[400px] bg-gold/3 blur-[120px] rounded-full pointer-events-none" />

            <div className="max-w-6xl mx-auto px-8 py-8 space-y-12">
                <header className="flex justify-between items-center border-b border-border pb-6">
                    <h1 className="font-serif text-3xl text-foreground">
                        Your Collection
                    </h1>
                    <button
                        onClick={async () => {
                            await supabase.auth.signOut();
                            router.push('/');
                        }}
                        className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors px-4 py-2 hover:bg-white/5 rounded-lg"
                    >
                        <LogOut className="h-4 w-4" strokeWidth={1.5} />
                        Sign Out
                    </button>
                </header>

                <VibeLogger />

                <div className="pt-8 space-y-12">
                    <RecommendationEngine />
                    <CollectionGrid />
                </div>
            </div>
        </div>
    );
}
