"use client";

import React from "react";
import clsx from "clsx";

type ParlayLeg = {
  id: string;
  description: string;
  odds: number;
};

type ParlayCardProps = {
  id: string;
  creatorUsername: string;
  creatorLevel?: number | null;
  sport: string;
  confidence: string;
  isLocked: boolean;
  price?: number | null;
  legs?: ParlayLeg[];
  onUnlock?: () => void; // REQUIRED for locked cards
};

export default function ParlayCard({
  id,
  creatorUsername,
  creatorLevel,
  sport,
  confidence,
  isLocked,
  price,
  legs,
  onUnlock,
}: ParlayCardProps) {

  return (
    <div className="rounded-xl border border-neutral-800 bg-neutral-950 p-4 space-y-3">
      {/* Header */}
      <div className="flex items-center justify-between text-sm text-neutral-400">
        <div>
          @{creatorUsername}
          {creatorLevel !== null && creatorLevel !== undefined && (
            <span className="ml-2 text-xs text-neutral-500">
              L{creatorLevel}
            </span>
          )}
        </div>
        <div>{sport}</div>
      </div>

      {/* Legs */}
      <div className="space-y-2 relative">
        {legs?.map((leg) => (
          <div
            key={leg.id}
            className={clsx(
              "rounded-md bg-neutral-900 px-3 py-2 text-sm transition",
              isLocked && "blur-sm"
            )}
          >
            {leg.description}
          </div>
        ))}

        {isLocked && (
          <div className="absolute inset-0 flex items-center justify-center">
            <button
              onClick={onUnlock}
              className="rounded-lg bg-black/80 px-4 py-2 text-sm font-medium text-white hover:bg-black/90"
            >
              Unlock to view {price ? `· $${price}` : "· Free"}
            </button>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between text-xs text-neutral-400">
        <div>Confidence: {confidence}</div>
        <div
          className={clsx(
            "rounded-full px-3 py-1 text-xs font-medium",
            isLocked
              ? "bg-orange-500/10 text-orange-400"
              : "bg-green-500/10 text-green-400"
          )}
        >
          {isLocked ? "Locked" : "Free"}
        </div>
      </div>
    </div>
  );
}

