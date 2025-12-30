"use client";

import { useState } from "react";
import { ResolveParlayOutcomeModal } from "@/components/app/ResolveParlayOutcomeModal";
import { Button } from "@/components/ui/button";

export default function TestUIPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalIsBlocking, setModalIsBlocking] = useState(true);
  
  const mockParlay = {
    sport: "NBA",
    odds: "+450",
    risk: "High",
    postedAt: "Dec 27, 2025 • 8:30 PM",
    hoursAgo: 38,
    picks: [
      { team: "Lakers", market: "ML", line: "vs GSW", odds: "-110" },
      { team: "Knicks", market: "Spread", line: "-4.5", odds: "-110" },
      { team: "Suns", market: "Total", line: "O 224.5", odds: "-110" },
    ]
  };

  const triggerModal = (blocking: boolean) => {
    setModalIsBlocking(blocking);
    setIsModalOpen(true);
  };

  const handleResolve = (outcome: 'win' | 'loss') => {
    console.log(`Resolved as ${outcome}`);
    // Modal handles its own closing with animation
  };

  return (
    <div className="min-h-screen bg-black text-white p-8 space-y-12">
      <div className="max-w-4xl mx-auto space-y-12">
        <section className="space-y-4">
          <h2 className="text-xl font-black uppercase tracking-widest">HITTR Enforcement System</h2>
          <p className="text-xs text-muted-foreground uppercase tracking-widest leading-relaxed">
            Test both states of the parlay resolution system.
          </p>
          <div className="flex gap-4">
            <Button 
              onClick={() => triggerModal(false)}
              variant="outline"
              className="font-black uppercase tracking-widest rounded-none h-14 px-8 border-yellow-500/30 text-yellow-500 hover:bg-yellow-500/10"
            >
              24h Reminder (Dismissible)
            </Button>
            <Button 
              onClick={() => triggerModal(true)}
              className="bg-red-600 text-white font-black uppercase tracking-widest rounded-none h-14 px-8 hover:bg-red-700"
            >
              36h+ Enforcement (Blocking)
            </Button>
          </div>
        </section>

        <ResolveParlayOutcomeModal 
          isOpen={isModalOpen}
          isBlocking={modalIsBlocking}
          parlay={mockParlay}
          onResolve={handleResolve}
          onClose={() => setIsModalOpen(false)}
        />

        <div className="pt-20 border-t border-white/5">
          <p className="text-[10px] font-black text-white/20 uppercase tracking-[0.5em] text-center">
            HITTR ENFORCEMENT SYSTEM UI PREVIEW
          </p>
        </div>
      </div>
    </div>
  );
}

