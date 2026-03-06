'use server';

import { createClient } from '@/lib/supabase/server';
import { google } from '@ai-sdk/google';
import { generateObject } from 'ai';
import { z } from 'zod';
import { rateLimit } from '@/lib/rate-limit';

const RecommendationSchema = z.object({
    recommendations: z.array(z.object({
        name: z.string(),
        brand: z.string(),
        reason: z.string().describe('Why this fits the requested vibe and user preferences'),
        key_notes: z.array(z.string()),
        match_score: z.number().describe('0-100 score of how well it matches'),
    })),
});

const MAX_QUERY_LENGTH = 300;

export async function getRecommendations(vibeQuery: string) {
    try {
        const supabase = await createClient();

        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return { success: false, error: 'Unauthorized' };

        const { allowed } = rateLimit(`recommend:${user.id}`, 10, 60_000);
        if (!allowed) return { success: false, error: 'Too many requests. Please wait a moment.' };

        const safeQuery = vibeQuery.slice(0, MAX_QUERY_LENGTH).trim();
        if (!safeQuery) return { success: false, error: 'Please describe a vibe' };

        const { data: vibeMap } = await supabase
            .from('personal_vibe_map')
            .select('keyword, note_name, correlation_score')
            .eq('user_id', user.id)
            .order('correlation_score', { ascending: false })
            .limit(50);

        const { data: collection } = await supabase
            .from('user_collection')
            .select('fragrances(name)')
            .eq('user_id', user.id);

        const ownedNames = collection?.map((c: any) => c.fragrances?.name).join(', ') || '';

        const profileContext = vibeMap?.map((v: { keyword: string; note_name: string }) =>
            `"${v.keyword}" connects to "${v.note_name}"`
        ).join('\n') || 'No personal history yet.';

        const prompt = `
    User Request: "${safeQuery}"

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
        return { success: false, error: 'Failed to generate recommendations' };
    }
}
