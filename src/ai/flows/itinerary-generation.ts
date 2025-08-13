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

const ItineraryItemSchema = z.object({
    time: z.string().optional().describe('The suggested time for the activity, e.g., "9:00 AM".'),
    activity: z.string().describe('The name of the activity or place, e.g., "Eiffel Tower".'),
    description: z.string().describe('A short description of the activity or place.'),
    location: z.string().optional().describe('The address or name of the location for map linking, e.g., "Champ de Mars, 5 Avenue Anatole France, 75007 Paris, France".'),
    cost: z.string().optional().describe('An estimated cost for the activity, e.g., "$25" or "Free".'),
    isTitle: z.boolean().optional().describe('Set to true if this item is a section title like "Morning" or "Afternoon".')
});

const DayItinerarySchema = z.object({
    day: z.number().describe('The day number, e.g., 1.'),
    title: z.string().describe('A creative title for the day, e.g., "A Day of Art and History".'),
    items: z.array(ItineraryItemSchema).describe('A list of itinerary items for the day.')
});

const GenerateItineraryOutputSchema = z.object({
  title: z.string().describe("The main title for the entire itinerary, e.g., 'An Unforgettable Trip to Paris'."),
  itinerary: z.array(DayItinerarySchema).describe('An array of day-by-day itinerary plans.'),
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
  Use the searchTavily tool to get information about the destination. For each itinerary item that is a specific place, include a 'location' field with a queryable address or name for a map.
  Also include an estimated 'cost' for each activity where applicable, keeping the user's budget in mind.

  Destination: {{{destination}}}
  Interests: {{{interests}}}
  Budget: {{{budget}}}

  Return the output in the format defined by the output schema. Do not use markdown.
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
