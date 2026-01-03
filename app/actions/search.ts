'use server';

import { createClient } from '@/lib/supabase/client';
import { google } from '@ai-sdk/google';
import { generateObject } from 'ai';
import { z } from 'zod';

const SearchResultSchema = z.object({
    results: z.array(z.object({
        name: z.string(),
        brand: z.string(),
        type: z.string().describe('Concentration e.g. "Eau de Parfum", "Eau de Toilette", "Parfum"'),
        imageUrl: z.string().optional().describe('A plausible URL for the image if known, or leave empty'),
    })),
});

export async function searchFragrances(query: string) {
    if (!query || query.length < 3) return { results: [] };

    try {
        // 1. Search Local DB First (Supabase)
        // Note: Since we are in a server action, we need to create a client with cookies or just a simple client if using anon key?
        // Actually typically in server actions you use createServerClient but for now let's skip the complex cookie handling and just rely on the fallback 
        // or use a simple fetch if needed. 
        // Ideally we pass the user Auth to search *their* stuff, but this is a global search.
        // For MVP, let's look at the "fragrances" table.
        // TODO: Connect this to real DB search once we have data.

        // 2. AI Fallback (The "Smart Autocomplete")
        // We use Gemini to hallucinate the most likely list of real products matching the string.
        const prompt = `
      User is searching for a fragrance: "${query}".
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
                // Since LLM can't browse real URLs easily without search tool, we use a placeholder or the hallucinated one if reliable (it's not).
                imageUrl: null as string | null | undefined
            }))
        };

    } catch (error) {
        console.error('Search error:', error);
        return { results: [] };
    }
}
