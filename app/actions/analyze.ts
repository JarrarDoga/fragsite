'use server';

import { google } from '@ai-sdk/google';
import { generateObject } from 'ai';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { rateLimit } from '@/lib/rate-limit';

const VibeSchema = z.object({
    notes: z.array(z.object({
        note: z.string().describe('The name of the fragrance note, e.g. "Sandalwood", "Bergamot"'),
        keyword: z.string().describe('The specific keyword from the user description that maps to this note'),
        confidence: z.number().min(0).max(1).describe('Confidence score from 0 to 1 that this note represents the keyword'),
    })),
    summary: z.string().describe('A short explanation of why these notes match the vibe'),
});

const MAX_DESCRIPTION_LENGTH = 500;
const MAX_NAME_LENGTH = 200;

export async function analyzeVibe(description: string, fragranceName: string, knownNotes: string[] = []) {
    try {
        const supabase = await createClient();
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return { success: false, error: 'Unauthorized' };

        const { allowed } = rateLimit(`analyze:${user.id}`, 20, 60_000);
        if (!allowed) return { success: false, error: 'Too many requests. Please wait a moment.' };

        const safeDescription = description.slice(0, MAX_DESCRIPTION_LENGTH).trim();
        const safeName = fragranceName.slice(0, MAX_NAME_LENGTH).trim();
        const safeNotes = knownNotes.slice(0, 20).map(n => n.slice(0, 100));

        if (!safeDescription || !safeName) {
            return { success: false, error: 'Name and description are required' };
        }

        const prompt = `
      You are an expert perfumer and olfactory psychologist.

      Context:
      User owns the fragrance: "${safeName}".
      ${safeNotes.length > 0 ? `Known notes in this fragrance: ${safeNotes.join(', ')}.` : ''}

      User Description of the Vibe: "${safeDescription}"

      Task:
      Analyze the user's description and map the subjective "vibe" keywords to specific olfactory notes that are likely responsible for that impression in this specific fragrance.
      If known notes are provided, prioritize mapping to those. If not, infer likely notes based on the fragrance name and description.

      Example:
      Fragrance: "Dior Sauvage"
      Description: "It feels like a fresh spicy party at night."
      Mapping:
      - "Fresh" -> "Bergamot" (High confidence)
      - "Spicy" -> "Sichuan Pepper" (High confidence)
      - "Party" -> "Ambroxan" (Medium confidence - suggests loud projection)
    `;

        const { object } = await generateObject({
            model: google('gemini-2.5-flash'),
            schema: VibeSchema,
            prompt: prompt,
        });

        return { success: true, data: object };
    } catch (error) {
        console.error('AI Analysis Failed:', error);
        return { success: false, error: 'Failed to analyze vibe' };
    }
}
