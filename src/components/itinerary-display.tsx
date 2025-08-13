'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import type { ItineraryResult } from "@/app/actions";
import type { GenerateItineraryInput } from '@/ai/flows/itinerary-generation';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Terminal, MapPin, CalendarDays, Wallet, Sparkles, Utensils, Landmark, Sprout, Flag, RotateCw, Share2, Map } from "lucide-react";
import React from "react";
import { cn } from "@/lib/utils";
import { Button } from "./ui/button";

function ItinerarySkeleton() {
  return (
    <div className="w-full max-w-4xl mx-auto p-4 md:p-8">
      <div className="bg-primary/10 p-8 rounded-2xl mb-8">
        <Skeleton className="h-10 w-3/4 mb-4" />
        <Skeleton className="h-5 w-1/2 mb-6" />
        <div className="flex flex-wrap items-center gap-4 text-sm text-primary-foreground">
          <Skeleton className="h-6 w-24" />
          <Skeleton className="h-6 w-20" />
          <Skeleton className="h-6 w-28" />
        </div>
      </div>
      
      <div className="space-y-8">
        <Skeleton className="h-8 w-1/4 mb-4" />
        <Card>
          <CardContent className="p-6 space-y-4">
            <div className="flex justify-between items-start">
              <div className="space-y-2">
                <Skeleton className="h-6 w-48" />
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-4 w-40" />
              </div>
              <Skeleton className="h-5 w-20" />
            </div>
             <div className="flex justify-between items-start">
              <div className="space-y-2">
                <Skeleton className="h-6 w-48" />
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-4 w-40" />
              </div>
              <Skeleton className="h-5 w-20" />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}


function ItineraryItem({ icon, children, time }: { icon: React.ReactNode, children: React.ReactNode, time?: string }) {
    return (
        <div className="w-full overflow-hidden transition-all flex items-start gap-4 py-4 border-b last:border-b-0">
             <div className="flex items-center justify-center h-10 w-10 rounded-lg bg-primary/10 text-primary flex-shrink-0 mt-1">
                {icon}
            </div>
            <div className="flex-grow">
                {children}
            </div>
            {time && <div className="text-xs text-muted-foreground font-semibold whitespace-nowrap">{time}</div>}
        </div>
    );
}

const getIconForItem = (item: { activity: string; description: string; }) => {
    const combinedText = `${item.activity} ${item.description}`.toLowerCase();
    if (combinedText.includes('food') || combinedText.includes('lunch') || combinedText.includes('dinner') || combinedText.includes('breakfast') || combinedText.includes('eat')) {
        return <Utensils className="h-6 w-6" />;
    } else if (combinedText.includes('hotel') || combinedText.includes('check-in') || combinedText.includes('arrive')) {
        return <Landmark className="h-6 w-6" />;
    } else if (combinedText.includes('park') || combinedText.includes('garden')) {
        return <Sprout className="h-6 w-6" />;
    } else if (combinedText.includes('museum') || combinedText.includes('historical') || combinedText.includes('site') || combinedText.includes('tour')) {
        return <Landmark className="h-6 w-6" />;
    }
    return <Flag className="h-6 w-6" />;
};


type ItineraryDisplayProps = {
  result: ItineraryResult | null;
  isLoading: boolean;
  onGenerateAgain: () => void;
  onShare: () => void;
  input: GenerateItineraryInput | null;
};

export function ItineraryDisplay({ result, isLoading, onGenerateAgain, onShare, input }: ItineraryDisplayProps) {
  
  if (isLoading) {
    return <ItinerarySkeleton />;
  }

  if (!result || 'error' in result) {
    return (
      <div className="w-full max-w-4xl mx-auto p-4 md:p-8">
        <Alert variant="destructive" className="max-w-3xl mx-auto">
            <Terminal className="h-4 w-4" />
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>{result?.error || "An unknown error occurred."}</AlertDescription>
        </Alert>
      </div>
    );
  }
  
  if (!result.itinerary) {
      return null;
  }

  const { title, itinerary } = result;

  return (
    <div className="w-full max-w-4xl mx-auto p-4 md:p-8">
        <header className="bg-gradient-to-br from-primary to-accent text-primary-foreground p-8 rounded-2xl mb-8 shadow-lg">
             <div className="flex items-center justify-between mb-4">
                 <div className="space-y-1">
                    <h1 className="font-headline text-3xl md:text-4xl font-bold">{title}</h1>
                    <p className="text-primary-foreground/90 max-w-2xl">
                        A personalized itinerary for your trip to <span className="font-semibold">{input?.destination}</span>, focusing on <span className="font-semibold">{input?.interests}</span>.
                    </p>
                 </div>
                 <div className="flex items-center gap-2">
                    <Button variant="ghost" size="icon" onClick={onGenerateAgain} className="text-primary-foreground hover:bg-white/20">
                        <RotateCw className="h-5 w-5"/>
                    </Button>
                    <Button variant="ghost" size="icon" onClick={onShare} className="text-primary-foreground hover:bg-white/20">
                        <Share2 className="h-5 w-5"/>
                    </Button>
                 </div>
            </div>
             <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-primary-foreground/90">
                {input?.destination && <div className="flex items-center gap-2"><MapPin className="w-4 h-4"/> <span className="font-medium">{input.destination}</span></div>}
                {input?.days && <div className="flex items-center gap-2"><CalendarDays className="w-4 h-4"/> {input.days} {parseInt(input.days) > 1 ? 'Days' : 'Day'}</div>}
                {input?.budget && <div className="flex items-center gap-2"><Wallet className="w-4 h-4"/> <span className="capitalize">{input.budget}</span></div>}
                {input?.interests && <div className="flex items-center gap-2"><Sparkles className="w-4 h-4"/> <span className="capitalize">{input.interests}</span></div>}
            </div>
        </header>

         <div className="space-y-8">
            {itinerary.map((day, dayIndex) => (
                <Card key={dayIndex} className="w-full overflow-hidden transition-all hover:shadow-lg">
                    <CardHeader className="flex flex-row items-center gap-4 bg-muted/30">
                        <div className="flex items-center justify-center h-12 w-12 rounded-full bg-primary text-primary-foreground font-bold text-xl">{day.day}</div>
                        <CardTitle className="font-headline text-2xl font-bold m-0">{day.title}</CardTitle>
                    </CardHeader>
                    <CardContent className="p-4 md:p-6">
                        {day.items.map((item, itemIndex) => (
                            <ItineraryItem key={itemIndex} icon={getIconForItem(item)} time={item.time}>
                                <p className={cn("font-semibold text-foreground", item.isTitle && "font-bold text-lg text-primary")}>{item.activity}</p>
                                <p className="text-muted-foreground text-sm">{item.description}</p>
                                <div className="flex items-center flex-wrap gap-x-4 gap-y-2 mt-2">
                                  {item.location && !item.isTitle && (
                                      <a 
                                        href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(item.location)}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-sm text-primary hover:underline flex items-center gap-1"
                                      >
                                          <Map className="h-4 w-4" />
                                          View on Map
                                      </a>
                                  )}
                                  {item.cost && !item.isTitle && (
                                    <div className="text-sm text-muted-foreground flex items-center gap-1.5">
                                      <Wallet className="h-4 w-4 text-primary" />
                                      <span className="font-medium">{item.cost}</span>
                                    </div>
                                  )}
                                </div>
                            </ItineraryItem>
                        ))}
                    </CardContent>
                </Card>
            ))}
         </div>
    </div>
  );
}
