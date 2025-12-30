"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Shield, CheckCircle2 } from "lucide-react";

interface Pick {
  team: string;
  market: string;
  line: string;
  odds: string;
}

interface ParlayUnlockedModalProps {
  isOpen: boolean;
  onClose: () => void;
  creator: {
    name: string;
    avatar: string;
    level: string;
  };
  risk: string;
  picks: Pick[];
  totalOdds: string;
}

export function ParlayUnlockedModal({ 
  isOpen, 
  onClose, 
  creator, 
  risk, 
  picks, 
  totalOdds 
}: ParlayUnlockedModalProps) {
  
  const getRiskColor = (risk: string) => {
    switch (risk.toLowerCase()) {
      case 'low': return 'text-green-500 border-green-500/30 bg-green-500';
      case 'medium': return 'text-yellow-500 border-yellow-500/30 bg-yellow-500';
      case 'high': return 'text-red-500 border-red-500/30 bg-red-500';
      case 'extreme': return 'text-primary border-primary/30 bg-primary';
      default: return 'text-green-500 border-green-500/30 bg-green-500';
    }
  };

  const riskStyles = getRiskColor(risk);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md bg-black border border-white/10 rounded-none p-0 overflow-hidden outline-none">
        <div className="flex flex-col">
          {/* Top accent line */}
          <div className="h-1 w-full bg-primary" />
          
          <div className="p-6">
            <DialogHeader className="mb-8 text-center sm:text-left">
              <div className="flex items-center justify-center sm:justify-start gap-3 mb-2">
                <div className="w-10 h-10 bg-primary/10 flex items-center justify-center border border-primary/20">
                  <CheckCircle2 className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <DialogTitle className="text-2xl font-black uppercase tracking-tight text-white leading-none mb-1">
                    Parlay Unlocked
                  </DialogTitle>
                  <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">
                    This parlay is now available in your unlocked picks.
                  </p>
                </div>
              </div>
            </DialogHeader>

            {/* Creator and Risk Info */}
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <Avatar className="w-10 h-10 rounded-none border border-white/20">
                    <AvatarFallback className="bg-white/5 text-[10px] font-black rounded-none">{creator.avatar}</AvatarFallback>
                  </Avatar>
                  <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-white text-black flex items-center justify-center">
                    <Shield className="w-2.5 h-2.5" />
                  </div>
                </div>
                <div>
                  <p className="font-black text-[10px] text-white tracking-widest uppercase mb-0.5">
                    {creator.name}
                  </p>
                  <Badge variant="outline" className="h-4 px-1.5 text-[7px] font-black uppercase border-primary/50 text-primary bg-primary/5 rounded-none">
                    Level {creator.level}
                  </Badge>
                </div>
              </div>
              <div className="text-right">
                <p className="text-[8px] font-black text-muted-foreground uppercase tracking-[0.2em] mb-1">Risk Level</p>
                <span className={`text-[10px] font-black uppercase px-2 py-0.5 ${riskStyles.split(' ').slice(0, 1).join(' ')}`}>
                  {risk}
                </span>
              </div>
            </div>

            {/* Parlay Legs List */}
            <div className="space-y-2 mb-8">
              <p className="text-[8px] font-black text-muted-foreground uppercase tracking-widest mb-3">Parlay Configuration</p>
              {picks.map((pick, idx) => (
                <div 
                  key={idx} 
                  className="bg-white/5 border border-white/10 p-4 flex items-center justify-between"
                >
                  <div>
                    <p className="text-[11px] font-black text-white uppercase tracking-wider mb-0.5">{pick.team}</p>
                    <p className="text-[9px] font-bold text-muted-foreground uppercase">{pick.market} • {pick.line}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-black text-white tracking-tighter">{pick.odds}</p>
                  </div>
                </div>
              ))}
              
              {/* Total Odds Row */}
                <div className="pt-4 mt-2 border-t border-white/5 flex items-center justify-between">
                  <span className="text-[9px] font-black text-muted-foreground uppercase tracking-[0.2em]">Total Payout Odds</span>
                  <span className="text-xl font-black text-white">{totalOdds}</span>
                </div>
            </div>

            {/* Footer Action */}
            <div className="pt-6 border-t border-white/5">
              <Button 
                onClick={onClose}
                className="w-full rounded-full bg-primary text-black h-12 text-[10px] font-black uppercase tracking-widest hover:bg-primary/90 glow-orange"
              >
                View in Unlocked Parlays
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
