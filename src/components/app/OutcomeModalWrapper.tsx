"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/providers/AuthProvider";
import { ResolveParlayOutcomeModal } from "./ResolveParlayOutcomeModal";
import { reportParlayOutcome } from "@/app/actions/reportParlayOutcome";
import { supabaseBrowserClient } from "@/lib/supabase/client";

export function OutcomeModalWrapper() {
  const { user, isAuthenticated } = useAuth();
  const router = useRouter();
  const [overdueData, setOverdueData] = useState<{
    parlay: any;
    enforcementLevel: number;
  } | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!isAuthenticated || !user) {
      setIsLoading(false);
      return;
    }

    const checkOverdue = async () => {
      try {
        // Fetch overdue parlay using client-side query
        const { data: parlays } = await supabaseBrowserClient
          .from("parlays")
          .select(`
            *,
            parlay_legs (
              id,
              description,
              odds
            )
          `)
          .eq("creator_id", user.id)
          .is("outcome", null)
          .eq("status", "published")
          .order("published_at", { ascending: true })
          .limit(1);

        if (!parlays || parlays.length === 0) {
          setOverdueData(null);
          setIsLoading(false);
          return;
        }

        const parlay = parlays[0];
        const now = Date.now();
        const publishedAt = new Date(parlay.published_at).getTime();
        const hours = (now - publishedAt) / (1000 * 60 * 60);

        let enforcementLevel = 0;
        if (hours >= 36) enforcementLevel = 3;
        else if (hours >= 24) enforcementLevel = 2;
        else if (hours >= 12) enforcementLevel = 1;

        // Only show if enforcement level > 0
        if (enforcementLevel > 0) {
          setOverdueData({
            parlay,
            enforcementLevel,
          });

          // Create notification for outcome resolution required (only for level 2+)
          if (enforcementLevel >= 2) {
            try {
              const { createNotification } = await import("@/app/actions/createNotification");
              await createNotification({
                type: "outcome_resolution_required",
                title: enforcementLevel === 3 ? "Action Required: Resolve Parlay" : "Reminder: Resolve Parlay Outcome",
                body: enforcementLevel === 3 
                  ? "This parlay has been live for over 36 hours and must be resolved immediately."
                  : "This parlay has been live for over 24 hours. Please resolve the outcome.",
              });
            } catch (error) {
              console.error("Error creating outcome resolution notification:", error);
            }
          }
        } else {
          setOverdueData(null);
        }
      } catch (error) {
        console.error("Error checking overdue parlays:", error);
        setOverdueData(null);
      } finally {
        setIsLoading(false);
      }
    };

    checkOverdue();
  }, [user, isAuthenticated]);

  if (isLoading || !overdueData) {
    return null;
  }

  // Transform parlay data to match modal props
  const now = Date.now();
  const publishedAt = new Date(overdueData.parlay.published_at).getTime();
  const hoursAgo = Math.floor((now - publishedAt) / (1000 * 60 * 60));

  // Transform picks from parlay_legs structure
  const parlayLegs = overdueData.parlay.parlay_legs || [];
  
  // Parse description to extract team, market, line if needed
  const picks = parlayLegs.map((leg: any) => {
    // Try to parse description format like "Lakers ML vs GSW -110"
    const description = leg.description || "";
    const parts = description.split(" ");
    const team = parts[0] || "Unknown";
    const market = parts[1] || "ML";
    const line = parts.slice(2, -1).join(" ") || "";
    const oddsValue = leg.odds || 0;
    const odds = oddsValue > 0 ? `+${oddsValue}` : `${oddsValue}`;

    return {
      team,
      market,
      line,
      odds,
    };
  });

  const transformedParlay = {
    sport: overdueData.parlay.sport || "general",
    odds: overdueData.parlay.odds || "+100",
    risk: overdueData.parlay.risk || overdueData.parlay.risk_level || "Medium",
    postedAt: new Date(overdueData.parlay.published_at).toLocaleDateString(),
    hoursAgo,
    picks,
  };

  const handleResolve = async (outcome: "win" | "loss") => {
    try {
      await reportParlayOutcome(overdueData.parlay.id, outcome);
      setOverdueData(null);
      router.refresh();
    } catch (error) {
      console.error("Error reporting outcome:", error);
    }
  };

  return (
    <ResolveParlayOutcomeModal
      isOpen={true}
      isBlocking={overdueData.enforcementLevel === 3}
      onClose={
        overdueData.enforcementLevel === 3
          ? undefined
          : () => setOverdueData(null)
      }
      parlay={transformedParlay}
      onResolve={handleResolve}
    />
  );
}

