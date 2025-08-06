'use server';

import { generateItinerary, type GenerateItineraryInput, type GenerateItineraryOutput } from '@/ai/flows/itinerary-generation';
import { z } from 'zod';

const FormSchema = z.object({
  destination: z.string().min(1, 'Destination is required.'),
  interests: z.string().min(1, 'Interests are required.'),
  budget: z.string(),
  days: z.string().min(1, 'Number of days is required.'),
});

export type ItineraryResult = GenerateItineraryOutput | {
  error: string;
};

export async function handleGenerateItinerary(data: GenerateItineraryInput): Promise<ItineraryResult> {
  const validation = FormSchema.safeParse(data);
  if (!validation.success) {
    // This should ideally not be hit if client-side validation is working
    const errorMessage = validation.error.errors.map(e => e.message).join(', ');
    return { error: `Invalid input: ${errorMessage}` };
  }

  try {
    const output = await generateItinerary(validation.data);
    return output;
  } catch (e) {
    console.error('Itinerary generation failed:', e);
    // Provide a user-friendly error message
    return { error: 'Failed to generate itinerary. The AI model might be busy. Please try again in a moment.' };
  }
}
