'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

interface NoteMapping {
    note: string;
    keyword: string;
    confidence: number;
}

const MAX_NAME_LENGTH = 200;
const MAX_DESCRIPTION_LENGTH = 500;

export async function saveFragranceToCollection(
    fragranceName: string,
    description: string,
    notes: NoteMapping[],
    rating: number = 10
) {
    const supabase = await createClient();

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
        return { success: false, error: 'Unauthorized' };
    }

    const safeName = fragranceName.slice(0, MAX_NAME_LENGTH).trim();
    const safeDescription = description.slice(0, MAX_DESCRIPTION_LENGTH).trim();
    const safeRating = Math.min(10, Math.max(1, Math.round(rating)));
    const safeNotes = notes.slice(0, 20).map(n => ({
        note: n.note.slice(0, 100),
        keyword: n.keyword.slice(0, 100),
        confidence: Math.min(1, Math.max(0, n.confidence)),
    }));

    if (!safeName) {
        return { success: false, error: 'Fragrance name is required' };
    }

    try {
        const { data: profile } = await supabase
            .from('profiles')
            .select('id')
            .eq('id', user.id)
            .maybeSingle();

        if (!profile) {
            const { error: profileError } = await supabase
                .from('profiles')
                .insert({ id: user.id, username: user.email?.split('@')[0] });

            if (profileError) {
                throw new Error('Failed to initialize user profile');
            }
        }

        let fragranceId: string;

        const { data: existingFrag } = await supabase
            .from('fragrances')
            .select('id')
            .ilike('name', safeName)
            .maybeSingle();

        if (existingFrag) {
            fragranceId = existingFrag.id;
        } else {
            const { data: newFrag, error: fragError } = await supabase
                .from('fragrances')
                .insert({ name: safeName, brand: 'Unknown' })
                .select('id')
                .single();

            if (fragError) {
                throw new Error('Failed to create fragrance entry');
            }
            fragranceId = newFrag.id;
        }

        const { error: collectError } = await supabase
            .from('user_collection')
            .upsert({
                user_id: user.id,
                fragrance_id: fragranceId,
                user_description: safeDescription,
                user_vibe_tags: safeNotes.map(n => n.keyword),
                rating: safeRating
            }, { onConflict: 'user_id, fragrance_id' });

        if (collectError) {
            throw new Error('Failed to save to collection');
        }

        const ratingWeight = Math.max(0.1, safeRating / 10);

        const vibeMapUpdates = safeNotes.map(item => ({
            user_id: user.id,
            keyword: item.keyword.toLowerCase(),
            note_name: item.note.toLowerCase(),
            correlation_score: item.confidence * ratingWeight,
        }));

        await supabase
            .from('personal_vibe_map')
            .insert(vibeMapUpdates);

        revalidatePath('/dashboard');
        return { success: true };

    } catch (error: any) {
        console.error('Save error:', error);
        return { success: false, error: error.message || 'Failed to save to collection' };
    }
}

export async function deleteFromCollection(collectionId: string) {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { success: false, error: 'Unauthorized' };

    if (!collectionId || typeof collectionId !== 'string') {
        return { success: false, error: 'Invalid collection ID' };
    }

    try {
        const { error } = await supabase
            .from('user_collection')
            .delete()
            .eq('id', collectionId)
            .eq('user_id', user.id);

        if (error) throw error;

        revalidatePath('/dashboard');
        return { success: true };
    } catch (error: any) {
        console.error('Delete error:', error);
        return { success: false, error: 'Failed to remove item.' };
    }
}
