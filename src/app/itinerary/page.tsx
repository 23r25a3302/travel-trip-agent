'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { ItineraryDisplay } from '@/components/itinerary-display';
import { handleGenerateItinerary } from '@/app/actions';
import type { ItineraryResult } from '@/app/actions';
import type { GenerateItineraryInput } from '@/ai/flows/itinerary-generation';
import { PlaneIcon } from 'lucide-react';
import Link from 'next/link';

function ItineraryGenerator() {
  const searchParams = useSearchParams();
  const [result, setResult] = useState<ItineraryResult | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const destination = searchParams.get('destination');
    const interests = searchParams.get('interests');
    const budget = searchParams.get('budget');
    const days = searchParams.get('days');

    if (destination && interests && budget && (days === '1' || days === '2')) {
      const data: GenerateItineraryInput = {
        destination,
        interests,
        budget,
        days,
      };

      const generate = async () => {
        setIsLoading(true);
        const response = await handleGenerateItinerary(data);
        setResult(response);
        setIsLoading(false);
      };
      generate();
    } else {
        // Handle case where params are missing or invalid
        setResult({error: "Invalid or missing parameters. Please start over."});
        setIsLoading(false);
    }
  }, [searchParams]);

  return (
     <main className="flex-1 p-6 md:p-8 overflow-y-auto bg-background">
       <div className="flex items-center gap-3 mb-8">
         <Link href="/" className="bg-primary p-2 rounded-lg">
           <PlaneIcon className="text-primary-foreground h-6 w-6" />
         </Link>
         <h1 className="text-3xl font-headline font-bold">Your Itinerary</h1>
       </div>
       <ItineraryDisplay result={result} isLoading={isLoading} />
     </main>
  );
}


export default function ItineraryPage() {
    return (
        <Suspense fallback={<div>Loading...</div>}>
            <ItineraryGenerator />
        </Suspense>
    )
}
