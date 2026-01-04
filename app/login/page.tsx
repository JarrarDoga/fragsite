'use client';

import { AuthForm } from '@/components/AuthForm';
import { motion } from 'framer-motion';

export default function LoginPage() {
    return (
        <div className="min-h-screen grid lg:grid-cols-2">
            {/* Visual Side (Hidden on mobile) */}
            <div className="hidden lg:block relative overflow-hidden bg-black">
                <div className="absolute inset-0 bg-gradient-to-br from-indigo-900/40 to-black/80 z-10" />
                {/* Abstract animated background elements */}
                <div className="absolute inset-0 z-0">
                    <motion.div
                        animate={{ scale: [1, 1.2, 1], rotate: [0, 5, -5, 0] }}
                        transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                        className="absolute top-[-10%] left-[-10%] w-[120%] h-[120%] bg-[radial-gradient(circle_at_50%_50%,rgba(79,70,229,0.2),transparent_70%)]"
                    />
                    <motion.div
                        animate={{ opacity: [0.3, 0.6, 0.3] }}
                        transition={{ duration: 5, repeat: Infinity }}
                        className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1615634260167-c8cdede054de?q=80&w=2574&auto=format&fit=crop')] bg-cover bg-center opacity-40 mix-blend-overlay"
                    />
                </div>

                <div className="relative z-20 h-full flex flex-col justify-between p-12">
                    <div className="flex items-center gap-2">
                        <div className="h-8 w-8 rounded-full bg-indigo-500/20 border border-indigo-500/50 flex items-center justify-center">
                            <span className="text-indigo-400 font-bold">F</span>
                        </div>
                        <span className="text-xl font-bold tracking-tight text-white">Fragrance Vibe Matcher</span>
                    </div>

                    <div className="space-y-6 max-w-lg">
                        <h1 className="text-4xl font-bold text-white leading-tight">
                            Discover scents that match your <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400">soul</span>.
                        </h1>
                        <p className="text-lg text-gray-400">
                            Join thousands of others organizing their collection and finding hidden gems with AI.
                        </p>
                    </div>

                    <div className="flex gap-4 text-sm text-gray-500">
                        <span>© 2026 FragSite</span>
                        <span>Privacy</span>
                        <span>Terms</span>
                    </div>
                </div>
            </div>

            {/* Form Side */}
            <div className="flex items-center justify-center p-8 bg-black border-l border-white/5 relative">
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-indigo-900/20 via-black to-black pointer-events-none" />

                <div className="w-full max-w-sm relative z-10">
                    <AuthForm />
                </div>
            </div>
        </div>
    );
}
