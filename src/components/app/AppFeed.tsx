"use client";

  import { useState, useEffect } from "react";
import { ParlayUnlockedModal } from "./ParlayUnlockedModal";
import { UnlockConfirmModal } from "./UnlockConfirmModal";
import { AddBalanceModal } from "./AddBalanceModal";
import { CreatorProfileModal } from "./CreatorProfileModal";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/providers/AuthProvider";
import { getUserBalance } from "@/app/actions/getUserBalance";
import { getFeedParlays } from "@/app/actions/getFeedParlays";
import ParlayFeedClient from "@/components/parlay/ParlayFeedClient";
import { FeedUnlockContext } from "@/components/parlay/FeedUnlockContext";
import { useCreatorModal } from "@/contexts/CreatorModalContext";
  
  interface Creator {
    name: string;
    avatar: string;
    level: string;
    winRate: string;
    last10: string[];
    avgOdds: string;
    riskDistribution: { low: number; med: number; high: number; extreme: number };
    isVerified?: boolean;
  }

interface ParlayPick {
  team: string;
  market: string;
  line: string;
  odds: string;
  isVisible: boolean;
}

interface Parlay {
  id: string;
  creator: Creator;
  risk: string;
  odds: string;
  picks: ParlayPick[];
  unlockPrice?: string;
  }

  interface AppFeedProps {
    activeTab: string;
    activeSport: string;
    selectedCreator?: {
      name: string;
      avatar: string;
      level: string;
      winRate: string;
      last10: string[];
      followers: string;
      totalParlays: number;
      isFollowing?: boolean;
      userId?: string;
      isVerified?: boolean;
    } | null;
    selectedCreatorUsername?: string | null;
    openCreatorModal?: (username: string) => Promise<void>;
    closeCreatorModal?: () => void;
  }
  
  export function AppFeed({ activeTab, activeSport, selectedCreator: propSelectedCreator, selectedCreatorUsername: propSelectedCreatorUsername, openCreatorModal: propOpenCreatorModal, closeCreatorModal: propCloseCreatorModal }: AppFeedProps) {
  const [unlockedParlay, setUnlockedParlay] = useState<any | null>(null); // Store FeedParlay object
  const [parlayToUnlock, setParlayToUnlock] = useState<Parlay | null>(null);
  const [unlockedParlayData, setUnlockedParlayData] = useState<any | null>(null); // Store original FeedParlay for success modal
  const [unlockSuccess, setUnlockSuccess] = useState(false);
  const [userBalanceCents, setUserBalanceCents] = useState(0);
  const [showAddBalanceModal, setShowAddBalanceModal] = useState(false);
  const [parlays, setParlays] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
  const router = useRouter();
  const searchParams = useSearchParams();
  const { isAuthenticated } = useAuth();
  const isLoggedIn = isAuthenticated;
  
  // Use context if available, otherwise use props (for backward compatibility)
  let creatorModalContext;
  try {
    creatorModalContext = useCreatorModal();
  } catch {
    creatorModalContext = null;
  }
  
  const selectedCreator = creatorModalContext?.selectedCreator ?? propSelectedCreator ?? null;
  const selectedCreatorUsername = creatorModalContext?.selectedCreatorUsername ?? propSelectedCreatorUsername ?? null;
  const openCreatorModal = creatorModalContext?.openCreatorModal ?? propOpenCreatorModal;
  const closeCreatorModal = creatorModalContext?.closeCreatorModal ?? propCloseCreatorModal;

  // Fetch user balance on mount and when authenticated
    useEffect(() => {
    if (isAuthenticated) {
      getUserBalance().then(({ balanceCents }) => {
        setUserBalanceCents(balanceCents);
      });
    }
  }, [isAuthenticated]);

  // Fetch parlays on mount and when tab/sport changes
    useEffect(() => {
      setLoading(true);
    getFeedParlays({ tab: activeTab as any, sport: activeSport })
      .then((data) => {
        setParlays(data);
        setLoading(false);
      })
      .catch((err) => {
        // Silent fail - feed will show empty state
        setLoading(false);
      });
    }, [activeTab, activeSport]);
  
  const handleUnlockClick = async (pick: any) => {
    if (!isLoggedIn) {
      router.push(`/auth?returnTo=/app&unlock=${pick.id}`);
      return;
    }
    
    // Fetch latest balance before showing modal
    if (isAuthenticated) {
      const { balanceCents } = await getUserBalance();
      setUserBalanceCents(balanceCents);
    }
    
    // Convert FeedParlay to Parlay format for modals
    // Parse leg descriptions (format: "TEAM • MARKET • LINE" or just "TEAM")
    const formatAmerican = (odds: number): string => {
      return odds > 0 ? `+${odds}` : `${odds}`;
    };

    setParlayToUnlock({
      id: pick.id,
      creator: { 
        name: pick.creator_username || "Unknown",
        avatar: pick.creator_avatar_url || (pick.creator_username || "U").substring(0, 2).toUpperCase(),
        level: "",
        winRate: "",
        last10: [],
        avgOdds: "",
        riskDistribution: { low: 0, med: 0, high: 0, extreme: 0 },
        isVerified: pick.creator_is_verified ?? false,
      },
      risk: pick.risk_level || "medium",
      odds: "",
      picks: (pick.legs || []).map((leg: any) => {
        // Parse description (format: "TEAM • MARKET • LINE" or just "TEAM")
        const parts = (leg.description || "").split(" • ");
        const team = parts[0] || "";
        const market = parts[1] || "";
        const line = parts[2] || "";
        
        return {
          team,
          market,
          line,
          odds: leg.odds ? formatAmerican(leg.odds) : "",
          isVisible: false, // All picks are blurred in unlock modal preview
        };
      }),
      unlockPrice: pick.price_cents ? `$${(pick.price_cents / 100).toFixed(2)}` : "Free",
    });

    // Store original FeedParlay object for success modal (will be shown after unlock succeeds)
    setUnlockedParlayData(pick);
  };

  // Auto-open unlock modal after login if unlock param exists
  useEffect(() => {
    if (!isAuthenticated || loading || parlays.length === 0) return;

    const unlockParlayId = searchParams.get("unlock");
    if (!unlockParlayId) return;

    const targetParlay = parlays.find((p) => p.id === unlockParlayId);
    if (!targetParlay) return;

    // Remove unlock param from URL
    const newSearchParams = new URLSearchParams(searchParams.toString());
    newSearchParams.delete("unlock");
    const newUrl = newSearchParams.toString() 
      ? `${window.location.pathname}?${newSearchParams.toString()}`
      : window.location.pathname;
    router.replace(newUrl);

    // Trigger unlock modal using existing handler
    handleUnlockClick(targetParlay);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated, loading, parlays]);

  const handleConfirmUnlock = async () => {
    if (!parlayToUnlock) return;
    
    // Refresh balance after unlock
    if (isAuthenticated) {
      const { balanceCents } = await getUserBalance();
      setUserBalanceCents(balanceCents);
    }
  };

  const handleUnlockSuccess = async () => {
    // Refresh balance after successful unlock
    if (isAuthenticated) {
      const { balanceCents } = await getUserBalance();
      setUserBalanceCents(balanceCents);
    }
    
    // Show success modal with the FeedParlay object stored in handleUnlockClick
    if (unlockedParlayData) {
      setUnlockedParlay(unlockedParlayData);
      setUnlockedParlayData(null); // Clear stored data
    }
  };

  const handleInsufficientBalance = () => {
    setParlayToUnlock(null);
    setShowAddBalanceModal(true);
  };

  const handleAddBalanceSuccess = async () => {
    // Refresh balance after deposit
    if (isAuthenticated) {
      const { balanceCents } = await getUserBalance();
      setUserBalanceCents(balanceCents);
    }
  };

  const handleCloseUnlockModal = () => {
    // If we're in the middle of a success transition, don't allow manual close
    // or at least don't reset things in a way that breaks the transition
    if (unlockSuccess) return;
    
    setParlayToUnlock(null);
  };

  const handleCreatorClick = async (parlay: any) => {
    const username = parlay.creator_username;
    if (!username) return;

    if (openCreatorModal) {
      await openCreatorModal(username);
    }
  };

  const handleViewFullProfile = () => {
    if (selectedCreatorUsername) {
      router.push(`/creator/${selectedCreatorUsername}`);
    }
    if (closeCreatorModal) {
      closeCreatorModal();
    }
  };

        return (
    <FeedUnlockContext.Provider value={handleUnlockClick}>
      {loading ? (
          <div className="space-y-6 mt-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-black border border-white/10 p-5 space-y-6">
                <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-none bg-white/5" />
                  <div className="space-y-2">
                  <div className="h-3 w-24 bg-white/5" />
                  <div className="h-2 w-16 bg-white/5" />
                </div>
              </div>
              <div className="h-24 w-full rounded-none bg-white/5" />
              <div className="flex justify-between items-center">
                <div className="h-4 w-12 bg-white/5" />
                <div className="h-10 w-28 rounded-none bg-white/5" />
          </div>
        </div>
          ))}
                        </div>
      ) : (
        <div className="mt-6">
          <ParlayFeedClient parlays={parlays} onCreatorClick={handleCreatorClick} />
              </div>
            )}
        
        {/* Modals stay here */}
      <UnlockConfirmModal
        isOpen={!!parlayToUnlock}
        onClose={handleCloseUnlockModal}
        onConfirm={handleConfirmUnlock}
        onSuccess={handleUnlockSuccess}
        onInsufficientBalance={handleInsufficientBalance}
        parlayId={parlayToUnlock?.id?.toString() || ""}
        priceCents={parlayToUnlock?.unlockPrice ? parseFloat(parlayToUnlock.unlockPrice.replace("$", "").replace("Free", "0")) * 100 : 0}
        currentBalanceCents={userBalanceCents}
        creator={parlayToUnlock?.creator}
        parlaySummary={parlayToUnlock?.picks as any}
      />

      <AddBalanceModal
        isOpen={showAddBalanceModal}
        onClose={() => setShowAddBalanceModal(false)}
        onSuccess={handleAddBalanceSuccess}
      />

      <ParlayUnlockedModal 
        isOpen={!!unlockedParlay}
        onClose={() => {
          setUnlockedParlay(null);
          setUnlockedParlayData(null); // Clear stored data on close
        }}
        parlay={unlockedParlay}
      />

      <CreatorProfileModal
        isOpen={!!selectedCreator}
        onClose={closeCreatorModal || (() => {})}
        creator={selectedCreator}
        onViewProfile={handleViewFullProfile}
      />
    </FeedUnlockContext.Provider>
  );
}
