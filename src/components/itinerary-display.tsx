'use client';

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import type { ItineraryResult } from "@/app/actions";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Terminal, MapPin, CalendarDays, Flag, Sprout, Utensils, Landmark } from "lucide-react";
import React from "react";
import { cn } from "@/lib/utils";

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
        <p className="text-muted-foreground max-w-md">Fill out the form to generate your personalized travel itinerary.</p>
    </div>
  );
}

function ItineraryItem({ icon, children }: { icon: React.ReactNode, children: React.ReactNode }) {
    return (
        <div className="flex items-start gap-4">
            <div className="flex items-center justify-center h-10 w-10 rounded-full bg-primary/10 text-primary flex-shrink-0">
                {icon}
            </div>
            <div>
                {children}
            </div>
        </div>
    );
}

function MarkdownRenderer({ content }: { content: string }) {
    const cleanedContent = content.replace(/"/g, '');
    const overallTitleMatch = cleanedContent.match(/^(.*?)(\nDay 1:|$)/);
    const overallTitle = overallTitleMatch ? overallTitleMatch[1].replace(/#/g, '').trim() : "Your Itinerary";
    
    // Split by "Day X:" and keep the delimiter, then filter out empty strings
    const sections = cleanedContent
      .split(/(Day\s\d+:)/)
      .slice(1) // Remove anything before the first "Day 1:"
      .reduce((acc, part, index) => {
        if (index % 2 === 0) {
          // This is the delimiter "Day X:", so we add it to the next part
          if (acc.length > 0) {
            acc[acc.length - 1] += part;
          } else {
             acc.push(part)
          }
        } else {
          // This is the content for the day
           if(acc.length > 0 && acc[acc.length - 1].match(/Day\s\d+:/) ) {
            acc[acc.length-1] += part;
           } else {
             acc.push(part)
           }
        }
        return acc;
      }, [] as string[])
      .filter(section => section.trim() !== '');
      

  return (
    <div className="font-body text-foreground space-y-8">
       <h1 className="font-headline text-4xl font-bold text-center border-b pb-4">{overallTitle}</h1>
      {sections.map((section, index) => {
          const dayMatch = section.match(/Day\s(\d+):/);
          const dayNumber = dayMatch ? dayMatch[1] : index + 1;
          const dayContent = section.replace(/Day\s\d+:/, '').trim();

        return (
            <Card key={index} className="overflow-hidden">
            <CardHeader className="bg-muted/50">
                <CardTitle className="font-headline text-2xl flex items-center gap-3">
                <CalendarDays className="h-6 w-6 text-primary" />
                Day {dayNumber}
                </CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-6">
                {dayContent.split('\n').filter(line => line.trim() !== '').map((line, lineIndex) => {
                line = line.replace(/^-/, '').trim();
                const timeMatch = line.match(/^(\d{1,2}:\d{2}\s?[AP]M?)\s*-\s*/i);
                const time = timeMatch ? timeMatch[1] : null;
                const description = time ? line.replace(timeMatch[0], '') : line;
                
                const isTitle = description.startsWith('**') && description.endsWith('**');
                const itemDescription = description.replace(/\*\*/g, '');


                let icon = <Flag className="h-5 w-5" />;
                if (description.toLowerCase().includes('food') || description.toLowerCase().includes('lunch') || description.toLowerCase().includes('dinner') || description.toLowerCase().includes('breakfast') || description.toLowerCase().includes('eat')) {
                    icon = <Utensils className="h-5 w-5" />;
                } else if (description.toLowerCase().includes('hotel') || description.toLowerCase().includes('check-in') || description.toLowerCase().includes('arrive')) {
                    icon = <Landmark className="h-5 w-5" />;
                } else if (description.toLowerCase().includes('park') || description.toLowerCase().includes('garden')) {
                    icon = <Sprout className="h-5 w-5" />;
                } else if (description.toLowerCase().includes('museum') || description.toLowerCase().includes('historical') || description.toLowerCase().includes('site')) {
                    icon = <Landmark className="h-5 w-5" />;
                }


                return (
                    <ItineraryItem key={lineIndex} icon={icon}>
                    {time && <p className="font-bold text-primary">{time}</p>}
                    <p className={cn("text-muted-foreground", isTitle && "font-bold text-foreground")}>{itemDescription}</p>
                    </ItineraryItem>
                );
                })}
            </CardContent>
            </Card>
      )})}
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

  if (result?.error) {
    return (
      <Alert variant="destructive" className="max-w-3xl mx-auto">
        <Terminal className="h-4 w-4" />
        <AlertTitle>Error</AlertTitle>
        <AlertDescription>{result.error}</AlertDescription>
      </Alert>
    );
  }
  
  // This case handles when you first land on the page before generating.
  if (!result?.itinerary) {
      return null;
  }


  return (
    <div className="w-full max-w-3xl mx-auto">
      <MarkdownRenderer content={result.itinerary} />
    </div>
  );
}
