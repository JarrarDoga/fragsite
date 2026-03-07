'use client';

import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Trash2, Loader2, AlertTriangle, X } from 'lucide-react';
import { deleteFromCollection } from '@/app/actions/collection';
import { motion, AnimatePresence } from 'framer-motion';

export function DeleteButton({ collectionId, fragranceName }: { collectionId: string, fragranceName: string }) {
    const [isDeleting, setIsDeleting] = useState(false);
    const [isOpen, setIsOpen] = useState(false);
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
        return () => setMounted(false);
    }, []);

    const handleDelete = async () => {
        setIsDeleting(true);
        const res = await deleteFromCollection(collectionId);
        if (!res.success) {
            alert(res.error);
            setIsDeleting(false);
        } else {
            setIsOpen(false);
        }
    };

    return (
        <>
            <button
                onClick={() => setIsOpen(true)}
                disabled={isDeleting}
                className="p-2 bg-red-500/10 hover:bg-red-500/30 text-red-400 rounded-full transition-colors"
                title="Remove from collection"
            >
                <Trash2 className="h-4 w-4" strokeWidth={1.5} />
            </button>

            {mounted && isOpen && createPortal(
                <AnimatePresence>
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setIsOpen(false)}
                            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                        />

                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 10 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 10 }}
                            className="glass-card w-full max-w-md p-6 relative z-10 border-red-500/20 shadow-2xl"
                        >
                            <button
                                onClick={() => setIsOpen(false)}
                                className="absolute top-4 right-4 text-muted-foreground hover:text-foreground transition-colors"
                            >
                                <X className="h-5 w-5" strokeWidth={1.5} />
                            </button>

                            <div className="flex flex-col items-center text-center space-y-4">
                                <div className="h-12 w-12 rounded-full bg-red-500/20 flex items-center justify-center text-red-500">
                                    <AlertTriangle className="h-6 w-6" strokeWidth={1.5} />
                                </div>

                                <div className="space-y-2">
                                    <h3 className="font-serif text-xl text-foreground">Remove Fragrance?</h3>
                                    <p className="text-muted-foreground">
                                        Are you sure you want to remove <span className="text-foreground font-medium">&ldquo;{fragranceName}&rdquo;</span> from your collection? This action cannot be undone.
                                    </p>
                                </div>

                                <div className="flex items-center gap-3 w-full pt-4">
                                    <button
                                        onClick={() => setIsOpen(false)}
                                        className="flex-1 px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-foreground transition-colors font-medium border border-border"
                                        disabled={isDeleting}
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        onClick={handleDelete}
                                        disabled={isDeleting}
                                        className="flex-1 px-4 py-2 rounded-lg bg-red-600 hover:bg-red-500 text-white transition-colors font-medium flex items-center justify-center gap-2"
                                    >
                                        {isDeleting ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Delete'}
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                </AnimatePresence>,
                document.body
            )}
        </>
    );
}
