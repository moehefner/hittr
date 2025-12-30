"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Shield, AlertCircle, Loader2, CheckCircle2, Clock, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Badge } from "@/components/ui/badge";

interface ParlayLeg {
  team: string;
  market: string;
  line: string;
  odds: string;
}

interface ResolveParlayOutcomeModalProps {
  isOpen: boolean;
  isBlocking?: boolean;
  onClose?: () => void;
  parlay: {
    sport: string;
    odds: string;
    risk: string;
    postedAt: string;
    hoursAgo: number;
    picks: ParlayLeg[];
  };
  onResolve: (outcome: 'win' | 'loss') => void;
}

export function ResolveParlayOutcomeModal({
  isOpen,
  isBlocking = true,
  onClose,
  parlay,
  onResolve,
}: ResolveParlayOutcomeModalProps) {
  const [status, setStatus] = useState<'idle' | 'loading' | 'success'>('idle');
  const [selectedOutcome, setSelectedOutcome] = useState<'win' | 'loss' | null>(null);

  const handleResolve = async (outcome: 'win' | 'loss') => {
    setSelectedOutcome(outcome);
    setStatus('loading');
    
    try {
      // Call the onResolve callback which handles the server action
      await onResolve(outcome);
      
      setStatus('success');
      
      // Wait for success state to be shown then close
      setTimeout(() => {
        if (onClose) onClose();
        // Reset state for next time if needed
        setTimeout(() => {
          setStatus('idle');
          setSelectedOutcome(null);
        }, 500);
      }, 1000);
    } catch (error) {
      console.error("Error resolving outcome:", error);
      setStatus('idle');
      setSelectedOutcome(null);
    }
  };

  const getRiskColor = (risk: string) => {
    switch (risk.toLowerCase()) {
      case 'low': return 'text-green-500 border-green-500/30 bg-green-500/10';
      case 'medium': return 'text-yellow-500 border-yellow-500/30 bg-yellow-500/10';
      case 'high': return 'text-red-500 border-red-500/30 bg-red-500/10';
      case 'extreme': return 'text-primary border-primary/30 bg-primary/10';
      default: return 'text-green-500 border-green-500/30 bg-green-500/10';
    }
  };

  return (
    <Dialog 
      open={isOpen} 
      onOpenChange={(open) => {
        if (!isBlocking && !open && onClose) {
          onClose();
        }
      }}
    >
      <DialogContent 
        className="max-w-md bg-black border border-white/10 rounded-none p-0 overflow-hidden outline-none shadow-[0_0_50px_rgba(0,0,0,0.5)]"
        showCloseButton={!isBlocking}
        onPointerDownOutside={(e) => {
          if (isBlocking) e.preventDefault();
        }}
        onEscapeKeyDown={(e) => {
          if (isBlocking) e.preventDefault();
        }}
      >
          <div className="flex flex-col relative">
            <div className={`h-1 w-full ${isBlocking ? 'bg-red-600' : 'bg-yellow-500'} relative z-10`} />
            
            <AnimatePresence mode="wait">
            {status === 'success' ? (
              <motion.div
                key="success"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="p-12 flex flex-col items-center justify-center text-center"
              >
                <div className="w-16 h-16 bg-green-500/20 border border-green-500/30 flex items-center justify-center mb-6">
                  <CheckCircle2 className="w-8 h-8 text-green-500" />
                </div>
                <h3 className="text-xl font-black uppercase tracking-tight text-white mb-2 italic">
                  Outcome Recorded
                </h3>
                <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">
                  Thank you for keeping HITTR accurate.
                </p>
              </motion.div>
            ) : (
              <motion.div 
                key="content"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="p-6"
              >
                <DialogHeader className="mb-8">
                  <div className="flex items-center gap-3 mb-2">
                    <div className={`w-10 h-10 ${isBlocking ? 'bg-red-600/10 border-red-600/20' : 'bg-yellow-500/10 border-yellow-500/20'} flex items-center justify-center border`}>
                      <AlertCircle className={`w-5 h-5 ${isBlocking ? 'text-red-600' : 'text-yellow-500'}`} />
                    </div>
                    <div>
                      <DialogTitle className="text-2xl font-black uppercase tracking-tighter text-white leading-none italic mb-1">
                        {isBlocking ? "Action Required" : "Resolve Outcome"}
                      </DialogTitle>
                      <p className="text-[9px] font-black text-muted-foreground uppercase tracking-widest">
                        {isBlocking ? "Resolve Parlay Outcome" : "Pending Parlay Results"}
                      </p>
                    </div>
                  </div>
                    <p className="text-[11px] font-medium text-white/60 mt-4 leading-relaxed">
                      {isBlocking 
                        ? "This parlay has been live for over 36 hours and must be resolved to continue."
                        : "Its been 24 hours since this parlay was posted would you like to report the results?"}
                    </p>
                </DialogHeader>

                {/* Parlay Summary Card */}
                <div className="bg-white/[0.03] border border-white/5 p-5 mb-8 relative overflow-hidden">
                  <div className="flex justify-between items-start mb-6">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-[10px] font-black text-white uppercase tracking-widest italic">{parlay.sport}</span>
                        <span className="text-[10px] font-black text-white/20 uppercase">/</span>
                        <span className="text-[10px] font-black text-white/40 uppercase tracking-widest">Parlay</span>
                      </div>
                      <div className="flex items-center gap-2 text-[9px] font-bold text-muted-foreground uppercase tracking-widest">
                        <Clock className="w-3 h-3" />
                        Posted {parlay.hoursAgo} hours ago
                      </div>
                    </div>
                    <Badge variant="outline" className={`h-5 px-2 text-[8px] font-black uppercase rounded-none ${getRiskColor(parlay.risk)}`}>
                      {parlay.risk} Risk
                    </Badge>
                  </div>

                  <div className="space-y-2.5 mb-6">
                    {parlay.picks.map((pick, idx) => (
                      <div key={idx} className="flex items-center justify-between border-b border-white/5 pb-2 last:border-0 last:pb-0">
                        <div>
                          <p className="text-[10px] font-black text-white uppercase tracking-wider mb-0.5">{pick.team}</p>
                          <p className="text-[8px] font-bold text-muted-foreground uppercase">{pick.market} • {pick.line}</p>
                        </div>
                        <span className="text-[10px] font-black text-white/60 italic">{pick.odds}</span>
                      </div>
                    ))}
                  </div>

                  <div className="flex justify-between items-end border-t border-white/5 pt-4">
                    <div>
                      <p className="text-[8px] font-black text-muted-foreground uppercase tracking-[0.2em] mb-1">Total Odds</p>
                      <p className="text-xl font-black text-white tracking-tighter italic">{parlay.odds}</p>
                    </div>
                    <p className="text-[8px] font-black text-white/20 uppercase tracking-widest">{parlay.postedAt}</p>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col gap-4">
                  <div className="grid grid-cols-2 gap-3">
                    <Button 
                      onClick={() => handleResolve('win')}
                      disabled={status === 'loading'}
                      className="h-14 bg-primary text-black font-black uppercase text-xs tracking-[0.2em] hover:bg-primary/90 transition-all rounded-none"
                    >
                      {status === 'loading' && selectedOutcome === 'win' ? (
                        <div className="flex items-center gap-2">
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Submitting...</span>
                        </div>
                      ) : (
                        "WIN"
                      )}
                    </Button>
                    <Button 
                      onClick={() => handleResolve('loss')}
                      disabled={status === 'loading'}
                      variant="secondary"
                      className="h-14 bg-zinc-800 text-white font-black uppercase text-xs tracking-[0.2em] hover:bg-zinc-700 transition-all rounded-none border-none"
                    >
                      {status === 'loading' && selectedOutcome === 'loss' ? (
                        <div className="flex items-center gap-2">
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Submitting...</span>
                        </div>
                      ) : (
                        "LOSS"
                      )}
                    </Button>
                  </div>
                  
                  <p className="text-[9px] font-black text-white/40 uppercase tracking-widest text-center leading-relaxed px-4">
                    {isBlocking 
                      ? "Failure to resolve parlays on time results in XP and trust score penalties."
                      : "Keep your profile updated by recording outcomes promptly."}
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </DialogContent>
    </Dialog>
  );
}


