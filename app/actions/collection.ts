'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

interface NoteMapping {
    note: string;
    keyword: string;
    confidence: number;
}

export async function saveFragranceToCollection(
    fragranceName: string,
    description: string,
    notes: NoteMapping[],
    rating: number = 10 // Default to 10 if not provided (e.g. quick add)
) {
    const supabase = await createClient();

    // 1. Get User
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
        return { success: false, error: 'Unauthorized' };
    }

    try {
        // 1.5 Ensure Profile Exists (Lazy Creation)
        // Since we didn't set up a trigger on signup, we do it here to avoid FK errors
        const { data: profile } = await supabase
            .from('profiles')
            .select('id')
            .eq('id', user.id)
            .maybeSingle();

        if (!profile) {
            console.log('Profile missing, creating one for:', user.id);
            const { error: profileError } = await supabase
                .from('profiles')
                .insert({ id: user.id, username: user.email?.split('@')[0] });

            if (profileError) {
                console.error('Failed to create profile:', profileError);
                throw new Error('Failed to initialize user profile');
            }
        }

        // 2. Ensure Fragrance Exists
        let fragranceId: string;

        // Check if exists (case-insensitive)
        const { data: existingFrag } = await supabase
            .from('fragrances')
            .select('id')
            .ilike('name', fragranceName)
            .maybeSingle();

        if (existingFrag) {
            fragranceId = existingFrag.id;
        } else {
            // Create new fragrance
            const { data: newFrag, error: fragError } = await supabase
                .from('fragrances')
                .insert({ name: fragranceName, brand: 'Unknown' }) // In future could use AI to guess brand
                .select('id')
                .single();

            if (fragError) {
                console.error('Fragrance creation error:', fragError);
                throw new Error('Failed to create fragrance entry');
            }
            fragranceId = newFrag.id;
        }

        // 3. Add to User Collection
        const { error: collectError } = await supabase
            .from('user_collection')
            .upsert({
                user_id: user.id,
                fragrance_id: fragranceId,
                user_description: description,
                user_vibe_tags: notes.map(n => n.keyword),
                rating: rating
            }, { onConflict: 'user_id, fragrance_id' });

        if (collectError) {
            console.error('Collection insert error:', collectError);
            throw new Error(`Collection error: ${collectError.message} - ${collectError.details}`);
        }

        // 4. Update Personal Vibe Map
        // Weight the correlation by the user's rating (1-10)
        // A 10/10 rating gives full confidence. A 1/10 rating gives 10% confidence.
        const ratingWeight = Math.max(0.1, rating / 10);

        const vibeMapUpdates = notes.map(item => ({
            user_id: user.id,
            keyword: item.keyword.toLowerCase(),
            note_name: item.note.toLowerCase(),
            correlation_score: item.confidence * ratingWeight,
        }));

        const { error: vibeError } = await supabase
            .from('personal_vibe_map')
            .insert(vibeMapUpdates);

        if (vibeError) {
            console.error('Vibe map error:', vibeError);
            // Don't fail the whole request just for this, but log it
        }

        revalidatePath('/dashboard');
        return { success: true };

    } catch (error: any) {
        console.error('Server Action Save Error:', error);
        return { success: false, error: error.message || 'Failed to save to collection' };
    }
}

export async function deleteFromCollection(collectionId: string) {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return { success: false, error: 'Unauthorized' };

    try {
        const { error } = await supabase
            .from('user_collection')
            .delete()
            .eq('id', collectionId)
            .eq('user_id', user.id); // Extra safety check

        if (error) throw error;

        revalidatePath('/dashboard');
        return { success: true };
    } catch (error: any) {
        console.error('Delete error:', error);
        return { success: false, error: 'Failed to remove item.' };
    }
}
