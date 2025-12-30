"use client";

import React, { useState } from "react";
import clsx from "clsx";
import { useRouter } from "next/navigation";
import { useAuth } from "@/providers/AuthProvider";
import { unlockParlay } from "@/app/app/actions/unlockParlay";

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
  onUnlock?: () => void;
  onInsufficientBalance?: () => void;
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
  onInsufficientBalance,
}: ParlayCardProps) {
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  const [unlocking, setUnlocking] = useState(false);

  const handleUnlockClick = async () => {
    if (!isAuthenticated) {
      router.push("/auth");
      return;
    }

    setUnlocking(true);

    const result = await unlockParlay(id);

    setUnlocking(false);

    if (!result.success) {
      if (result.reason === "INSUFFICIENT_BALANCE") {
        onInsufficientBalance?.();
        return;
      }
      return;
    }

    onUnlock?.();
  };

  // If legs exist, render them normally
  // If legs don't exist, show blur/lock overlay
  const hasLegs = legs && legs.length > 0;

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
      <div className="space-y-2">
        {hasLegs ? (
          // If legs exist, render them normally
          legs.map((leg) => (
            <div
              key={leg.id}
              className="rounded-md bg-neutral-900 px-3 py-2 text-sm"
            >
              {leg.description}
            </div>
          ))
        ) : (
          // If legs don't exist, show blur/lock overlay
          <div className="relative">
            <div className="space-y-2 blur-sm pointer-events-none">
              <div className="rounded-md bg-neutral-900 px-3 py-2 text-sm">
                Locked content
              </div>
            </div>

            <div className="absolute inset-0 flex items-center justify-center">
              <button
                onClick={handleUnlockClick}
                disabled={unlocking}
                className="rounded-lg bg-black/80 px-4 py-2 text-sm font-medium text-white hover:bg-black/90 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Unlock to view full parlay
                {price ? ` · $${price}` : ""}
              </button>
            </div>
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

