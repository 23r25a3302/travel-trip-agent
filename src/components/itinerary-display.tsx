'use client';

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import type { ItineraryResult } from "@/app/actions";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Terminal } from "lucide-react";

function ItinerarySkeleton() {
  return (
    <Card className="w-full max-w-3xl mx-auto">
      <CardHeader>
        <Skeleton className="h-8 w-3/4" />
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
          <Skeleton className="h-6 w-1/4" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />
        </div>
        <div className="space-y-2">
          <Skeleton className="h-6 w-1/4" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />
        </div>
      </CardContent>
    </Card>
  );
}

function WelcomeMessage() {
  return (
    <div className="flex flex-col items-center justify-center h-full text-center">
        <div className="p-6 bg-card rounded-full mb-4 border">
            <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="hsl(var(--primary))" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-map-pinned"><path d="M18 8c0 4.5-6 9-6 9s-6-4.5-6-9a6 6 0 0 1 12 0Z"/><circle cx="12" cy="8" r="2"/><path d="M8.83 15.17a2 2 0 0 0 2.34 2.34l3.63-3.63a2 2 0 0 0-2.34-2.34L8.83 15.17Z"/><path d="M12 22v-3"/><path d="M12 13.5V12"/></svg>
        </div>
        <h2 className="text-3xl font-headline font-bold mb-2">Let's Plan Your Next Adventure</h2>
        <p className="text-muted-foreground max-w-md">Fill out the form on the left to generate your personalized travel itinerary. Discover hidden gems and create unforgettable memories!</p>
    </div>
  );
}

// Simple parser for the markdown-like output from the AI
function MarkdownRenderer({ content }: { content: string }) {
  // Replace emojis at the start of a title
  const cleanTitle = (text: string) => text.replace(/^[🎉✈️🗺️]*/, '').trim();

  const lines = content.split('\n').filter(line => line.trim() !== '');

  return (
    <div className="font-body text-foreground">
      {lines.map((line, index) => {
        if (/^#{1,3}\s|Day\s\d:/.test(line) || index === 0) {
          const titleText = (index === 0) ? cleanTitle(line) : line.replace(/^#{1,3}\s/, '');
          return (
            <h2 key={index} className="font-headline text-3xl font-bold mt-8 mb-4 border-b pb-2">
              {titleText}
            </h2>
          );
        }
        if (line.startsWith('- ')) {
          return (
            <p key={index} className="flex items-start gap-3 ml-2 my-3">
              <span className="text-primary font-bold mt-1.5 leading-none">&bull;</span>
              <span>{line.substring(2)}</span>
            </p>
          );
        }
        return <p key={index} className="my-3 leading-relaxed">{line}</p>;
      })}
    </div>
  );
}


type ItineraryDisplayProps = {
  result: ItineraryResult | null;
  isLoading: boolean;
};

export function ItineraryDisplay({ result, isLoading }: ItineraryDisplayProps) {
  if (isLoading) {
    return <ItinerarySkeleton />;
  }

  if (!result) {
    return <WelcomeMessage />;
  }

  if (result.error) {
    return (
      <Alert variant="destructive" className="max-w-3xl mx-auto">
        <Terminal className="h-4 w-4" />
        <AlertTitle>Error</AlertTitle>
        <AlertDescription>{result.error}</AlertDescription>
      </Alert>
    );
  }

  return (
    <Card className="w-full max-w-3xl mx-auto shadow-lg border-2 border-primary/20 bg-card/80 backdrop-blur-sm">
      <CardContent className="p-8 md:p-10">
        <MarkdownRenderer content={result.itinerary} />
      </CardContent>
    </Card>
  );
}
