'use server';

/**
 * @fileOverview Generates a mini-itinerary for a given destination based on user interests and budget.
 *
 * - generateItinerary - A function that generates the itinerary.
 * - GenerateItineraryInput - The input type for the generateItinerary function.
 * - GenerateItineraryOutput - The return type for the generateItinerary function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import {searchTavily} from '@/services/tavily';

const GenerateItineraryInputSchema = z.object({
  destination: z.string().describe('The destination city for the itinerary.'),
  interests: z.string().describe('The interests of the user (e.g., historical sites, food).'),
  budget: z.string().describe('The budget constraints of the user (e.g., low budget, luxury).'),
  days: z.string().describe('The number of days for the itinerary.'),
});
export type GenerateItineraryInput = z.infer<typeof GenerateItineraryInputSchema>;

const GenerateItineraryOutputSchema = z.object({
  itinerary: z.string().describe('The generated itinerary in a readable format.'),
});
export type GenerateItineraryOutput = z.infer<typeof GenerateItineraryOutputSchema>;

export async function generateItinerary(input: GenerateItineraryInput): Promise<GenerateItineraryOutput> {
  return generateItineraryFlow(input);
}


const itineraryPrompt = ai.definePrompt({
  name: 'itineraryPrompt',
  input: {schema: GenerateItineraryInputSchema},
  output: {schema: GenerateItineraryOutputSchema},
  tools: [searchTavily],
  prompt: `You are a travel agent specializing in creating mini-itineraries.

  Based on the user's destination, interests, and budget, create a {{days}}-day itinerary.
  Use the searchTavily tool to get information about the destination.

  Destination: {{{destination}}}
  Interests: {{{interests}}}
  Budget: {{{budget}}}

  Format the itinerary as a markdown list.
  - Start with a main title for the whole itinerary.
  - Each day should start with "Day X:".
  - For each item in a day, provide a suggested time (e.g., 9:00 AM -).
  - Add a short description for each location.
  - If an item is a title for a sub-section of the day (like "Morning Activities"), enclose it in double asterisks, like **Morning Activities**.
  - Do not use any quotation marks in the output.
  `,
});

const generateItineraryFlow = ai.defineFlow(
  {
    name: 'generateItineraryFlow',
    inputSchema: GenerateItineraryInputSchema,
    outputSchema: GenerateItineraryOutputSchema,
  },
  async input => {
    const {output} = await itineraryPrompt(input);
    return output!;
  }
);
