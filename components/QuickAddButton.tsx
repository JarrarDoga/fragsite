'use client';

import { useState } from 'react';
import { analyzeVibe } from '@/app/actions/analyze';
import { saveFragranceToCollection } from '@/app/actions/collection';
import { Check, Plus, Loader2, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface Props {
    fragranceName: string;
    description: string;
    knownNotes: string[];
}

export function QuickAddButton({ fragranceName, description, knownNotes }: Props) {
    const [status, setStatus] = useState<'idle' | 'analyzing' | 'saving' | 'success' | 'error'>('idle');
    const [errorMessage, setErrorMessage] = useState('');

    const handleQuickAdd = async () => {
        setStatus('analyzing');
        setErrorMessage('');

        try {
            // 1. Analyze Vibe
            // We use the search query as the "description" to map vibes to notes
            const analysis = await analyzeVibe(description, fragranceName, knownNotes);

            if (!analysis.success || !analysis.data) {
                throw new Error(analysis.error || 'Analysis failed');
            }

            // 2. Save to Collection
            setStatus('saving');
            const saveResult = await saveFragranceToCollection(
                fragranceName,
                description,
                analysis.data.notes
            );

            if (!saveResult.success) {
                throw new Error(saveResult.error || 'Save failed');
            }

            setStatus('success');

            // Reset after 3 seconds so they can see it's done but logic is ready again if needed
            setTimeout(() => setStatus('idle'), 3000);

        } catch (err: any) {
            console.error('Quick Add Error:', err);
            setStatus('error');
            setErrorMessage(err.message || 'Failed');
            setTimeout(() => setStatus('idle'), 3000);
        }
    };

    return (
        <div className="relative">
            <button
                onClick={handleQuickAdd}
                disabled={status !== 'idle'}
                className={`
          flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all
          ${status === 'success' ? 'bg-green-500/20 text-green-300 ring-1 ring-green-500/50' :
                        status === 'error' ? 'bg-red-500/20 text-red-300 ring-1 ring-red-500/50' :
                            'bg-white/5 hover:bg-white/10 text-white border border-white/10 hover:border-indigo-500/50'
                    }
        `}
            >
                <AnimatePresence mode="wait">
                    {status === 'idle' && (
                        <motion.div
                            key="idle"
                            initial={{ opacity: 0, scale: 0.5 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.5 }}
                            className="flex items-center gap-2"
                        >
                            <Plus className="h-4 w-4" />
                            <span>I Own This</span>
                        </motion.div>
                    )}

                    {(status === 'analyzing' || status === 'saving') && (
                        <motion.div
                            key="loading"
                            initial={{ opacity: 0, scale: 0.5 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.5 }}
                            className="flex items-center gap-2"
                        >
                            <Loader2 className="h-4 w-4 animate-spin" />
                            <span>{status === 'analyzing' ? 'Analyzing...' : 'Saving...'}</span>
                        </motion.div>
                    )}

                    {status === 'success' && (
                        <motion.div
                            key="success"
                            initial={{ opacity: 0, scale: 0.5 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.5 }}
                            className="flex items-center gap-2"
                        >
                            <Check className="h-4 w-4" />
                            <span>Added</span>
                        </motion.div>
                    )}

                    {status === 'error' && (
                        <motion.div
                            key="error"
                            initial={{ opacity: 0, scale: 0.5 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.5 }}
                            className="flex items-center gap-2"
                        >
                            <AlertCircle className="h-4 w-4" />
                            <span>Error</span>
                        </motion.div>
                    )}
                </AnimatePresence>
            </button>

            {/* Error Tooltip */}
            {status === 'error' && errorMessage && (
                <div className="absolute top-full mt-2 left-0 right-0 z-10 bg-black/90 text-red-300 text-xs p-2 rounded border border-red-500/20 text-center">
                    {errorMessage}
                </div>
            )}
        </div>
    );
}
