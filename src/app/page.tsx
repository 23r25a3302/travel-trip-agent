'use client';

import { useState } from 'react';
import { ItineraryForm } from '@/components/itinerary-form';
import { ItineraryDisplay } from '@/components/itinerary-display';
import { handleGenerateItinerary } from '@/app/actions';
import type { ItineraryResult } from '@/app/actions';
import { PlaneIcon } from 'lucide-react';
import type { GenerateItineraryInput } from '@/ai/flows/itinerary-generation';

export default function Home() {
  const [result, setResult] = useState<ItineraryResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleGenerate = async (data: GenerateItineraryInput) => {
    setIsLoading(true);
    setResult(null);
    const response = await handleGenerateItinerary(data);
    setResult(response);
    setIsLoading(false);
  };

  return (
    <div className="flex min-h-screen w-full flex-col md:flex-row bg-background">
      <aside className="w-full md:w-[380px] lg:w-[420px] shrink-0 bg-card text-card-foreground p-6 md:p-8 flex flex-col gap-8 border-r">
        <div className="flex items-center gap-3">
          <div className="bg-primary p-2 rounded-lg">
            <PlaneIcon className="text-primary-foreground h-6 w-6" />
          </div>
          <h1 className="text-3xl font-headline font-bold">Wanderwise</h1>
        </div>
        <p className="text-muted-foreground">
          Your AI travel assistant. Tell us your destination, interests, and budget, and we&apos;ll craft a mini-itinerary just for you.
        </p>
        <ItineraryForm onSubmit={handleGenerate} isLoading={isLoading} />
      </aside>
      <main className="flex-1 p-6 md:p-8 overflow-y-auto">
        <ItineraryDisplay result={result} isLoading={isLoading} />
      </main>
    </div>
  );
}
