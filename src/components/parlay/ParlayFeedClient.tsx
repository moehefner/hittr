"use client";

import { useContext } from "react";
import { FeedCard } from "@/components/app/FeedCard";
import { FeedUnlockContext } from "./FeedUnlockContext";
import { motion, AnimatePresence } from "framer-motion";

type ParlayLeg = {
  id: string;
  description: string;
  odds: number; // American odds (e.g. -110, +425)
};

type FeedParlay = {
  id: string;
  creator_username: string | null;
  creator_avatar_url?: string | null;
  creator_is_verified?: boolean;
  caption: string | null;
  sport: string | null;
  risk_level: string | null;
  locked: boolean;
  price_cents: number | null;
  status: "pending" | "won" | "lost" | "void";
  winRate: string;
  unlock_count: number;
  like_count: number;
  is_liked_by_user: boolean;
  legs: ParlayLeg[];
};

type Props = {
  parlays: FeedParlay[];
  onCreatorClick?: (parlay: FeedParlay) => void;
};

/* ---------------- ODDS HELPERS ---------------- */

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

/* ------------------------------------------------ */

export default function ParlayFeedClient({ parlays, onCreatorClick }: Props) {
  const onUnlock = useContext(FeedUnlockContext);

  if (!parlays || parlays.length === 0) {
    return (
      <div className="text-sm text-neutral-500 text-center py-10">
        No parlays yet.
      </div>
    );
  }

  return (
    <div className="space-y-6 mt-6">
      <AnimatePresence mode="popLayout">
        {parlays.map((parlay) => {
          // Combined odds calculation
          const combinedDecimal = parlay.legs.reduce(
            (acc, leg) => acc * americanToDecimal(leg.odds),
            1
          );

          const combinedAmerican = decimalToAmerican(combinedDecimal);
          const combinedOdds = formatAmerican(combinedAmerican);

          return (
            <motion.div
              key={parlay.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.3 }}
            >
              <FeedCard
                pick={{
                  id: parlay.id,
                  creator: {
                    name: parlay.creator_username ?? "Unknown",
                    avatar: parlay.creator_avatar_url ?? (parlay.creator_username ?? "U")
                      .slice(0, 2)
                      .toUpperCase(),
                    level: "1",
                    isVerified: parlay.creator_is_verified ?? false,
                  },
                  caption: parlay.caption ?? undefined,
                  risk: parlay.risk_level ?? "low",
                  odds: combinedOdds,
                  likes: parlay.like_count ?? 0,
                  tails: parlay.unlock_count ?? 0,
                  isLiked: parlay.is_liked_by_user ?? false,
                  winRate: parlay.winRate,
                  isLocked: parlay.locked,
                  unlockPrice:
                    parlay.price_cents === null || parlay.price_cents === 0
                      ? "Free"
                      : `$${(parlay.price_cents / 100).toFixed(2)}`,
                  sport: parlay.sport ?? undefined,
                  picks: parlay.legs.map((leg, legIdx) => {
                    // If unlocked: all legs visible
                    // If locked AND only 1 leg: always blurred
                    // If locked AND 2+ legs: first leg visible, rest blurred
                    let isVisible = false;
                    if (!parlay.locked) {
                      isVisible = true;
                    } else {
                      if (parlay.legs.length === 1) {
                        isVisible = false; // Single leg always blurred when locked
                      } else {
                        isVisible = legIdx === 0; // First leg visible, rest blurred when locked
                      }
                    }
                    return {
                      team: leg.description,
                      market: "",
                      line: "",
                      odds: formatAmerican(leg.odds),
                      isVisible,
                    };
                  }),
                }}
                status={parlay.status}
                winRate={parlay.winRate}
                onCreatorClick={onCreatorClick ? () => onCreatorClick(parlay) : undefined}
                onUnlock={
                  parlay.locked && parlay.status === "pending" && onUnlock
                    ? () => onUnlock(parlay)
                    : undefined
                }
              />
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
