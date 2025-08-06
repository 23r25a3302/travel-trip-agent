import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const TavilySearchInputSchema = z.object({
  query: z.string().describe('The search query.'),
});

const TavilySearchResultSchema = z.object({
  title: z.string(),
  url: z.string().url(),
  content: z.string(),
  score: z.number(),
  raw_content: z.string().optional(),
});

export type TavilySearchResults = z.infer<typeof TavilySearchResultSchema>[];

const TavilySearchResponseSchema = z.object({
  results: z.array(TavilySearchResultSchema),
});

export const searchTavily = ai.defineTool(
  {
    name: 'searchTavily',
    description:
      'Performs a web search using the Tavily API to find relevant information.',
    inputSchema: TavilySearchInputSchema,
    outputSchema: z.array(TavilySearchResultSchema),
  },
  async input => {
    const apiKey = process.env.TAVILY_API_KEY;
    if (!apiKey) {
      throw new Error(
        'Tavily API key is not set. Please set the TAVILY_API_KEY environment variable.'
      );
    }

    const response = await fetch('https://api.tavily.com/search', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        api_key: apiKey,
        query: input.query,
        search_depth: 'basic',
        include_answer: false,
        max_results: 5,
      }),
    });

    if (!response.ok) {
      throw new Error(`Tavily API request failed with status ${response.status}`);
    }

    const data = await response.json();
    const parsed = TavilySearchResponseSchema.parse(data);
    return parsed.results;
  }
);
