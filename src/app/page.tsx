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
      <div className="flex flex-col items-center justify-center flex-1 p-6 md:p-8">
        <div className="w-full max-w-md bg-card p-8 rounded-2xl shadow-2xl border border-primary/10">
          <div className="flex flex-col items-center text-center mb-8">
            <div className="bg-primary p-3 rounded-xl mb-4">
              <PlaneIcon className="text-primary-foreground h-8 w-8" />
            </div>
            <h1 className="text-4xl font-headline font-bold">Wanderwise</h1>
            <p className="text-muted-foreground mt-2">
              Your AI travel assistant for crafting the perfect mini-itinerary.
            </p>
          </div>
          <ItineraryForm onSubmit={handleGenerate} isLoading={false} />
        </div>
        <footer className="py-8 text-center text-muted-foreground text-sm">
          Fill out the form to plan your next adventure.
        </footer>
      </div>
    </div>
  );
}
