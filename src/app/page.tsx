'use client';

import { useRouter } from 'next/navigation';
import { ItineraryForm } from '@/components/itinerary-form';
import { PlaneIcon } from 'lucide-react';
import type { GenerateItineraryInput } from '@/ai/flows/itinerary-generation';

export default function Home() {
  const router = useRouter();

  const handleGenerate = async (data: GenerateItineraryInput) => {
    const params = new URLSearchParams({
      destination: data.destination,
      interests: data.interests,
      budget: data.budget,
      days: data.days,
    });
    router.push(`/itinerary?${params.toString()}`);
  };

  return (
    <div className="flex min-h-screen w-full flex-col md:flex-row bg-background">
       <div className="flex-1 bg-muted/30 hidden md:flex flex-col items-center justify-center p-10 text-center relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/80 to-accent/80 opacity-90 -skew-y-6"></div>
         <div className="relative z-10">
            <h1 className="text-5xl font-headline font-bold text-primary-foreground shadow-lg">Wanderwise</h1>
            <p className="text-primary-foreground/90 mt-4 max-w-md text-lg">
              Craft your perfect getaway in seconds. Just tell us your destination, interests, and budget.
            </p>
        </div>
      </div>
      <div className="flex flex-col items-center justify-center flex-1 p-6 md:p-8">
        <div className="w-full max-w-md">
          <div className="flex flex-col items-start text-left mb-8">
            <div className="bg-primary p-3 rounded-xl mb-4 text-primary-foreground">
              <PlaneIcon className="h-8 w-8" />
            </div>
            <h1 className="text-4xl font-headline font-bold">Let's plan!</h1>
            <p className="text-muted-foreground mt-2">
              Fill out the form to generate your personalized mini-itinerary.
            </p>
          </div>
          <ItineraryForm onSubmit={handleGenerate} isLoading={false} />
        </div>
      </div>
    </div>
  );
}
