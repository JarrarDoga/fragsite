'use server';

import { google } from '@ai-sdk/google';
import { generateObject } from 'ai';
import { z } from 'zod';

const VibeSchema = z.object({
    notes: z.array(z.object({
        note: z.string().describe('The name of the fragrance note, e.g. "Sandalwood", "Bergamot"'),
        keyword: z.string().describe('The specific keyword from the user description that maps to this note'),
        confidence: z.number().min(0).max(1).describe('Confidence score from 0 to 1 that this note represents the keyword'),
    })),
    summary: z.string().describe('A short explanation of why these notes match the vibe'),
});

export async function analyzeVibe(description: string, fragranceName: string, knownNotes: string[] = []) {
    console.log('analyzeVibe called:', { description, fragranceName, apiKeyPresent: !!process.env.GOOGLE_GENERATIVE_AI_API_KEY });
    try {
        const prompt = `
      You are an expert perfumer and olfactory psychologist.
      
      Context:
      User owns the fragrance: "${fragranceName}".
      ${knownNotes.length > 0 ? `Known notes in this fragrance: ${knownNotes.join(', ')}.` : ''}
      
      User Description of the Vibe: "${description}"
      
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
