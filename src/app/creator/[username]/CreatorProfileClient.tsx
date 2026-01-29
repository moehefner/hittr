"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Shield, 
  Trophy, 
  Zap, 
  TrendingUp, 
  CheckCircle2,
  Clock,
  Users,
  BarChart3,
  ArrowLeft,
  Share2,
  Check,
  Target,
  Sparkles
} from "lucide-react";
import { FeedCard } from "@/components/app/FeedCard";
import Link from "next/link";
import { UnlockConfirmModal } from "@/components/app/UnlockConfirmModal";
import { ParlayUnlockedModal } from "@/components/app/ParlayUnlockedModal";
import { ShareModal } from "@/components/app/ShareModal";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { followCreator } from "@/app/actions/followCreator";
import { unfollowCreator } from "@/app/actions/unfollowCreator";

interface CreatorProfileClientProps {
  username: string;
  creatorId: string;
  avatarUrl?: string | null;
  bio?: string | null;
  isVerified: boolean;
  followerCount: number;
  joinedAt: string;
  isFollowingInitial: boolean;
  parlays?: any[];
  winRate?: string;
  wins: number;
  losses: number;
  dashboardStats?: {
    profileViews: number;
    totalUnlocks: number;
    revenue: number;
    conversion: number;
  } | null;
}

