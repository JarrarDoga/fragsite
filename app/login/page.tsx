'use client';

import { AuthForm } from '@/components/AuthForm';

export default function LoginPage() {
    return (
        <div className="min-h-screen grid lg:grid-cols-2">
            {/* Visual Side */}
            <div className="hidden lg:block relative overflow-hidden bg-[#0a0a0a]">
                <div className="absolute inset-0 bg-gradient-to-br from-gold/8 to-transparent z-10" />
                <div className="absolute inset-0 z-0">
                    <div className="absolute top-[-10%] left-[-10%] w-[120%] h-[120%] bg-[radial-gradient(circle_at_30%_40%,rgba(197,160,89,0.08),transparent_60%)]" />
                    <div className="absolute bottom-[-10%] right-[-10%] w-[80%] h-[80%] bg-[radial-gradient(circle_at_70%_70%,rgba(197,160,89,0.05),transparent_50%)]" />
                </div>

                <div className="relative z-20 h-full flex flex-col justify-between p-12">
                    <div className="flex items-center gap-2">
                        <span className="font-serif text-xl tracking-wide text-foreground">Scent & Vibe</span>
                    </div>

                    <div className="space-y-6 max-w-lg">
                        <h1 className="font-serif text-4xl text-foreground leading-tight">
                            Discover scents that match your <span className="text-gold">essence</span>.
                        </h1>
                        <p className="text-lg text-muted-foreground">
                            Build your collection, define your vibes, and let AI find your next signature.
                        </p>
                    </div>

                    <div className="flex gap-4 text-sm text-muted-foreground/50">
                        <span>&copy; 2026 Scent & Vibe</span>
                    </div>
                </div>
            </div>

            {/* Form Side */}
            <div className="flex items-center justify-center p-8 bg-background relative">
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(197,160,89,0.04),transparent_60%)] pointer-events-none" />

                <div className="w-full max-w-sm relative z-10">
                    <AuthForm />
                </div>
            </div>
        </div>
    );
}
