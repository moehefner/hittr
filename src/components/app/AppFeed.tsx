"use client";

  import { useState, useEffect } from "react";
import { ParlayUnlockedModal } from "./ParlayUnlockedModal";
import { UnlockConfirmModal } from "./UnlockConfirmModal";
import { AddBalanceModal } from "./AddBalanceModal";
import { useRouter } from "next/navigation";
import { useAuth } from "@/providers/AuthProvider";
import { getUserBalance } from "@/app/actions/getUserBalance";
import { getFeedParlays } from "@/app/actions/getFeedParlays";
import ParlayFeedClient from "@/components/parlay/ParlayFeedClient";
import { FeedUnlockContext } from "@/components/parlay/FeedUnlockContext";
  
  interface Creator {
    name: string;
    avatar: string;
    level: string;
    winRate: string;
    last10: string[];
    avgOdds: string;
    riskDistribution: { low: number; med: number; high: number; extreme: number };
  }

interface ParlayPick {
  team: string;
  market: string;
  line: string;
  odds: string;
  isVisible: boolean;
}

interface Parlay {
  id: number;
  creator: Creator;
  risk: string;
  odds: string;
  picks: ParlayPick[];
  unlockPrice?: string;
  }

  interface AppFeedProps {
    activeTab: string;
    activeSport: string;
  }
  
  export function AppFeed({ activeTab, activeSport }: AppFeedProps) {
  // #region agent log
  fetch('http://127.0.0.1:7243/ingest/d4fd8e22-7239-4426-a673-cea445ae60db',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'AppFeed.tsx:45',message:'AppFeed render entry',data:{activeTab,activeSport},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'A'})}).catch(()=>{});
  // #endregion
  const [unlockedParlay, setUnlockedParlay] = useState<Parlay | null>(null);
  const [parlayToUnlock, setParlayToUnlock] = useState<Parlay | null>(null);
  const [unlockSuccess, setUnlockSuccess] = useState(false);
  const [userBalanceCents, setUserBalanceCents] = useState(0);
  const [showAddBalanceModal, setShowAddBalanceModal] = useState(false);
  const [parlays, setParlays] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  const isLoggedIn = isAuthenticated;

  // Fetch user balance on mount and when authenticated
    useEffect(() => {
    if (isAuthenticated) {
      getUserBalance().then(({ balanceCents }) => {
        setUserBalanceCents(balanceCents);
      });
    }
  }, [isAuthenticated]);

  // Fetch parlays on mount
    useEffect(() => {
    getFeedParlays().then((data) => {
      setParlays(data);
      setLoading(false);
    }).catch((err) => {
      console.error("Failed to load parlays", err);
      setLoading(false);
    });
  }, []);

  const handleUnlockClick = async (pick: any) => {
    if (!isLoggedIn) {
      router.push("/auth");
      return;
    }
    
    // Fetch latest balance before showing modal
    if (isAuthenticated) {
      const { balanceCents } = await getUserBalance();
      setUserBalanceCents(balanceCents);
    }
    
    // Convert FeedParlay to Parlay format for modals
    setParlayToUnlock({
      id: parseInt(pick.id),
            creator: { 
        name: pick.creator_username || "Unknown",
        avatar: (pick.creator_username || "U").substring(0, 2).toUpperCase(),
        level: "",
        winRate: "",
        last10: [],
        avgOdds: "",
        riskDistribution: { low: 0, med: 0, high: 0, extreme: 0 },
      },
      risk: pick.risk_level || "medium",
      odds: "",
      picks: (pick.legs || []).map((leg: any) => ({
        team: "",
        market: "",
        line: "",
        odds: leg.odds?.toString() || "",
        isVisible: false,
      })),
      unlockPrice: pick.price_cents ? `$${(pick.price_cents / 100).toFixed(2)}` : "Free",
    });
  };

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
    
    // Show unlocked parlay modal
    const targetParlay = parlayToUnlock;
    setTimeout(() => {
      if (targetParlay) {
        setUnlockedParlay(targetParlay);
      }
    }, 100);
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

  // #region agent log
  fetch('http://127.0.0.1:7243/ingest/d4fd8e22-7239-4426-a673-cea445ae60db',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'AppFeed.tsx:148',message:'AppFeed render return',data:{hasContextValue:typeof handleUnlockClick==='function'},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'A'})}).catch(()=>{});
  // #endregion
  return (
    <FeedUnlockContext.Provider value={handleUnlockClick}>
      <div className="mt-6">
        {loading ? (
          <div className="text-sm text-neutral-500 text-center py-10">Loading feed...</div>
        ) : (
          <ParlayFeedClient parlays={parlays} />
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
        onClose={() => setUnlockedParlay(null)}
        creator={unlockedParlay?.creator || { name: "", avatar: "", level: "" }}
        risk={unlockedParlay?.risk || ""}
        picks={unlockedParlay?.picks || []}
        totalOdds={unlockedParlay?.odds || ""}
      />
      </div>
    </FeedUnlockContext.Provider>
    );
  }
