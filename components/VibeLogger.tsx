'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { analyzeVibe } from '@/app/actions/analyze';
import { saveFragranceToCollection } from '@/app/actions/collection';
import { createClient } from '@/lib/supabase/client';
import { Loader2, Sparkles, Save } from 'lucide-react';

interface NoteMapping {
    note: string;
    keyword: string;
    confidence: number;
}

export function VibeLogger() {
    const [fragranceName, setFragranceName] = useState('');
    const [description, setDescription] = useState('');
    const [rating, setRating] = useState(7); // Default to 7
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [saveSuccess, setSaveSuccess] = useState(false);
    const [result, setResult] = useState<{ notes: NoteMapping[], summary: string } | null>(null);

    const supabase = createClient();

    const handleAnalyze = async () => {
        if (!fragranceName || !description) return;

        setIsAnalyzing(true);
        setResult(null);
        setSaveSuccess(false);

        const response = await analyzeVibe(description, fragranceName);

        if (response.success && response.data) {
            setResult(response.data);
        }

        setIsAnalyzing(false);
    };

    const handleSave = async () => {
        if (!result || !fragranceName) return;
        setIsSaving(true);

        const response = await saveFragranceToCollection(fragranceName, description, result.notes, rating);

        if (response.success) {
            setSaveSuccess(true);
            setTimeout(() => window.location.reload(), 1500);
        } else {
            console.error('Save failed:', response.error);
            alert(`Failed to save: ${response.error}`);
        }

        setIsSaving(false);
    };

    return (
        <div className="w-full max-w-2xl mx-auto space-y-8">
            <div className="glass-card space-y-6">
                <h2 className="text-2xl font-bold text-center bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-pink-400">
                    Capture the Vibe
                </h2>

                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-muted-foreground mb-1">Fragrance Name</label>
                        <input
                            type="text"
                            placeholder="e.g. Dior Sauvage"
                            className="w-full bg-background/50 border border-input rounded-lg px-4 py-3 focus:ring-2 focus:ring-primary outline-none transition-all"
                            value={fragranceName}
                            onChange={(e) => setFragranceName(e.target.value)}
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-muted-foreground mb-1">How does it make you feel?</label>
                        <textarea
                            placeholder="e.g. It smells like a mysterious forest after rain..."
                            className="w-full bg-background/50 border border-input rounded-lg px-4 py-3 h-32 focus:ring-2 focus:ring-primary outline-none transition-all resize-none"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                        />
                    </div>

                    <button
                        onClick={handleAnalyze}
                        disabled={isAnalyzing || !fragranceName || !description}
                        className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-medium py-3 rounded-lg flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed group"
                    >
                        {isAnalyzing ? (
                            <Loader2 className="h-5 w-5 animate-spin" />
                        ) : (
                            <>
                                <Sparkles className="h-5 w-5 group-hover:animate-pulse" />
                                Analyze Vibe
                            </>
                        )}
                    </button>
                </div>
            </div>

            <AnimatePresence>
                {result && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        className="glass-card border-purple-500/30"
                    >
                        <div className="flex items-center gap-2 mb-4">
                            <div className="h-2 w-2 rounded-full bg-green-400 animate-pulse" />
                            <h3 className="text-lg font-semibold text-foreground">AI Analysis</h3>
                        </div>

                        <p className="text-muted-foreground mb-6 italic">"{result.summary}"</p>

                        <div className="space-y-3 mb-6">
                            {result.notes.map((item, idx) => (
                                <div key={idx} className="flex items-center justify-between p-3 rounded-lg bg-white/5 border border-white/5 hover:border-purple-500/30 transition-colors">
                                    <div className="flex flex-col">
                                        <span className="text-sm text-purple-300 font-medium">"{item.keyword}"</span>
                                        <span className="text-xs text-muted-foreground">mapped to</span>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <span className="text-lg font-bold text-foreground">{item.note}</span>
                                        <div className="h-1.5 w-16 bg-white/10 rounded-full overflow-hidden">
                                            <div
                                                className="h-full bg-gradient-to-r from-purple-500 to-indigo-500"
                                                style={{ width: `${item.confidence * 100}%` }}
                                            />
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="mb-6 space-y-2">
                            <label className="block text-sm font-medium text-muted-foreground">Rate this fragrance (1-10)</label>
                            <input
                                type="range"
                                min="1"
                                max="10"
                                value={rating}
                                onChange={(e) => setRating(Number(e.target.value))}
                                className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer accent-purple-500"
                            />
                            <div className="flex justify-between text-xs text-muted-foreground px-1">
                                <span>Dislike (1)</span>
                                <span className="text-white font-bold">{rating}</span>
                                <span>Love (10)</span>
                            </div>
                        </div>

                        <button
                            onClick={handleSave}
                            disabled={isSaving || saveSuccess}
                            className="w-full border border-purple-500/50 hover:bg-purple-500/10 text-purple-300 font-medium py-2 rounded-lg transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                        >
                            {isSaving ? (
                                'Saving...'
                            ) : saveSuccess ? (
                                'Saved to Collection!'
                            ) : (
                                <>
                                    <Save className="h-4 w-4" />
                                    Save to Collection
                                </>
                            )}
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
