'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import type { ItineraryResult } from "@/app/actions";
import type { GenerateItineraryInput } from '@/ai/flows/itinerary-generation';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Terminal, MapPin, CalendarDays, Wallet, Sparkles, Utensils, Landmark, Sprout, Flag, RotateCw, Share2 } from "lucide-react";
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


function ItineraryItem({ icon, children, time }: { icon: React.ReactNode, children: React.ReactNode, time: string | null }) {
    return (
        <Card className="w-full overflow-hidden transition-all hover:shadow-lg">
            <CardContent className="p-4 flex items-start gap-4">
                <div className="flex items-center justify-center h-12 w-12 rounded-lg bg-primary/10 text-primary flex-shrink-0 mt-1">
                    {icon}
                </div>
                <div className="flex-grow">
                    {children}
                </div>
                {time && <div className="text-xs text-muted-foreground font-semibold whitespace-nowrap">{time}</div>}
            </CardContent>
        </Card>
    );
}

function MarkdownRenderer({ content, input }: { content: string; input: GenerateItineraryInput | null }) {
    const cleanedContent = content.replace(/"/g, '');
    const overallTitleMatch = cleanedContent.match(/^#\s*(.*?)\s*(\n|$)/m);
    const overallTitle = overallTitleMatch ? overallTitleMatch[1].trim() : "Your Custom Itinerary";
    
    // Split by "Day X:" and keep the delimiter
    const dayParts = cleanedContent.split(/(?=Day\s\d+:)/);

    // If the first part is the title, separate it.
    let sections = dayParts;
    if (dayParts.length > 1 && !dayParts[0].match(/Day\s\d+:/)) {
        sections = dayParts.slice(1);
    }
      

  return (
    <div className="font-body text-foreground space-y-8">
        <div className="flex items-center justify-between mb-4">
            <div className="space-y-1">
                <h1 className="font-headline text-3xl md:text-4xl font-bold">{overallTitle}</h1>
                <p className="text-muted-foreground max-w-2xl">
                    A personalized itinerary for your trip to <span className="font-semibold text-primary">{input?.destination}</span>, focusing on <span className="font-semibold text-primary">{input?.interests}</span>.
                </p>
            </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
            {input?.destination && <div className="flex items-center gap-2"><MapPin className="w-4 h-4 text-primary"/> <span className="font-medium">{input.destination}</span></div>}
            {input?.days && <div className="flex items-center gap-2"><CalendarDays className="w-4 h-4 text-primary"/> {input.days} {parseInt(input.days) > 1 ? 'Days' : 'Day'}</div>}
            {input?.budget && <div className="flex items-center gap-2"><Wallet className="w-4 h-4 text-primary"/> <span className="capitalize">{input.budget}</span></div>}
            {input?.interests && <div className="flex items-center gap-2"><Sparkles className="w-4 h-4 text-primary"/> <span className="capitalize">{input.interests}</span></div>}
        </div>


      {sections.map((section, index) => {
          const dayMatch = section.match(/Day\s(\d+):\s*(.*)/);
          const dayNumber = dayMatch ? dayMatch[1] : index + 1;
          const dayTitle = dayMatch ? dayMatch[2].trim() : `Day ${index + 1}`;
          const dayContent = section.replace(/Day\s\d+:[^\n]*/, '').trim();

        return (
            <div key={index}>
                <div className="flex items-center gap-4 mb-4">
                    <div className="flex items-center justify-center h-10 w-10 rounded-full bg-primary text-primary-foreground font-bold text-lg">{dayNumber}</div>
                    <h2 className="font-headline text-2xl font-bold">{dayTitle}</h2>
                </div>

                <div className="space-y-4">
                    {dayContent.split('\n').filter(line => line.trim() !== '' && !line.trim().startsWith("#")).map((line, lineIndex) => {
                    line = line.replace(/^-/, '').trim();
                    const timeMatch = line.match(/^(\d{1,2}:\d{2}\s?[AP]M?)\s*-\s*/i);
                    const time = timeMatch ? timeMatch[1] : null;
                    const description = time ? line.replace(timeMatch[0], '') : line;
                    
                    const isTitle = description.startsWith('**') && description.endsWith('**');
                    const itemDescription = description.replace(/\*\*/g, '');


                    let icon = <Flag className="h-6 w-6" />;
                    if (description.toLowerCase().includes('food') || description.toLowerCase().includes('lunch') || description.toLowerCase().includes('dinner') || description.toLowerCase().includes('breakfast') || description.toLowerCase().includes('eat')) {
                        icon = <Utensils className="h-6 w-6" />;
                    } else if (description.toLowerCase().includes('hotel') || description.toLowerCase().includes('check-in') || description.toLowerCase().includes('arrive')) {
                        icon = <Landmark className="h-6 w-6" />;
                    } else if (description.toLowerCase().includes('park') || description.toLowerCase().includes('garden')) {
                        icon = <Sprout className="h-6 w-6" />;
                    } else if (description.toLowerCase().includes('museum') || description.toLowerCase().includes('historical') || description.toLowerCase().includes('site') || description.toLowerCase().includes('tour')) {
                        icon = <Landmark className="h-6 w-6" />;
                    }

                    return (
                        <ItineraryItem key={lineIndex} icon={icon} time={time}>
                            <p className={cn("font-semibold text-foreground", isTitle && "font-bold text-foreground")}>{itemDescription}</p>
                            {/* Potential placeholder for more details if the AI provides them */}
                        </ItineraryItem>
                    );
                    })}
                </div>
            </div>
      )})}
    </div>
  );
}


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

  if (result?.error) {
    return (
      <div className="w-full max-w-4xl mx-auto p-4 md:p-8">
        <Alert variant="destructive" className="max-w-3xl mx-auto">
            <Terminal className="h-4 w-4" />
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>{result.error}</AlertDescription>
        </Alert>
      </div>
    );
  }
  
  // This case handles when you first land on the page before generating.
  if (!result?.itinerary) {
      return null;
  }


  return (
    <div className="w-full max-w-4xl mx-auto p-4 md:p-8">
        <header className="bg-gradient-to-br from-primary to-accent text-primary-foreground p-8 rounded-2xl mb-8 shadow-lg">
            <div className="flex justify-between items-center mb-4">
                 <h1 className="text-3xl font-headline font-bold">Your Itinerary</h1>
                 <div className="flex items-center gap-2">
                    <Button variant="ghost" size="icon" onClick={onGenerateAgain} className="text-primary-foreground hover:bg-white/20">
                        <RotateCw className="h-5 w-5"/>
                    </Button>
                    <Button variant="ghost" size="icon" onClick={onShare} className="text-primary-foreground hover:bg-white/20">
                        <Share2 className="h-5 w-5"/>
                    </Button>
                 </div>
            </div>
            <MarkdownRenderer content={result.itinerary} input={input} />
        </header>
    </div>
  );
}
