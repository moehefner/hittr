"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Lock, Unlock, Heart, Users, Check, X } from "lucide-react";
import { unlockParlay } from "@/app/actions/unlockParlay";
import { likeParlay } from "@/app/actions/likeParlay";
import { unlikeParlay } from "@/app/actions/unlikeParlay";
import { useAuth } from "@/providers/AuthProvider";
import { getSportLogoUrl } from "@/lib/sports";
import { getTeamLogoUrl } from "@/lib/teams";
import type { PublicParlay } from "@/app/actions/getParlayById";

interface PublicParlayPageClientProps {
  parlay: PublicParlay;
}

export function PublicParlayPageClient({ parlay }: PublicParlayPageClientProps) {
  const router = useRouter();
  const { user, isAuthenticated } = useAuth();
  const [isUnlocked, setIsUnlocked] = useState(parlay.isUnlocked);
  const [isLiked, setIsLiked] = useState(parlay.is_liked_by_user);
  const [likeCount, setLikeCount] = useState(parlay.like_count);
  const [isUnlocking, setIsUnlocking] = useState(false);
  const [isLiking, setIsLiking] = useState(false);

  const isSettled = parlay.status === "won" || parlay.status === "lost";
  const isCreator = user?.id === parlay.creator_id;

  const handleUnlock = async () => {
    if (!isAuthenticated) {
      router.push(`/auth?returnTo=/parlay/${parlay.id}`);
      return;
    }

    if (isUnlocked || isCreator) {
      return;
    }

    setIsUnlocking(true);
    try {
      const result = await unlockParlay(parlay.id);
      if (result.success) {
        setIsUnlocked(true);
      }
    } catch (error: any) {
      if (error.message === "NOT_AUTHENTICATED") {
        router.push(`/auth?returnTo=/parlay/${parlay.id}`);
      }
    } finally {
      setIsUnlocking(false);
    }
  };

  const handleLike = async () => {
    if (!isAuthenticated) {
      router.push(`/auth?returnTo=/parlay/${parlay.id}`);
      return;
    }

    setIsLiking(true);
    try {
      if (isLiked) {
        await unlikeParlay(parlay.id);
        setIsLiked(false);
        setLikeCount((prev) => Math.max(0, prev - 1));
      } else {
        await likeParlay(parlay.id);
        setIsLiked(true);
        setLikeCount((prev) => prev + 1);
      }
    } catch (error) {
      // Silent fail
    } finally {
      setIsLiking(false);
    }
  };

  const getRiskColor = (risk?: string) => {
    switch (risk?.toLowerCase()) {
      case "low":
        return "bg-green-500/10 text-green-500 border-green-500/20";
      case "medium":
        return "bg-yellow-500/10 text-yellow-500 border-yellow-500/20";
      case "high":
        return "bg-red-500/10 text-red-500 border-red-500/20";
      case "extreme":
        return "bg-primary/10 text-primary border-primary/20";
      default:
        return "bg-green-500/10 text-green-500 border-green-500/20";
    }
  };

  // Calculate combined odds from legs (American odds)
  const americanToDecimal = (odds: number): number => {
    if (odds > 0) return odds / 100 + 1;
    return 100 / Math.abs(odds) + 1;
  };

  const decimalToAmerican = (decimal: number): number => {
    if (decimal >= 2) return Math.round((decimal - 1) * 100);
    return Math.round(-100 / (decimal - 1));
  };

  const formatAmerican = (odds: number): string => {
    return odds > 0 ? `+${odds}` : `${odds}`;
  };

  const combinedDecimal = parlay.legs?.reduce(
    (acc, leg) => acc * americanToDecimal(leg.odds),
    1
  ) ?? 1;
  const combinedAmerican = decimalToAmerican(combinedDecimal);
  const combinedOddsDisplay = formatAmerican(combinedAmerican);

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="container mx-auto px-4 py-12 max-w-2xl">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => router.push("/app")}
            className="text-sm font-black text-primary uppercase tracking-widest mb-6 hover:text-primary/80 transition-colors"
          >
            ← Back to Feed
          </button>
          <h1 className="text-3xl font-black uppercase tracking-tighter mb-2">Parlay Details</h1>
        </div>

        {/* Parlay Card */}
        <div className="glass-card rounded-[2.5rem] p-8 border border-white/5 space-y-6">
          {/* Creator Info */}
          <div className="flex items-center gap-4 pb-6 border-b border-white/5">
            <Avatar className="h-12 w-12 border-2 border-white/10">
              <AvatarImage src={parlay.creator_avatar_url || undefined} />
              <AvatarFallback className="bg-primary/20 text-primary font-black text-lg">
                {parlay.creator_username?.charAt(0).toUpperCase() || "U"}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <p className="text-lg font-black text-white uppercase tracking-tight">
                  {parlay.creator_username || "Unknown"}
                </p>
                {parlay.creator_is_verified && (
                  <Badge className="bg-primary/10 text-primary border-primary/20 px-2 py-0.5 text-[10px] font-black uppercase tracking-widest">
                    ✓
                  </Badge>
                )}
              </div>
              <p className="text-sm font-bold text-white/60 uppercase tracking-wide">
                {parlay.winRate} Win Rate
              </p>
            </div>
          </div>

          {/* Caption */}
          {parlay.caption && (
            <div>
              <p className="text-base font-bold text-white/90 leading-relaxed">{parlay.caption}</p>
            </div>
          )}

          {/* Risk Level */}
          {parlay.risk_level && (
            <div>
              <Badge className={`${getRiskColor(parlay.risk_level)} px-4 py-2 rounded-xl font-black text-[10px] uppercase tracking-widest`}>
                • {parlay.risk_level.toUpperCase()} RISK
              </Badge>
            </div>
          )}

          {/* Legs */}
          <div className="space-y-3">
            {parlay.legs && parlay.legs.length > 0 ? (
              parlay.legs.map((leg, index) => {
                // Visibility rules: same as feed
                // If unlocked/creator/settled: all visible
                // If locked AND only 1 leg: always blurred
                // If locked AND 2+ legs: first leg visible, rest blurred
                let isVisible = false;
                if (isUnlocked || isCreator || isSettled) {
                  isVisible = true;
                } else {
                  if (parlay.legs.length === 1) {
                    isVisible = false; // Single leg always blurred when locked
                  } else {
                    isVisible = index === 0; // First leg visible, rest blurred when locked
                  }
                }

                // Parse description (format: "TEAM • MARKET • LINE" or just "TEAM")
                const parts = leg.description.split(" • ");
                const team = parts[0] || "";
                const market = parts[1] || "";
                const line = parts[2] || "";
                const odds = formatAmerican(leg.odds);

                return (
                  <div
                    key={leg.id}
                    className={`relative border border-white/5 rounded-2xl p-4 ${
                      !isVisible && !isSettled ? "bg-white/5" : "bg-white/[0.02]"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3 flex-1">
                        {(() => {
                          const teamLogoUrl = getTeamLogoUrl(team, parlay.sport);
                          const sportLogoUrl = getSportLogoUrl(parlay.sport);
                          return teamLogoUrl ? (
                            <img
                              src={teamLogoUrl}
                              className="w-8 h-8 drop-shadow-[0_0_4px_rgba(255,255,255,0.15)]"
                              alt={team}
                              onError={(e) => {
                                e.currentTarget.style.display = "none";
                              }}
                            />
                          ) : sportLogoUrl ? (
                            <img
                              src={sportLogoUrl}
                              className="w-8 h-8 opacity-70 drop-shadow-[0_0_4px_rgba(255,255,255,0.15)]"
                              alt={parlay.sport || "sport"}
                              onError={(e) => {
                                e.currentTarget.style.display = "none";
                              }}
                            />
                          ) : null;
                        })()}
                        <div className="flex-1">
                          <p className="text-base font-black text-white uppercase tracking-tight leading-none mb-1">
                            {isVisible || isSettled ? team : "Hidden"}
                          </p>
                          {isVisible || isSettled ? (
                            <p className="text-xs font-bold text-white/60 uppercase tracking-wide">
                              {market} {line && `• ${line}`}
                            </p>
                          ) : (
                            <p className="text-xs font-bold text-white/40 uppercase tracking-wide">
                              Unlock to view
                            </p>
                          )}
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-xl font-black text-white tracking-tighter">
                          {isVisible || isSettled ? odds : "—"}
                        </p>
                      </div>
                    </div>

                    {!isVisible && !isSettled && (
                      <div className="absolute inset-0 flex items-center justify-center bg-black/40 backdrop-blur-[1px] rounded-2xl">
                        <Lock className="w-5 h-5 text-white/20" />
                      </div>
                    )}
                  </div>
                );
              })
            ) : (
              <div className="relative h-32 border border-white/5 bg-white/5 rounded-2xl flex flex-col items-center justify-center">
                <Lock className="w-8 h-8 text-white/20 mb-3" />
                <p className="text-[10px] font-black text-white/40 uppercase tracking-[0.3em]">
                  Signal Encrypted
                </p>
              </div>
            )}
          </div>

          {/* Combined Odds */}
          <div className="pt-6 border-t border-white/5">
            <div className="flex items-end justify-between">
              <div>
                <p className="text-xs font-black text-white/60 uppercase tracking-[0.2em] mb-2">
                  Combined Odds
                </p>
                <p className="text-4xl font-black text-white leading-none tracking-tighter italic">
                  {combinedOddsDisplay}
                </p>
              </div>

              {/* Status or Unlock Button */}
              {isSettled ? (
                <div
                  className={`h-14 px-10 flex items-center justify-center font-black uppercase tracking-[0.3em] border rounded-full ${
                    parlay.status === "won"
                      ? "text-green-500 border-green-500/30 bg-green-500/10"
                      : "text-red-500 border-red-500/30 bg-red-500/10"
                  }`}
                >
                  {parlay.status === "won" ? (
                    <>
                      <Check className="w-5 h-5 mr-2" />
                      Won
                    </>
                  ) : (
                    <>
                      <X className="w-5 h-5 mr-2" />
                      Lost
                    </>
                  )}
                </div>
              ) : isUnlocked || isCreator ? (
                <Button
                  size="sm"
                  className="h-14 px-10 bg-primary/20 text-primary border border-primary/30 font-black uppercase text-lg tracking-[0.2em] rounded-full cursor-default"
                  disabled
                >
                  <Unlock className="w-5 h-5 mr-2" />
                  Unlocked
                </Button>
              ) : (
                <Button
                  size="sm"
                  onClick={handleUnlock}
                  disabled={isUnlocking}
                  className="h-14 px-10 bg-primary text-black font-black uppercase text-lg tracking-[0.2em] rounded-full hover:bg-primary/90 transition-all"
                >
                  {isUnlocking
                    ? "Unlocking..."
                    : parlay.price_cents === 0
                    ? "Unlock Free"
                    : `Unlock $${(parlay.price_cents / 100).toFixed(2)}`}
                </Button>
              )}
            </div>
          </div>

          {/* Stats */}
          <div className="pt-6 border-t border-white/5 flex items-center gap-6">
            <button
              onClick={handleLike}
              disabled={isLiking || !isAuthenticated}
              className={`flex items-center gap-2 transition-colors ${
                isLiked ? "text-primary" : "text-white/40"
              } ${!isAuthenticated ? "cursor-not-allowed opacity-50" : "hover:text-primary"}`}
            >
              <Heart className={`w-5 h-5 ${isLiked ? "fill-current" : ""}`} />
              <span className="text-sm font-black uppercase tracking-wide">{likeCount}</span>
            </button>

            <div className="flex items-center gap-2 text-white/40">
              <Users className="w-5 h-5" />
              <span className="text-sm font-black uppercase tracking-wide">
                {parlay.unlock_count} unlocked
              </span>
            </div>
          </div>

          {/* CTA for logged out users */}
          {!isAuthenticated && !isUnlocked && !isSettled && (
            <div className="pt-6 border-t border-white/5">
              <Button
                onClick={() => router.push(`/auth?returnTo=/parlay/${parlay.id}`)}
                className="w-full h-14 bg-primary text-black font-black uppercase text-lg tracking-[0.2em] rounded-full hover:bg-primary/90 transition-all"
              >
                Sign up to unlock this parlay
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
