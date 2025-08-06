'use client';

import { useState, useEffect, Suspense, useCallback } from 'react';
import { useSearchParams } from 'next/navigation';
import { ItineraryDisplay } from '@/components/itinerary-display';
import { handleGenerateItinerary } from '@/app/actions';
import type { ItineraryResult } from '@/app/actions';
import type { GenerateItineraryInput } from '@/ai/flows/itinerary-generation';
import { Button } from '@/components/ui/button';
import { RotateCw, Share2, Home } from 'lucide-react';
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';

function ItineraryGenerator() {
  const searchParams = useSearchParams();
  const [result, setResult] = useState<ItineraryResult | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [hasGenerated, setHasGenerated] = useState(false);
  
  const [input, setInput] = useState<GenerateItineraryInput | null>(null);

  const generate = useCallback(async (data: GenerateItineraryInput) => {
    setIsLoading(true);
    if (!hasGenerated) {
        setHasGenerated(true); // Prevents re-fetching on param change
    }
    const response = await handleGenerateItinerary(data);
    setResult(response);
    setIsLoading(false);
  }, [hasGenerated]);

  useEffect(() => {
    const destination = searchParams.get('destination');
    const interests = searchParams.get('interests');
    const budget = searchParams.get('budget');
    const days = searchParams.get('days');

    if (destination && interests && budget && days && !hasGenerated) {
      const data: GenerateItineraryInput = {
        destination,
        interests,
        budget,
        days,
      };
      setInput(data);
      generate(data);
    } else if (!destination || !interests || !budget || !days) {
        setResult({error: "Invalid or missing parameters. Please start over."});
        setIsLoading(false);
    }
  }, [searchParams, hasGenerated, generate]);
  
  const handleGenerateAgain = () => {
    if (input) {
        generate(input);
    }
  }

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: 'My Wanderwise Itinerary',
        text: 'Check out this cool travel itinerary I generated!',
        url: window.location.href,
      })
      .catch((error) => console.log('Error sharing', error));
    } else {
        navigator.clipboard.writeText(window.location.href);
        toast({
          title: "Link Copied!",
          description: "Itinerary link copied to your clipboard.",
        })
    }
  }

  return (
     <main className="flex-1 min-h-screen bg-muted/20">
       <ItineraryDisplay 
        result={result} 
        isLoading={isLoading} 
        onGenerateAgain={handleGenerateAgain}
        onShare={handleShare}
        input={input}
       />
     </main>
  );
}


export default function ItineraryPage() {
    return (
        <Suspense fallback={<div className="flex items-center justify-center h-screen">Loading...</div>}>
            <ItineraryGenerator />
        </Suspense>
    )
}
