"use client";

import { motion } from "framer-motion";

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
  ];

  return (
    <div className="flex items-center justify-between border-b border-white/10">
      {sports.map((sport) => (
        <button
          key={sport.id}
          onClick={() => setActiveSport(sport.id)}
          className={`relative flex-1 py-4 text-[10px] font-black uppercase tracking-[0.15em] transition-all text-center ${
            activeSport === sport.id ? "text-white" : "text-muted-foreground/60 hover:text-white"
          }`}
        >
          {sport.label}
          {activeSport === sport.id && (
            <motion.div
              layoutId="activeSport"
              className="absolute bottom-[-1px] left-0 right-0 h-[2px] bg-primary z-10"
              transition={{ type: "spring", bounce: 0, duration: 0.4 }}
            />
          )}
        </button>
      ))}
    </div>
  );
}
