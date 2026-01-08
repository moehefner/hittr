"use client";

import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Wallet, AlertCircle, Loader2, CheckCircle2, Lock } from "lucide-react";
import confetti from "canvas-confetti";
import { motion, AnimatePresence } from "framer-motion";
import { unlockParlayWithBalance } from "@/app/actions/unlockParlayWithBalance";

interface ParlayLeg {
  team: string;
  market: string;
  line: string;
  odds: string;
}

interface UnlockConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm?: () => void;
  onSuccess?: () => void;
  onInsufficientBalance?: () => void;
  parlayId: string;
  priceCents: number;
  currentBalanceCents: number;
  creator?: {
    name: string;
    avatar: string;
    level: string;
  };
  parlaySummary?: ParlayLeg[];
}

export function UnlockConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  onSuccess,
  onInsufficientBalance,
  parlayId,
  priceCents,
  currentBalanceCents,
  creator = { name: "SharpSignals", avatar: "SS", level: "4" },
  parlaySummary = [
    { team: "Lakers", market: "ML", line: "vs GSW", odds: "-110" },
    { team: "Knicks", market: "Spread", line: "-4.5", odds: "-110" },
    { team: "Suns", market: "Total", line: "O 224.5", odds: "-110" },
  ],
}: UnlockConfirmModalProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const priceDollars = (priceCents / 100).toFixed(2);
  const balanceDollars = (currentBalanceCents / 100).toFixed(2);
  const hasSufficientBalance = currentBalanceCents >= priceCents;
  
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

  useEffect(() => {
    if (!isOpen) {
      // Reset state when modal closes
      setIsLoading(false);
      setIsSuccess(false);
      setError(null);
    }
  }, [isOpen]);

  const handleConfirm = async () => {
    if (!hasSufficientBalance) {
      if (onInsufficientBalance) {
        onInsufficientBalance();
      }
      onClose();
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      await unlockParlayWithBalance(parlayId);
      setIsSuccess(true);
      
      if (onSuccess) {
        onSuccess();
      }

      if (onConfirm) {
        onConfirm();
      }

      // Close modal after success animation
      setTimeout(() => {
        onClose();
        setIsSuccess(false);
        // Reload to refresh balance
        window.location.reload();
      }, 2000);
    } catch (err: any) {
      if (err.message === "INSUFFICIENT_BALANCE") {
        if (onInsufficientBalance) {
          onInsufficientBalance();
        }
        onClose();
      } else {
        setError(err.message || "Failed to unlock parlay");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="sm:max-w-[400px] bg-zinc-950 border-white/5 p-0 overflow-hidden rounded-[2.5rem] shadow-[0_0_50px_rgba(0,0,0,0.5)]">
          <div className="relative flex flex-col">
            
              <AnimatePresence mode="wait">
                <motion.div 
                  key="confirm"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="p-6 sm:p-8 flex flex-col items-center text-center"
                >
                  {/* HITTR. Logo */}
                  <div className="text-2xl font-black tracking-tighter text-white mb-6 flex items-center justify-center gap-1 w-full">
                    HITTR<span className="text-primary">.</span>
                  </div>

                  {/* Creator Info */}
                  <div className="w-full bg-white/[0.03] border border-white/5 rounded-2xl p-3 mb-5 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="relative">
                        <Avatar className="w-10 h-10 rounded-xl border border-white/20 bg-black">
                          <AvatarFallback className="bg-white/5 text-[10px] font-black rounded-xl">{creator.avatar}</AvatarFallback>
                        </Avatar>
                      </div>
                      <div>
                        <p className="font-black text-[10px] text-white tracking-widest uppercase mb-0.5">
                          {creator.name}
                        </p>
                        <Badge variant="outline" className="h-4 px-1.5 text-[7px] font-black uppercase border-primary/50 text-primary bg-primary/5 rounded-lg">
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
                  <div className="w-full space-y-2 mb-5">
                    <p className="text-[8px] font-black text-muted-foreground uppercase tracking-widest mb-2">Signal Preview</p>
                    <div className="space-y-1.5 max-h-[120px] overflow-y-auto pr-2 custom-scrollbar">
                      {parlaySummary.map((leg, idx) => {
                        const isVisible = parlaySummary.length > 1 ? idx === 0 : false;
                        return (
                          <div 
                            key={idx} 
                            className={`relative overflow-hidden border rounded-xl transition-all duration-500 ${
                              isVisible 
                                ? 'border-white/10 bg-white/[0.03] group-hover:bg-white/[0.05]' 
                                : 'border-white/5 bg-transparent opacity-40'
                            }`}
                          >
                            <div className={`p-3 flex items-center justify-between transition-all duration-700 ${!isVisible ? 'blur-[6px] grayscale' : ''}`}>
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
                  <div className="w-full grid grid-cols-2 gap-3 mb-5">
                    <div className="border border-white/10 bg-white/[0.02] rounded-2xl p-3">
                      <p className="text-[8px] font-black text-muted-foreground uppercase tracking-[0.2em] mb-1">Unlock Price</p>
                      <p className="text-lg font-black text-white tracking-tighter">${priceDollars}</p>
                    </div>
                    <div className="border border-white/10 bg-white/[0.02] rounded-2xl p-3">
                      <p className="text-[8px] font-black text-muted-foreground uppercase tracking-[0.2em] mb-1">Wallet Balance</p>
                      <div className="flex items-center gap-2">
                        <Wallet className="w-3 h-3 text-primary" />
                        <p className={`text-lg font-black tracking-tighter ${hasSufficientBalance ? 'text-white' : 'text-red-500'}`}>
                          ${balanceDollars}
                        </p>
                      </div>
                    </div>
                  </div>

                  {error && (
                    <div className="w-full mb-5 p-3 bg-destructive/10 text-destructive rounded-2xl text-[10px] font-black uppercase">
                      {error}
                    </div>
                  )}

                  {!hasSufficientBalance && (
                    <div className="w-full flex items-center gap-2 p-3 bg-red-500/5 border border-red-500/10 rounded-2xl mb-5">
                      <AlertCircle className="w-3.5 h-3.5 text-red-500 shrink-0" />
                      <p className="text-[8px] font-black text-red-500 uppercase tracking-widest leading-relaxed">
                        Insufficient balance. Add funds to unlock.
                      </p>
                    </div>
                  )}

                  {/* Warning */}
                  <div className="w-full flex items-center gap-2 p-3 bg-primary/5 border border-primary/10 rounded-2xl mb-5">
                    <AlertCircle className="w-3.5 h-3.5 text-primary shrink-0" />
                    <p className="text-[8px] font-black text-primary uppercase tracking-widest leading-relaxed">
                      Signal unlock is final. This unlock is non-refundable.
                    </p>
                  </div>

                  {/* Actions */}
                  <div className="w-full flex flex-col gap-2">
                    <Button 
                      onClick={handleConfirm}
                      disabled={isLoading || isSuccess || !hasSufficientBalance}
                      className="w-full h-12 bg-primary hover:bg-primary/90 text-black font-black uppercase text-xs tracking-[0.2em] rounded-2xl shadow-xl shadow-primary/20 transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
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
                        <span>Confirm & Unlock</span>
                      )}
                    </Button>
                    <Button 
                      variant="ghost"
                      onClick={onClose}
                      className="w-full h-10 text-zinc-500 hover:text-white hover:bg-white/5 font-black uppercase text-[10px] tracking-[0.2em] rounded-xl transition-all"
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
