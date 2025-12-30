"use client";

import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Shield, Wallet, AlertCircle, Loader2, CheckCircle2, Lock } from "lucide-react";
import confetti from "canvas-confetti";
import { motion, AnimatePresence } from "framer-motion";

interface ParlayLeg {
  team: string;
  market: string;
  line: string;
  odds: string;
}

interface UnlockConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  isLoading?: boolean;
  isSuccess?: boolean;
  creator?: {
    name: string;
    avatar: string;
    level: string;
  };
  price?: string;
  balance?: string;
  parlaySummary?: ParlayLeg[];
}

export function UnlockConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  isLoading = false,
  isSuccess = false,
  creator = { name: "SharpSignals", avatar: "SS", level: "4" },
  price = "$4.99",
  balance = "$1240.00",
  parlaySummary = [
    { team: "Lakers", market: "ML", line: "vs GSW", odds: "-110" },
    { team: "Knicks", market: "Spread", line: "-4.5", odds: "-110" },
    { team: "Suns", market: "Total", line: "O 224.5", odds: "-110" },
  ],
}: UnlockConfirmModalProps) {
  
  useEffect(() => {
    if (isSuccess && isOpen) {
      const duration = 3 * 1000;
      const animationEnd = Date.now() + duration;
      const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 9999 };

      const randomInRange = (min: number, max: number) => Math.random() * (max - min) + min;

      const interval: any = setInterval(function() {
        const timeLeft = animationEnd - Date.now();

        if (timeLeft <= 0) {
          return clearInterval(interval);
        }

        const particleCount = 50 * (timeLeft / duration);
        confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 } });
        confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 } });
      }, 250);

      return () => clearInterval(interval);
    }
  }, [isSuccess, isOpen]);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md bg-black border border-white/10 rounded-none p-0 overflow-hidden outline-none shadow-[0_0_50px_rgba(0,0,0,0.5)]">
        <div className="flex flex-col relative">
          {/* Top accent line */}
          <div className="h-1 w-full bg-primary relative z-10" />
          
            <AnimatePresence mode="wait">
              <motion.div 
                key="confirm"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="p-6"
              >
                <DialogHeader className="mb-8">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-10 h-10 bg-primary/10 flex items-center justify-center border border-primary/20">
                      <Shield className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <DialogTitle className="text-2xl font-black uppercase tracking-tighter text-white leading-none mb-1">
                        Confirm Unlock
                      </DialogTitle>
                      <p className="text-[9px] font-black text-muted-foreground uppercase tracking-widest">
                        Verify signal acquisition parameters
                      </p>
                    </div>
                  </div>
                </DialogHeader>

                {/* Creator Info */}
                <div className="bg-white/[0.03] border border-white/5 p-4 mb-6 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      <Avatar className="w-10 h-10 rounded-none border border-white/20 bg-black">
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
                    <p className="text-[8px] font-black text-muted-foreground uppercase tracking-[0.2em] mb-1">Status</p>
                    <span className="text-[10px] font-black uppercase text-green-500">Verified</span>
                  </div>
                </div>

                  {/* Parlay Summary */}
                  <div className="space-y-2 mb-8">
                    <p className="text-[8px] font-black text-muted-foreground uppercase tracking-widest mb-3">Signal Preview</p>
                    <div className="space-y-2 max-h-[160px] overflow-y-auto pr-2 custom-scrollbar">
                      {parlaySummary.map((leg, idx) => {
                        const isVisible = parlaySummary.length > 1 ? idx === 0 : false;
                        return (
                          <div 
                            key={idx} 
                            className={`relative overflow-hidden border transition-all duration-500 ${
                              isVisible 
                                ? 'border-white/10 bg-white/[0.03] group-hover:bg-white/[0.05]' 
                                : 'border-white/5 bg-transparent opacity-40'
                            }`}
                          >
                            <div className={`p-4 flex items-center justify-between transition-all duration-700 ${!isVisible ? 'blur-[6px] grayscale' : ''}`}>
                              <div>
                                <p className="text-[11px] font-black text-white uppercase tracking-wider mb-0.5">{leg.team}</p>
                                <p className="text-[9px] font-bold text-muted-foreground uppercase">{leg.market} • {leg.line}</p>
                              </div>
                              <div className="text-right">
                                <p className="text-xs font-black text-white/40">ENCRYPTED</p>
                              </div>
                            </div>
                            {!isVisible && (
                              <div className="absolute inset-0 flex items-center justify-center bg-black/40 backdrop-blur-[1px]">
                                <Lock className="w-3.5 h-3.5 text-white/20" />
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>

                {/* Price and Balance */}
                <div className="grid grid-cols-2 gap-4 mb-8">
                  <div className="border border-white/10 bg-white/[0.02] p-4">
                    <p className="text-[8px] font-black text-muted-foreground uppercase tracking-[0.2em] mb-2">Unlock Price</p>
                    <p className="text-xl font-black text-white tracking-tighter">{price}</p>
                  </div>
                  <div className="border border-white/10 bg-white/[0.02] p-4">
                    <p className="text-[8px] font-black text-muted-foreground uppercase tracking-[0.2em] mb-2">Wallet Balance</p>
                    <div className="flex items-center gap-2">
                      <Wallet className="w-3 h-3 text-primary" />
                      <p className="text-xl font-black text-white tracking-tighter">{balance}</p>
                    </div>
                  </div>
                </div>

                {/* Warning */}
                  <div className="flex items-center gap-3 p-4 bg-primary/5 border border-primary/10 mb-8">
                    <AlertCircle className="w-4 h-4 text-primary shrink-0" />
                    <p className="text-[9px] font-black text-primary uppercase tracking-widest leading-relaxed">
                      Signal unlock is final. This unlock is non-refundable.
                    </p>
                  </div>

                  {/* Actions */}
                    <div className="flex flex-col gap-3">
                      <Button 
                        onClick={onConfirm}
                        disabled={isLoading || isSuccess}
                        className="w-full h-14 bg-primary text-black font-black uppercase text-xs tracking-[0.2em] hover:bg-primary/90 glow-orange transition-all relative overflow-hidden"
                      >
                          {isLoading ? (
                            <div className="flex items-center gap-2">
                              <Loader2 className="w-4 h-4 animate-spin" />
                              <span>Unlocking...</span>
                            </div>
                          ) : isSuccess ? (
                            <div className="flex items-center gap-2">
                              <CheckCircle2 className="w-4 h-4" />
                              <span>Success!</span>
                            </div>
                          ) : (
                            <>
                              <div className="absolute inset-0 bg-white/20 translate-x-[-100%] hover:translate-x-[100%] transition-transform duration-500" />
                              <span className="relative z-10">Confirm & Unlock</span>
                            </>
                          )}
                      </Button>
                      <Button 
                        variant="ghost"
                        onClick={onClose}
                        className="w-full h-12 text-muted-foreground font-black uppercase text-[10px] tracking-[0.2em] hover:text-white hover:bg-white/5 transition-all"
                      >
                        Cancel
                      </Button>
                    </div>
              </motion.div>
            </AnimatePresence>
        </div>
      </DialogContent>
    </Dialog>
  );
}
