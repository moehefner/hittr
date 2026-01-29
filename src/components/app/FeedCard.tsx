"use client";

import { useState } from "react";
import { Lock, Unlock, Heart, Users, TrendingUp, Shield, LockOpen, Clock, Check, ExternalLink, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { motion, AnimatePresence } from "framer-motion";
import { ShareModal } from "./ShareModal";
import { likeParlay } from "@/app/actions/likeParlay";
import { unlikeParlay } from "@/app/actions/unlikeParlay";
import { getSportLogoUrl } from "@/lib/sports";
import { getTeamLogoUrl } from "@/lib/teams";

interface FeedCardProps {
  status?: "pending" | "won" | "lost" | "void";
  pick: {
    creator: { name: string; avatar: string; level: string; isVerified?: boolean };
    risk: string;
    odds: string;
    likes: number;
    tails: number;
    isLiked?: boolean;
    isLocked: boolean;
    unlockPrice?: string;
    winRate: string;
    caption?: string;
    unlockedAt?: string;
    picks?: { team: string; market: string; line: string; odds: string; isVisible: boolean }[];
    sport?: string;
    id?: string;
  };
  winRate?: string;
  onCreatorClick?: () => void;
  onUnlock?: () => void;
  hideUnlock?: boolean;
  compact?: boolean;
}


export function FeedCard({ status = "pending", pick, winRate, onCreatorClick, onUnlock, hideUnlock, compact }: FeedCardProps) {
  const [isLiked, setIsLiked] = useState(pick.isLiked ?? false);
  const [likeCount, setLikeCount] = useState(pick.likes);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const isSinglePick = pick.picks?.length === 1;
  const isMultiPick = (pick.picks?.length ?? 0) > 1;
  const isSettled = status === "won" || status === "lost";

  // Construct parlay URL and title for sharing
  const parlayUrl = pick.id
    ? `https://hittr.vercel.app/parlay/${pick.id}`
    : '';
  const parlayTitle = pick.caption || `${pick.creator.name}'s ${pick.risk} risk parlay at ${pick.odds} odds`;

  const getRiskColor = (risk: string) => {
    switch (risk.toLowerCase()) {
      case 'low': return {
        text: 'text-green-500',
        border: 'border-green-500/30',
        bg: 'bg-green-500',
        glow: 'shadow-[0_0_20px_rgba(34,197,94,0.15)]',
        innerBorder: 'group-hover:border-green-500/50'
      };
      case 'medium': return {
        text: 'text-yellow-500',
        border: 'border-yellow-500/30',
        bg: 'bg-yellow-500',
        glow: 'shadow-[0_0_20px_rgba(234,179,8,0.15)]',
        innerBorder: 'group-hover:border-yellow-500/50'
      };
      case 'high': return {
        text: 'text-red-500',
        border: 'border-red-500/30',
        bg: 'bg-red-500',
        glow: 'shadow-[0_0_20px_rgba(239,68,68,0.15)]',
        innerBorder: 'group-hover:border-red-500/50'
      };
      case 'extreme': return {
        text: 'text-primary',
        border: 'border-primary/30',
        bg: 'bg-primary',
        glow: 'shadow-[0_0_20px_rgba(255,107,0,0.15)]',
        innerBorder: 'group-hover:border-primary/50'
      };
      case 'orange': return {
        text: 'text-orange-500',
        border: 'border-orange-500/30',
        bg: 'bg-orange-500',
        glow: 'shadow-[0_0_20px_rgba(249,115,22,0.15)]',
        innerBorder: 'group-hover:border-orange-500/50'
      };
      default: return {
        text: 'text-green-500',
        border: 'border-green-500/30',
        bg: 'bg-green-500',
        glow: 'shadow-[0_0_20px_rgba(34,197,94,0.15)]',
        innerBorder: 'group-hover:border-green-500/50'
      };
    }
  };

  const getWRColor = (wr: string) => {
    const rate = parseFloat(wr.replace('%', ''));
    if (isNaN(rate) || rate < 50) return 'text-white';
    if (rate <= 65) return 'text-yellow-500';
    return 'text-green-500';
  };

  const risk = getRiskColor(pick.risk);

    return (
      <motion.div 
        whileHover={{ y: -4, scale: 1.01 }}
        className={`group relative bg-black border ${risk.border} ${risk.innerBorder} transition-all duration-500 overflow-hidden flex flex-col h-full ${(!pick.isLocked && !isSettled) ? risk.glow : ''}`}
      >
        {/* Risk Indicator Strip */}
        <div className={`h-1 w-full ${risk.bg} opacity-80 group-hover:opacity-100 transition-opacity`} />
  
        <div className="p-5 flex flex-col h-full relative z-10">
        {/* Picks Content */}
        <div className="flex items-start justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="relative" onClick={onCreatorClick ? (e) => { 
              e.stopPropagation(); 
              onCreatorClick(); 
            } : undefined}>
              <Avatar className="w-10 h-10 rounded-none border border-white/10 cursor-pointer group-hover:border-primary/50 transition-colors bg-black">
                <AvatarImage src={pick.creator.avatar} />
                <AvatarFallback className="bg-white/5 text-[10px] font-black rounded-none">{pick.creator.avatar}</AvatarFallback>
              </Avatar>
            </div>
              <div>
                    <div className="flex items-center gap-1.5">
                      <span 
                        className="font-black text-sm text-white tracking-widest uppercase cursor-pointer hover:text-primary transition-colors"
                        onClick={onCreatorClick ? (e) => { 
                          e.stopPropagation(); 
                          onCreatorClick(); 
                        } : undefined}
                      >
                        {pick.creator.name}
                      </span>
                      {pick.creator.isVerified && (
                        <div className="w-4 h-4 bg-primary rounded-full flex items-center justify-center">
                          <Check className="w-2.5 h-2.5 text-white stroke-[3]" />
                        </div>
                      )}
                    </div>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="text-xs font-black uppercase tracking-tighter">
                    <span className={getWRColor(pick.winRate)}>{pick.winRate}</span> <span className="text-white">Winrate</span>
                  </span>
                </div>
              </div>
  
          </div>
  
          {/* Risk Level Badge */}
          <div className="flex flex-col items-end gap-1 pt-1">
            <div className="flex items-center gap-2">
              <div className={`w-2 h-2 rounded-full ${risk.bg} animate-pulse`} />
              <span className={`text-[13px] font-black uppercase tracking-widest ${risk.text}`}>{pick.risk} Risk</span>
            </div>
          </div>
        </div>

        {/* Caption + unlocked count */}
        {pick.caption && (
          <div className="mb-6 px-1 flex items-center justify-between">
            <p className="text-base font-bold text-white leading-relaxed">
              {pick.caption}
            </p>
            <span className="text-sm font-black uppercase tracking-normal text-white whitespace-nowrap ml-4">
              <span className="text-primary italic">{pick.tails}</span>&nbsp; users unlocked 🔥
            </span>
          </div>
        )}
        {!pick.caption && (
          <div className="mb-6 px-1 flex items-center justify-end">
            <span className="text-sm font-black uppercase tracking-normal text-white whitespace-nowrap">
              <span className="text-primary italic">{pick.tails}</span>&nbsp; users unlocked 🔥
            </span>
          </div>
        )}

        {/* Picks Content */}
        <div className="flex-grow space-y-2.5 mb-6">
          {pick.picks?.map((p, idx) => (
              <div 
                key={idx} 
                className={`relative overflow-hidden border transition-all duration-500 ${
                  (p.isVisible || isSettled) 
                    ? 'border-white/10 bg-white/[0.03] group-hover:bg-white/[0.05]' 
                    : 'border-white/5 bg-transparent opacity-40'
                }`}
              >
<div className={`p-3.5 flex items-center justify-between transition-all duration-700 ${(!p.isVisible && !isSettled) ? 'blur-[6px] grayscale' : ''}`}>
                  <div className="flex items-center gap-3">
                    {(() => {
                      const teamLogoUrl = getTeamLogoUrl(p.team, pick.sport);
                      const sportLogoUrl = getSportLogoUrl(pick.sport);
                      return teamLogoUrl ? (
                        <img src={teamLogoUrl} className="w-6 h-6 mr-2 drop-shadow-[0_0_4px_rgba(255,255,255,0.15)]" alt={p.team} onError={(e) => { e.currentTarget.style.display = 'none'; }} />
                      ) : sportLogoUrl ? (
                        <img src={sportLogoUrl} className="w-6 h-6 mr-2 opacity-70 drop-shadow-[0_0_4px_rgba(255,255,255,0.15)]" alt={pick.sport || "sport"} onError={(e) => { e.currentTarget.style.display = 'none'; }} />
                      ) : null;
                    })()}
                  <div>
                    <p className="text-sm font-black text-white uppercase tracking-wider leading-none mb-1">{p.team}</p>
                    <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">{p.market} • {p.line}</p>
                  </div>
                </div>
                  <div className="text-right">
                    <p className="text-xl font-black text-white tracking-tighter">{p.odds}</p>
                  </div>
              </div>
              
              {!p.isVisible && !isSettled && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/40 backdrop-blur-[1px]">
                  <Lock className="w-3.5 h-3.5 text-white/20" />
                </div>
              )}
            </div>
          ))}
          
          {!pick.picks && (
            <div className="relative h-28 border border-white/5 bg-transparent flex flex-col items-center justify-center group/lock">
              <div className="relative">
                <Lock className="w-7 h-7 text-muted-foreground/40 mb-3 group-hover/lock:scale-110 transition-transform" />
                <div className="absolute inset-0 bg-primary/20 blur-xl opacity-0 group-hover/lock:opacity-100 transition-opacity" />
              </div>
              <p className="text-[10px] font-black text-muted-foreground/40 uppercase tracking-[0.3em]">Signal Encrypted</p>
            </div>
          )}
        </div>

        {/* Footer */}
        {!hideUnlock && (
          <div className="pt-5 border-t border-white/5 flex items-end justify-between mt-auto">
            <div className="space-y-1.5">
              <div className="flex flex-col">
                <span className={`${compact ? 'text-xs' : 'text-sm'} font-black text-muted-foreground/60 uppercase tracking-[0.2em] mb-1`}>Combined Odds</span>
                <span className={`${compact ? 'text-2xl' : 'text-4xl'} font-black text-white leading-none tracking-tighter italic`}>{pick.odds}</span>
                </div>
              </div>
  
                      {isSettled ? (
                      <motion.div
                        initial={{ opacity: 0, scale: status === "won" ? 0.95 : 1 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.2, ease: "easeOut" }}
                        className={`${compact ? 'h-9 px-6 text-[10px]' : 'h-11 px-10 text-[12px]'} flex items-center justify-center font-black uppercase tracking-[0.3em] cursor-default border bg-black border-primary shadow-[0_0_15px_rgba(255,107,0,0.1)] rounded-full ${
                          status === "won" 
                            ? "text-green-500" 
                            : "text-red-500"
                        }`}
                      >
                        {status}
                      </motion.div>
  
                  ) : (
                    pick.isLocked ? (
                      <Button 
                        size="sm" 
                        className={`group/btn relative ${compact ? 'h-10 px-5' : 'h-14 px-10'} bg-primary text-black font-black uppercase text-sm tracking-[0.2em] rounded-full overflow-hidden transition-all hover:scale-[1.05]`}
                         onClick={onUnlock}
                       >
                         <div className="absolute inset-0 bg-white/20 translate-x-[-100%] group-hover/btn:translate-x-[100%] transition-transform duration-500" />
                         <span className={`relative z-10 font-black ${compact ? 'text-sm' : 'text-lg'}`}>Unlock {pick.unlockPrice}</span>
                      </Button>
                    ) : (
                      <Button 
                        size="sm" 
                        className={`group/btn relative ${compact ? 'h-10 px-5' : 'h-14 px-10'} bg-primary text-black font-black uppercase text-sm tracking-[0.2em] rounded-full overflow-hidden transition-all hover:scale-[1.05]`}
                      >
                        <div className="absolute inset-0 bg-white/20 translate-x-[-100%] group-hover/btn:translate-x-[100%] transition-transform duration-500" />
                        <span className={`relative z-10 flex items-center gap-2 font-black ${compact ? 'text-sm' : 'text-lg'}`}>
                          <Unlock className={`${compact ? 'w-3 h-3' : 'w-4 h-4'}`} />
                          Unlocked
                        </span>
                      </Button>
                    )
                  )}
            </div>
  
        )}
      </div>

        {/* Engagement Bar */}
        <div className="border-t border-white/5 bg-white/[0.02] grid grid-cols-2 divide-x divide-white/5 relative z-10">
          <button 
            onClick={async () => {
              if (!pick.id) return;
              
              const previousLiked = isLiked;
              const previousCount = likeCount;
              
              // Optimistic update
              setIsLiked(!isLiked);
              setLikeCount(prev => prev + (previousLiked ? -1 : 1));
              
              try {
                if (previousLiked) {
                  const result = await unlikeParlay(pick.id);
                  if (!result.success) {
                    // Roll back on error
                    setIsLiked(previousLiked);
                    setLikeCount(previousCount);
                  }
                } else {
                  const result = await likeParlay(pick.id);
                  if (!result.success) {
                    // Roll back on error
                    setIsLiked(previousLiked);
                    setLikeCount(previousCount);
                  }
                }
              } catch (error) {
                // Roll back on error
                setIsLiked(previousLiked);
                setLikeCount(previousCount);
                console.error("Error toggling like:", error);
              }
            }}
            className="flex flex-col items-center justify-center py-4 gap-1.5 group/like transition-all hover:bg-white/[0.02]"
          >
            <div className="relative">
              <Heart 
                className={`w-4 h-4 transition-all duration-300 ${
                  isLiked ? 'fill-primary text-primary scale-110' : 'text-white/40 group-hover/like:text-primary'
                }`} 
              />
              <AnimatePresence>
                {isLiked && (
                  <div className="absolute inset-0 pointer-events-none">
                    {[...Array(3)].map((_, i) => (
                      <motion.div
                        key={i}
                        initial={{ scale: 0.2, opacity: 1, y: 0, x: 0 }}
                        animate={{ 
                          scale: [0.2, 2, 2.5], 
                          opacity: [1, 1, 0], 
                          y: -80 - (i * 30),
                          x: (i - 1) * 30,
                          rotate: (i - 1) * 20
                        }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 1, ease: "easeOut" }}
                        className="absolute inset-0 flex items-center justify-center text-primary"
                      >
                        <Heart className="w-8 h-8 fill-current drop-shadow-[0_0_10px_rgba(255,107,0,0.5)]" />
                      </motion.div>
                    ))}
                  </div>
                )}
              </AnimatePresence>
            </div>
            <span className={`text-[9px] font-black uppercase tracking-[0.15em] transition-colors ${
              isLiked ? 'text-primary' : 'text-white/40 group-hover/like:text-primary'
            }`}>
              {likeCount}
            </span>
          </button>

          <button 
            onClick={() => setIsShareModalOpen(true)}
            className="flex flex-col items-center justify-center py-4 gap-1.5 group/share transition-all hover:bg-white/[0.02]"
          >
            <Share2 className="w-4 h-4 text-white/40 group-hover/share:text-primary transition-colors" />
            <span className="text-[9px] font-black text-white/40 uppercase tracking-[0.15em] group-hover/share:text-primary">Share</span>
          </button>
        </div>

      <ShareModal
        isOpen={isShareModalOpen}
        onClose={() => setIsShareModalOpen(false)}
        parlayUrl={parlayUrl}
        parlayTitle={parlayTitle}
      />
    </motion.div>
  );
}
