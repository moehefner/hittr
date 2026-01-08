"use client";

import { createContext } from "react";

type FeedParlay = {
  id: string;
  creator_username: string | null;
  sport: string | null;
  risk_level: string | null;
  locked: boolean;
  price_cents: number | null;
  legs?: {
    id: string;
    description: string;
    odds: number;
  }[];
};

export const FeedUnlockContext = createContext<
  ((parlay: FeedParlay) => void) | undefined
>(undefined);