export function CreatorProfileClient({
  username,
  creatorId,
  avatarUrl,
  bio,
  isVerified,
  followerCount: initialFollowerCount,
  joinedAt,
  isFollowingInitial,
  parlays = [],
  winRate = "--",
  wins,
  losses,
  dashboardStats = null,
}: CreatorProfileClientProps) {
  const [parlayToUnlock, setParlayToUnlock] = useState<any>(null);
  const [unlockedParlay, setUnlockedParlay] = useState<any>(null);
  const [isUnlocking, setIsUnlocking] = useState(false);
  const [unlockSuccess, setUnlockSuccess] = useState(false);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [isFollowing, setIsFollowing] = useState(isFollowingInitial);
  const [followersCount, setFollowersCount] = useState(initialFollowerCount);

  const handleUnlockClick = (pick: any) => {
    setParlayToUnlock(pick);
  };

  const handleConfirmUnlock = () => {
    setIsUnlocking(true);
    const targetParlay = parlayToUnlock;
    
    setTimeout(() => {
      setIsUnlocking(false);
      setUnlockSuccess(true);
      
      setTimeout(() => {
        setUnlockSuccess(false);
        setParlayToUnlock(null);
        
        setTimeout(() => {
          if (targetParlay) {
            setUnlockedParlay(targetParlay);
          }
        }, 100);
      }, 2500); 
    }, 2000);
  };

  const totalPicks = parlays.reduce((sum, parlay) => {
    return sum + (Array.isArray(parlay.parlay_legs) ? parlay.parlay_legs.length : 0);
  }, 0);

  const getWRColor = (wr: string) => {
    const rate = parseFloat(wr.replace('%', ''));
    if (isNaN(rate) || rate < 50) return 'text-white';
    if (rate <= 65) return 'text-yellow-500';
    return 'text-green-500';
  };

  const creatorStats = [
    { label: "Win Rate", value: winRate || "68.2%", icon: CheckCircle2, trend: "", color: getWRColor(winRate || "68.2%"), isWinLoss: false },
    { label: "Win/Loss", value: `W-${wins} / L-${losses}`, icon: Zap, trend: "", color: "text-white", isWinLoss: true, wins, losses },
    { label: "Total Picks", value: totalPicks.toString(), icon: BarChart3, trend: "", color: "text-white", isWinLoss: false },
  ];

  return (
    <div className="min-h-screen hero-gradient text-white font-sans selection:bg-primary/20">
      
      <main className="container mx-auto px-4 pt-8 pb-12 max-w-5xl">
        <Link href="/app" className="inline-flex items-center gap-2 text-sm font-black uppercase tracking-tight text-white/40 hover:text-white transition-all mb-10 group">
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          Back to app
        </Link>

        <section className="mb-16">
          <div className="flex flex-col items-center text-center mb-12">
              <Avatar className="w-24 h-24 rounded-none border border-white/10 bg-zinc-900 mb-8">
                <AvatarImage src={avatarUrl || undefined} />
                <AvatarFallback className="bg-zinc-900 text-3xl font-black uppercase tracking-tighter text-white/80">
                  {username.substring(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              
              <div className="flex items-center gap-3 mb-3">
                <h1 className="text-4xl font-black uppercase tracking-tighter text-white">{username}</h1>
                {isVerified && (
                  <div className="w-4 h-4 bg-primary rounded-full flex items-center justify-center">
                    <Check className="w-2.5 h-2.5 text-white" />
                  </div>
                )}
              </div>
              
              {bio && (
                <p className="text-sm font-black text-white mb-4">{bio}</p>
              )}
              
                <p className="text-base font-black uppercase tracking-tight text-white/60 mb-8">
                  <span className="text-orange-500 text-2xl">{followersCount.toLocaleString()}</span> <span className="text-white">followers</span>
                </p>
              
              <div className="flex items-center gap-3 mb-4">
                <Button 
                  onClick={async () => {
                    const previousFollowing = isFollowing;
                    const previousCount = followersCount;
                    
                    // Optimistic update
                    setIsFollowing(!isFollowing);
                    setFollowersCount(prev => prev + (previousFollowing ? -1 : 1));
                    
                    try {
                      if (previousFollowing) {
                        const result = await unfollowCreator(creatorId);
                        if (!result.success) {
                          // Roll back on error
                          setIsFollowing(previousFollowing);
                          setFollowersCount(previousCount);
                        }
                      } else {
                        const result = await followCreator(creatorId);
                        if (!result.success) {
                          // Roll back on error
                          setIsFollowing(previousFollowing);
                          setFollowersCount(previousCount);
                        }
                      }
                    } catch (error) {
                      // Roll back on error
                      setIsFollowing(previousFollowing);
                      setFollowersCount(previousCount);
                      console.error("Error toggling follow:", error);
                    }
                  }}
                  className={`h-10 px-6 text-black text-sm font-black uppercase tracking-wide rounded-full transition-all ${
                    isFollowing 
                      ? "bg-white/10 hover:bg-white/20 text-white border border-white/20" 
                      : "bg-primary hover:bg-primary/90"
                  }`}
                >
                  {isFollowing ? "Following" : "Follow"}
                </Button>
<Button variant="ghost" className="h-10 px-4 bg-white/5 text-white/70 text-sm font-black rounded-full border border-white/10 hover:bg-white/10 transition-all" onClick={() => setIsShareModalOpen(true)}>
                    <Share2 className="w-4 h-4" />
                  </Button>
              </div>
              
              {joinedAt && (
                <p className="text-sm font-black uppercase tracking-[0.2em] text-white/40">Joined {joinedAt}</p>
              )}
            </div>

          <div className="grid grid-cols-3 gap-4 max-w-xl mx-auto">
            {creatorStats.map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="py-6 px-4 text-center border-t border-white/5 hover:border-white/10 transition-all"
              >
                <p className="text-xs font-black text-white uppercase tracking-[0.2em] mb-3">{stat.label}</p>
                {stat.isWinLoss ? (
                  <p className="text-xl font-black uppercase tracking-tighter">
                    <span className="text-green-500">W</span>
                    <span className="text-white">-{stat.wins} / </span>
                    <span className="text-red-500">L</span>
                    <span className="text-white">-{stat.losses}</span>
                  </p>
                ) : (
                  <p className={cn("text-3xl font-black uppercase tracking-tighter", stat.color)}>{stat.value}</p>
                )}
              </motion.div>
            ))}
          </div>
        </section>

        {/* Recent Parlays Feed */}
        <section className="space-y-8">
          <h2 className="text-xl font-black uppercase tracking-tighter text-white/80 border-b border-white/5 pb-4">
            Recent Signals
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {parlays.length > 0 ? (
              parlays.map((parlay) => {
                const legs = Array.isArray(parlay.parlay_legs) ? parlay.parlay_legs : [];
                const combinedDecimal = legs.reduce(
                  (acc: number, leg: any) => {
                    const odds = leg.odds || 0;
                    const decimal = odds > 0 ? odds / 100 + 1 : 100 / Math.abs(odds) + 1;
                    return acc * decimal;
                  },
                  1
                );
                const combinedAmerican = combinedDecimal >= 2 
                  ? Math.round((combinedDecimal - 1) * 100)
                  : Math.round(-100 / (combinedDecimal - 1));
                const combinedOdds = combinedAmerican > 0 ? `+${combinedAmerican}` : `${combinedAmerican}`;
                const isSettled = parlay.status === "won" || parlay.status === "lost";

                return (
                  <FeedCard
                    key={parlay.id}
                    pick={{
                      creator: {
                        name: username,
                        avatar: username.substring(0, 2).toUpperCase(),
                        level: "1",
                      },
                      caption: parlay.caption || undefined,
                      risk: parlay.risk_level || "medium",
                      odds: combinedOdds,
                      likes: parlay.like_count || 0,
                      tails: parlay.unlock_count || 0,
                      isLiked: parlay.is_liked_by_user || false,
                      id: parlay.id,
                      winRate: winRate,
                      isLocked: parlay.locked || false,
                      unlockPrice: parlay.price_cents && parlay.price_cents > 0
                        ? `$${(parlay.price_cents / 100).toFixed(2)}`
                        : "Free",
                      sport: parlay.sport || undefined,
                      picks: legs.map((leg: any) => ({
                        team: leg.description || "",
                        market: "",
                        line: "",
                        odds: leg.odds ? (leg.odds > 0 ? `+${leg.odds}` : leg.odds.toString()) : "",
                        isVisible: !parlay.locked || isSettled,
                      })),
                    }}
                    status={(parlay.status || "pending") as "pending" | "won" | "lost" | "void"}
                    winRate={winRate}
                    onUnlock={
                      parlay.locked && parlay.status === "pending"
                        ? () => handleUnlockClick(parlay)
                        : undefined
                    }
                    compact
                  />
                );
              })
            ) : (
              <div className="col-span-full text-center py-12 text-zinc-500">
                <p className="text-sm font-black uppercase tracking-widest">No parlays posted yet</p>
              </div>
            )}
          </div>
        </section>
      </main>

      {parlayToUnlock && (
        <UnlockConfirmModal
          isOpen={!!parlayToUnlock}
          onClose={() => setParlayToUnlock(null)}
          onConfirm={handleConfirmUnlock}
          parlayId={parlayToUnlock.id || ""}
          priceCents={parlayToUnlock.unlockPrice ? parseFloat(parlayToUnlock.unlockPrice.replace("$", "")) * 100 : 0}
          currentBalanceCents={0}
          creator={parlayToUnlock?.creator}
          parlaySummary={parlayToUnlock?.picks as any}
        />
      )}

      <ParlayUnlockedModal 
        isOpen={!!unlockedParlay}
        onClose={() => setUnlockedParlay(null)}
        creator={unlockedParlay?.creator || { name: "", avatar: "", level: "" }}
        risk={unlockedParlay?.risk || ""}
        picks={unlockedParlay?.picks || []}
        totalOdds={unlockedParlay?.odds || ""}
      />

        <ShareModal
          isOpen={isShareModalOpen}
          onClose={() => setIsShareModalOpen(false)}
          parlayUrl={typeof window !== "undefined" ? window.location.href : `https://hittr.com/creator/${username}`}
          parlayTitle={`Check out ${username}'s profile on Hittr!`}
        />
      </div>
  );
}
