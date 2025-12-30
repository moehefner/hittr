"use client";

import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";

interface SportFilterProps {
  activeSport: string;
  setActiveSport: (sport: string) => void;
}

export function SportFilter({ activeSport, setActiveSport }: SportFilterProps) {
  const sports = [
    { id: "all", label: "All Sports" },
    { id: "nba", label: "NBA" },
    { id: "nfl", label: "NFL" },
    { id: "mlb", label: "MLB" },
    { id: "nhl", label: "NHL" },
    { id: "soccer", label: "Soccer" },
    { id: "ufc", label: "UFC" },
    { id: "tennis", label: "Tennis" },
  ];

  return (
    <ScrollArea className="w-full whitespace-nowrap mt-4">
      <div className="flex w-max space-x-2 pb-4">
        {sports.map((sport) => (
          <button
            key={sport.id}
            onClick={() => setActiveSport(sport.id)}
            className={`px-6 py-2 border text-[9px] font-black uppercase tracking-[0.2em] transition-all rounded-none ${
              activeSport === sport.id
                ? "bg-white text-black border-white"
                : "bg-white/5 text-muted-foreground/60 border-white/10 hover:border-white/20 hover:text-white"
            }`}
          >
            {sport.label}
          </button>
        ))}
      </div>
      <ScrollBar orientation="horizontal" className="hidden" />
    </ScrollArea>
  );
}
