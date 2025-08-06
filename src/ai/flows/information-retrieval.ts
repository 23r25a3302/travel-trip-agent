'use server';

/**
 * @fileOverview Retrieves travel information using the Tavily API based on user input.
 *
 * - getTravelInfo - A function that retrieves travel information.
 * - TravelInfoInput - The input type for the getTravelInfo function.
 * - TravelInfoOutput - The return type for the getTravelInfo function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const TravelInfoInputSchema = z.object({
  destination: z.string().describe('The destination city or region.'),
  interests: z
    .string()
    .describe(
      'Specific interests like historical sites, food, culture, or nature.'
    ),
  budget: z
    .string()
    .describe(
      'Budget constraints such as low budget, luxury, or mid-range. Defaults to mid-range if unspecified.'
    ),
});
export type TravelInfoInput = z.infer<typeof TravelInfoInputSchema>;

const TravelInfoOutputSchema = z.object({
  travelInfo: z
    .string()
    .describe(
      'A summary of travel information, including attractions, food spots, and activities, tailored to the specified destination, interests, and budget.'
    ),
});
export type TravelInfoOutput = z.infer<typeof TravelInfoOutputSchema>;

export async function getTravelInfo(
  input: TravelInfoInput
): Promise<TravelInfoOutput> {
  return getTravelInfoFlow(input);
}

const getTravelInfoPrompt = ai.definePrompt({
  name: 'getTravelInfoPrompt',
  input: {schema: TravelInfoInputSchema},
  output: {schema: TravelInfoOutputSchema},
  prompt: `You are a travel assistant. Use the Tavily API to find travel information based on the user's destination, interests, and budget.

Destination: {{{destination}}}
Interests: {{{interests}}}
Budget: {{{budget}}}

Return a summary of travel information tailored to the specified destination, interests, and budget.
`,
});


const getTravelInfoFlow = ai.defineFlow(
  {
    name: 'getTravelInfoFlow',
    inputSchema: TravelInfoInputSchema,
    outputSchema: TravelInfoOutputSchema,
  },
  async input => {
    const {output} = await getTravelInfoPrompt(input);
    return output!;
  }
);
