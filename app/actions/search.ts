'use server';

import { google } from '@ai-sdk/google';
import { generateObject } from 'ai';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { rateLimit } from '@/lib/rate-limit';

const SearchResultSchema = z.object({
    results: z.array(z.object({
        name: z.string(),
        brand: z.string(),
        type: z.string().describe('Concentration e.g. "Eau de Parfum", "Eau de Toilette", "Parfum"'),
        imageUrl: z.string().optional().describe('A plausible URL for the image if known, or leave empty'),
    })),
});

const MAX_QUERY_LENGTH = 200;

export async function searchFragrances(query: string) {
    if (!query || query.length < 3) return { results: [] };

    try {
        const supabase = await createClient();
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return { results: [] };

        const { allowed } = rateLimit(`search:${user.id}`, 30, 60_000);
        if (!allowed) return { results: [] };

        const safeQuery = query.slice(0, MAX_QUERY_LENGTH).trim();

        const prompt = `
      User is searching for a fragrance: "${safeQuery}".
      Return a list of 5 real-world exist fragrances that match this query.
      Include distinct versions (Flankers) if applicable (e.g. if query is "Sauvage", return EDT, EDP, Parfum, Elixir).
      For "imageUrl", return null.
    `;

        const { object } = await generateObject({
            model: google('gemini-1.5-flash'),
            schema: SearchResultSchema,
            prompt: prompt,
        });

        return {
            results: object.results.map(r => ({
                ...r,
                imageUrl: null as string | null | undefined
            }))
        };

    } catch (error) {
        console.error('Search error:', error);
        return { results: [] };
    }
}
