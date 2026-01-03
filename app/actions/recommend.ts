'use server';

import { createClient } from '@/lib/supabase/server';
import { google } from '@ai-sdk/google';
import { generateObject } from 'ai';
import { z } from 'zod';

const RecommendationSchema = z.object({
    recommendations: z.array(z.object({
        name: z.string(),
        brand: z.string(),
        reason: z.string().describe('Why this fits the requested vibe and user preferences'),
        key_notes: z.array(z.string()),
        match_score: z.number().describe('0-100 score of how well it matches'),
    })),
});

export async function getRecommendations(vibeQuery: string) {
    console.log('getRecommendations called with:', vibeQuery);
    try {
        const supabase = await createClient();

        // 1. Get User Context
        const { data: { user }, error: authError } = await supabase.auth.getUser();
        if (authError) console.error('Auth Error:', authError);
        if (!user) {
            console.error('User not found in session');
            throw new Error('Unauthorized');
        }
        console.log('User found:', user.id);

        // 2. Fetch User's Personal Vibe Map
        const { data: vibeMap } = await supabase
            .from('personal_vibe_map')
            .select('keyword, note_name, correlation_score')
            .eq('user_id', user.id)
            .order('correlation_score', { ascending: false })
            .limit(50);

        // 3. Fetch User's Existing Collection
        const { data: collection } = await supabase
            .from('user_collection')
            .select('fragrances(name)')
            .eq('user_id', user.id);

        const ownedNames = collection?.map((c: any) => c.fragrances?.name).join(', ') || '';

        // Format Vibe Map for AI Context
        const profileContext = vibeMap?.map((v: { keyword: string; note_name: string }) =>
            `"${v.keyword}" connects to "${v.note_name}"`
        ).join('\n') || 'No personal history yet.';

        // 4. Generate Recommendations via Gemini
        const prompt = `
    User Request: "${vibeQuery}"

    User's Personal "Vibe-to-Note" History (The AI has learned this about the user):
    ${profileContext}

    Usage History (Do NOT recommend these):
    ${ownedNames}

    Task:
    Recommend 3 real-world fragrances that match the user's request.
    IF the user's history contains notes relevant to the request (e.g. user asks for "Dark" and history says "Dark" -> "Oud"), HEAVILY prioritize fragrances with those notes.
    IF history is empty or irrelevant, use general knowledge.
  `;

        const { object } = await generateObject({
            model: google('gemini-2.5-flash'),
            schema: RecommendationSchema,
            prompt: prompt,
        });

        return { success: true, data: object.recommendations };

    } catch (error: any) {
        console.error('Recommendation error:', error);
        return { success: false, error: error.message || 'Failed to generate recommendations' };
    }
}
