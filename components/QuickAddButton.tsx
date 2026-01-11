'use client';

import { useState } from 'react';
import { analyzeVibe } from '@/app/actions/analyze';
import { saveFragranceToCollection } from '@/app/actions/collection';
import { Check, Plus, Loader2, AlertCircle, Save } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface Props {
    fragranceName: string;
    description: string;
    knownNotes: string[];
}

export function QuickAddButton({ fragranceName, description, knownNotes }: Props) {
    const [status, setStatus] = useState<'idle' | 'analyzing' | 'saving' | 'success' | 'error'>('idle');
    const [errorMessage, setErrorMessage] = useState('');
    const [showRating, setShowRating] = useState(false);
    const [rating, setRating] = useState(7);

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
                analysis.data.notes,
                rating
            );

            if (!saveResult.success) {
                throw new Error(saveResult.error || 'Save failed');
            }

            setStatus('success');

            // Force refresh after a short delay so they can see success
            setTimeout(() => {
                window.location.reload();
            }, 1000);

        } catch (err: any) {
            console.error('Quick Add Error:', err);
            setStatus('error');
            setErrorMessage(err.message || 'Failed');
            setTimeout(() => setStatus('idle'), 3000);
        }
    };

    return (
        <div className="relative w-full">
            <AnimatePresence mode="wait">
                {!showRating ? (
                    <motion.button
                        key="initial-button"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        onClick={() => setShowRating(true)}
                        disabled={status !== 'idle'}
                        className="flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all bg-white/5 hover:bg-white/10 text-white border border-white/10 hover:border-indigo-500/50"
                    >
                        <Plus className="h-4 w-4" />
                        <span>I Own This</span>
                    </motion.button>
                ) : (
                    <motion.div
                        key="rating-ui"
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="bg-black/40 backdrop-blur-sm border border-white/10 rounded-xl p-4 space-y-4 w-full min-w-[240px]"
                    >
                        <div className="space-y-2">
                            <label className="block text-xs font-medium text-muted-foreground">Rate this fragrance (1-10)</label>
                            <input
                                type="range"
                                min="1"
                                max="10"
                                value={rating}
                                onChange={(e) => setRating(Number(e.target.value))}
                                className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                            />
                            <div className="flex justify-between text-[10px] text-muted-foreground px-0.5">
                                <span>Dislike (1)</span>
                                <span className="text-white font-bold">{rating}</span>
                                <span>Love (10)</span>
                            </div>
                        </div>

                        <button
                            onClick={handleQuickAdd}
                            disabled={status !== 'idle' && status !== 'error'}
                            className={`
                                w-full flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-medium transition-all
                                ${status === 'success' ? 'bg-green-500/20 text-green-300 border border-green-500/50' :
                                    status === 'error' ? 'bg-red-500/20 text-red-300 border border-red-500/50' :
                                        'bg-indigo-600/20 hover:bg-indigo-600/40 text-indigo-300 border border-indigo-500/50'
                                }
                            `}
                        >
                            <AnimatePresence mode="wait">
                                {status === 'idle' && (
                                    <motion.div key="idle" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex items-center gap-2">
                                        <Save className="h-4 w-4" />
                                        <span>Save to Collection</span>
                                    </motion.div>
                                )}
                                {(status === 'analyzing' || status === 'saving') && (
                                    <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex items-center gap-2">
                                        <Loader2 className="h-4 w-4 animate-spin" />
                                        <span>{status === 'analyzing' ? 'Analyzing...' : 'Saving...'}</span>
                                    </motion.div>
                                )}
                                {status === 'success' && (
                                    <motion.div key="success" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex items-center gap-2">
                                        <Check className="h-4 w-4" />
                                        <span>Added!</span>
                                    </motion.div>
                                )}
                                {status === 'error' && (
                                    <motion.div key="error" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex items-center gap-2">
                                        <AlertCircle className="h-4 w-4" />
                                        <span>Try Again</span>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </button>

                        {status === 'error' && errorMessage && (
                            <p className="text-[10px] text-red-400 text-center mt-1">{errorMessage}</p>
                        )}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
