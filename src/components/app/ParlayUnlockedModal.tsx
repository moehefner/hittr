"use client";

import { Dialog, DialogContent } from "@/components/ui/dialog";
import { FeedCard } from "@/components/app/FeedCard";

// Odds calculation helpers (same as ParlayFeedClient)
function americanToDecimal(odds: number): number {
  if (odds > 0) return odds / 100 + 1;
  return 100 / Math.abs(odds) + 1;
}

function decimalToAmerican(decimal: number): number {
  if (decimal >= 2) return Math.round((decimal - 1) * 100);
  return Math.round(-100 / (decimal - 1));
}

function formatAmerican(odds: number): string {
  return odds > 0 ? `+${odds}` : `${odds}`;
}

interface ParlayUnlockedModalProps {
  isOpen: boolean;
  onClose: () => void;
  parlay: any; // FeedParlay object from getFeedParlays
}

export function ParlayUnlockedModal({ 
  isOpen, 
  onClose, 
  parlay
}: ParlayUnlockedModalProps) {
  if (!parlay) return null;

  // Calculate combined odds (same logic as ParlayFeedClient)
  const combinedDecimal = (parlay.legs || []).reduce(
    (acc: number, leg: any) => acc * americanToDecimal(leg.odds),
    1
  );
  const combinedAmerican = decimalToAmerican(combinedDecimal);
  const combinedOdds = formatAmerican(combinedAmerican);

  // Transform FeedParlay to FeedCard format
  const feedCardPick = {
    id: parlay.id,
    creator: {
      name: parlay.creator_username ?? "Unknown",
      avatar: parlay.creator_avatar_url ?? (parlay.creator_username ?? "U").slice(0, 2).toUpperCase(),
      level: "1", // Not used but required by interface
      isVerified: parlay.creator_is_verified ?? false,
    },
    caption: parlay.caption ?? undefined,
    risk: parlay.risk_level ?? "medium",
    odds: combinedOdds,
    likes: parlay.like_count ?? 0,
    tails: parlay.unlock_count ?? 0,
    isLiked: parlay.is_liked_by_user ?? false,
    winRate: parlay.winRate,
    isLocked: false, // Force unlocked
    unlockPrice: parlay.price_cents === null || parlay.price_cents === 0
      ? "Free"
      : `$${(parlay.price_cents / 100).toFixed(2)}`,
    sport: parlay.sport ?? undefined,
    picks: (parlay.legs || []).map((leg: any, legIdx: number) => {
      // Parse description (format: "TEAM • MARKET • LINE" or just "TEAM")
      const parts = (leg.description || "").split(" • ");
      const team = parts[0] || "";
      const market = parts[1] || "";
      const line = parts[2] || "";
      
      return {
        team,
        market,
        line,
        odds: formatAmerican(leg.odds),
        isVisible: true, // All picks visible when unlocked
      };
    }),
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl bg-transparent border-none p-0 overflow-visible outline-none">
        <FeedCard
          status={parlay.status}
          pick={feedCardPick}
          winRate={parlay.winRate}
          hideUnlock={true} // Hide unlock button (already unlocked)
          onCreatorClick={undefined} // Disable creator click in modal
        />
      </DialogContent>
    </Dialog>
  );
}
