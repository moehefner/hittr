"use client";

import { useContext } from "react";
import { FeedCard } from "@/components/app/FeedCard";
import { FeedUnlockContext } from "./FeedUnlockContext";

type ParlayLeg = {
  id: string;
  description: string;
  odds: number; // American odds (e.g. -110, +425)
};

type FeedParlay = {
  id: string;
  creator_username: string | null;
  caption: string | null;
  sport: string | null;
  risk_level: string | null;
  locked: boolean;
  price_cents: number | null;
  legs: ParlayLeg[];
};

type Props = {
  parlays: FeedParlay[];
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

export default function ParlayFeedClient({ parlays }: Props) {
  const onUnlock = useContext(FeedUnlockContext);

  if (!parlays || parlays.length === 0) {
    return (
      <div className="text-sm text-neutral-500 text-center py-10">
        No parlays yet.
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {parlays.map((parlay) => {
        // Combined odds calculation
        const combinedDecimal = parlay.legs.reduce(
          (acc, leg) => acc * americanToDecimal(leg.odds),
          1
        );

        const combinedAmerican = decimalToAmerican(combinedDecimal);
        const combinedOdds = formatAmerican(combinedAmerican);

        return (
          <FeedCard
            key={parlay.id}
            pick={{
              creator: {
                name: parlay.creator_username ?? "Unknown",
                avatar: (parlay.creator_username ?? "U")
                  .slice(0, 2)
                  .toUpperCase(),
                level: "1",
              },
              caption: parlay.caption ?? undefined,
              risk: parlay.risk_level ?? "low",
              odds: combinedOdds,
              likes: 0,
              tails: 0,
              winRate: "60%",
              isLocked: parlay.locked,
              unlockPrice:
                parlay.price_cents === null || parlay.price_cents === 0
                  ? "Free"
                  : `$${(parlay.price_cents / 100).toFixed(2)}`,
              picks: parlay.legs.map((leg) => ({
                team: leg.description,
                market: "",
                line: "",
                odds: formatAmerican(leg.odds),
                isVisible: !parlay.locked,
              })),
            }}
            onUnlock={
              parlay.locked && onUnlock
                ? () => onUnlock(parlay)
                : undefined
            }
          />
        );
      })}
    </div>
  );
}
