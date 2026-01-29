"use client";

import { useState, useEffect, Suspense } from "react";
import { AppHeader } from "@/components/app/AppHeader";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { motion, AnimatePresence, animate } from "framer-motion";
import { 
  Wallet, 
  Shield, 
  History, 
  BarChart3, 
  Settings, 
  Trophy, 
  ArrowUpRight, 
  Zap, 
  LockOpen,
  CheckCircle2,
  Clock,
  Check,
  LayoutDashboard,
  Eye,
  MousePointer2,
  Users,
  Copy,
  Pencil,
  FileText,
  Target,
  Lock,
} from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { FeedCard } from "@/components/app/FeedCard";
import { AddBalanceModal } from "@/components/app/AddBalanceModal";
import { SettingsTab } from "@/components/app/SettingsTab";
import { cn } from "@/lib/utils";
import { useRouter, useSearchParams } from "next/navigation";
import { formatDistanceToNow } from "date-fns";
import Link from "next/link";

function CountUp({ value, prefix = "", duration = 1 }: { value: number; prefix?: string; duration?: number }) {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    const controls = animate(0, value, {
      duration,
      onUpdate: (latest) => setDisplayValue(latest),
      ease: "easeOut"
    });
    return () => controls.stop();
  }, [value, duration]);

  return (
    <span>
      {prefix}{displayValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
    </span>
  );
}

type AccountPageClientProps = {
  user: {
    id: string;
    username: string;
    email?: string;
    balance_cents?: number;
    created_at?: string;
    bio?: string | null;
    avatar_url?: string | null;
  };
  balance?: number; // Server-authoritative balance in dollars
  initialTab: string;
  isCreator: boolean;
  creatorParlays?: any[];
  creatorWinRate?: string;
  dashboardStats?: {
    profileViews: number;
    totalUnlocks: number;
    revenue: number;
    conversion: number;
  } | null;
  walletTransactions?: {
    id: string;
    type: string;
    label: string;
    amount: number;
    created_at: string;
  }[];
  totalPicks?: number;
  unlockedParlays?: any[];
  followers?: any[];
  following?: any[];
  creatorPayoutStatus?: {
    stripeAccountId: string | null;
    payoutsEnabled: boolean;
  };
  creatorBalance?: {
    availableBalanceCents: number;
    pendingBalanceCents: number;
    isCooldownActive: boolean;
  } | null;
  paidPostEligibility?: {
    canPostPaid: boolean;
    nextAvailableAt: Date | null;
    hoursRemaining: number | null;
    minutesRemaining: number | null;
  } | null;
};

function AccountPageContent({ 
  user, 
  balance,
  initialTab, 
  isCreator,
  creatorParlays = [],
  creatorWinRate = "--",
  dashboardStats = null,
  walletTransactions = [],
  totalPicks = 0,
  unlockedParlays = [],
  followers = [],
  following = [],
  followingCount = 0,
  creatorPayoutStatus,
  creatorBalance,
  paidPostEligibility,
}: AccountPageClientProps) {


  const router = useRouter();
  const searchParams = useSearchParams();
  // Default to "unlocked" for regular users, use initialTab for creators
  const defaultTabForUser = !isCreator ? "unlocked" : initialTab;
  const [activeTab, setActiveTab] = useState(defaultTabForUser);
  const [copied, setCopied] = useState(false);
  const [isAddBalanceOpen, setIsAddBalanceOpen] = useState(false);
  const [followingModalType, setFollowingModalType] = useState<"followers" | "following" | null>(null);
  const [isBioModalOpen, setIsBioModalOpen] = useState(false);
  const [bio, setBio] = useState(user.bio || "");
  const [bioInput, setBioInput] = useState(user.bio || "");
  const [avatarUrl, setAvatarUrl] = useState(user.avatar_url || "");

  // Use prop value for followingCount (for creators) or calculate from following array
  const displayFollowingCount = isCreator ? (followingCount ?? 0) : following.length;

  useEffect(() => {
    const tab = searchParams.get("tab");
    if (tab) {
      setActiveTab(tab);
    }
  }, [searchParams]);

  const tabs = [
    ...(isCreator ? [{ id: "dashboard", label: "Dashboard", icon: LayoutDashboard, disabled: false }] : []),
    { id: "unlocked", label: "Unlocked", icon: Trophy, disabled: false },
    { id: "referrals", label: "Referrals", icon: Users, disabled: false },
    { id: "history", label: "Wallet", icon: History, disabled: false },
    { id: "settings", label: "Settings", icon: Settings, disabled: false },
  ];

  const getWinRateColor = (value: string) => {
    const num = parseFloat(value.replace('%', ''));
    if (isNaN(num) || num < 50) return "text-white";
    if (num <= 65) return "text-yellow-500";
    return "text-green-500";
  };

  const displayName = user.username || "User";
  const avatarInitials = displayName.substring(0, 2).toUpperCase();
  const memberSince = user.created_at 
    ? formatDistanceToNow(new Date(user.created_at), { addSuffix: true })
    : "Recently";

  // Stats using real data - match orchids structure
  // Balance is server-authoritative, passed as prop
  const userBalance = balance ?? 0; // Default to 0 if balance is undefined
  const stats = isCreator ? [
    { label: "Profile Views", value: dashboardStats && dashboardStats.profileViews !== undefined
      ? (dashboardStats.profileViews >= 1000 
          ? `${(dashboardStats.profileViews / 1000).toFixed(1)}K` 
          : dashboardStats.profileViews.toString())
      : "0", icon: Eye, color: "text-white" },
    { label: "Available Balance", value: `$${userBalance.toFixed(2)}`, icon: Wallet, color: "text-white", isBalance: true },
  ] : [
    { label: "Available Balance", value: `$${userBalance.toFixed(2)}`, icon: Wallet, color: "text-white", isBalance: true },
  ];

  // Dashboard analytics using real data - match orchids structure
  const dashboardData = {
    analytics: [
      { label: "Total Picks", value: (totalPicks ?? 0).toString(), trend: "+8%", icon: FileText },
      { label: "Total Unlocks", value: (dashboardStats?.totalUnlocks ?? 0).toString(), trend: "+8%", icon: LockOpen },
      { label: "Revenue", value: dashboardStats && dashboardStats.revenue !== undefined ? `$${dashboardStats.revenue.toLocaleString()}` : "$0", trend: "+15%", icon: Wallet },
      { label: "Win Rate", value: creatorWinRate || "68%", trend: "+5%", icon: Target },
    ],
  };

  // Format wallet transactions for display
  const recentActivity = walletTransactions.map((tx) => {
    const isPositive = tx.amount > 0;
    const timeAgo = formatDistanceToNow(new Date(tx.created_at), { addSuffix: true });
    const typeLabel = tx.type === "deposit" ? "Deposit" : tx.type === "unlock" ? "Unlock" : tx.type === "creator_earning" ? "Earning" : "Transaction";
    
    return {
      id: tx.id,
      type: typeLabel,
      item: tx.label,
      time: timeAgo,
      amount: `${isPositive ? "+" : "-"}$${Math.abs(tx.amount).toFixed(2)}`,
      status: "completed",
    };
  });


  const referralCode = user.username || "USER";
  const referralLink = `${typeof window !== 'undefined' ? window.location.origin : 'https://hittr.vercel.app'}/auth?ref=${referralCode}`;

  return (
    <div className="min-h-screen hero-gradient text-white font-sans selection:bg-primary/20">
      <AppHeader balance={balance} />
      
      <main className="container mx-auto px-4 pt-8 pb-12 max-w-5xl">
          <section className="mb-16">
            <div className="flex flex-col items-center text-center mb-12">
              <div className="relative mb-8 group">
                <Avatar className="w-24 h-24 rounded-none border border-white/10 bg-zinc-900">
                  <AvatarImage src={avatarUrl || undefined} />
                  <AvatarFallback className="bg-zinc-900 text-3xl font-black uppercase tracking-tighter text-white/80">{avatarInitials}</AvatarFallback>
                </Avatar>
                <label className="absolute -bottom-1 -right-1 w-8 h-8 bg-zinc-900 hover:bg-zinc-800 border border-white/10 text-white flex items-center justify-center rounded-full transition-all cursor-pointer">
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      
                      // Client-side validation
                      const MAX_SIZE = 2 * 1024 * 1024; // 2MB
                      const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
                      const MIN_DIMENSION = 300;
                      
                      // Validate file type
                      if (!ALLOWED_TYPES.includes(file.type)) {
                        alert("Invalid file type. Please use JPG, PNG, or WEBP.");
                        return;
                      }
                      
                      // Validate file size
                      if (file.size > MAX_SIZE) {
                        alert("File size must be less than 2MB.");
                        return;
                      }
                      
                      // Validate image dimensions
                      try {
                        const img = new Image();
                        const objectUrl = URL.createObjectURL(file);
                        
                        await new Promise((resolve, reject) => {
                          img.onload = resolve;
                          img.onerror = reject;
                          img.src = objectUrl;
                        });
                        
                        URL.revokeObjectURL(objectUrl);
                        
                        if (img.width < MIN_DIMENSION || img.height < MIN_DIMENSION) {
                          alert(`Image must be at least ${MIN_DIMENSION}x${MIN_DIMENSION} pixels.`);
                          return;
                        }
                      } catch (error) {
                        alert("Failed to load image. Please try a different file.");
                        return;
                      }
                      
                      const { updateAvatar } = await import("@/app/actions/updateAvatar");
                      const result = await updateAvatar(file);
                      
                      if (result.success && result.avatarUrl) {
                        setAvatarUrl(result.avatarUrl);
                        // Refresh the page to show updated avatar
                        window.location.reload();
                      } else {
                        alert(result.error || "Failed to upload avatar. Please try again.");
                      }
                    }}
                  />
                  <Pencil className="w-3.5 h-3.5 text-white/60" />
                </label>
              </div>
              
              <div className="flex items-center gap-3 mb-3">
                <h1 className="text-4xl font-black uppercase tracking-tighter text-white">{displayName}</h1>
                {isCreator && (user as any).is_verified && (
                  <div className="w-6 h-6 bg-primary rounded-full flex items-center justify-center">
                    <Check className="w-3.5 h-3.5 text-black stroke-[3]" />
                  </div>
                )}
              </div>
              
              {isCreator && (
                <button 
                  onClick={() => {
                    setBioInput(bio);
                    setIsBioModalOpen(true);
                  }}
                  className="flex items-center gap-2 text-sm font-black uppercase tracking-[0.2em] text-white/40 hover:text-white/60 transition-colors cursor-pointer mb-6"
                >
                  {bio ? <span className="text-white">{bio}</span> : <span>Add bio...</span>}
                  <Pencil className="w-3 h-3" />
                </button>
              )}
              
              <div className="flex items-center gap-6 mb-3">
                {isCreator && (
                  <button 
                    onClick={() => setFollowingModalType("following")}
                    className="text-base font-black uppercase tracking-tight text-white/60 hover:text-white transition-colors cursor-pointer flex flex-col items-center"
                  >
                    <span className="text-orange-500 text-2xl">{displayFollowingCount}</span>
                    <span className="text-white">following</span>
                  </button>
                )}
                <button 
                  onClick={() => setFollowingModalType(isCreator ? "followers" : "following")}
                  className="text-base font-black uppercase tracking-tight text-white/60 hover:text-white transition-colors cursor-pointer flex flex-col items-center"
                >
                  <span className="text-orange-500 text-2xl">{isCreator ? followers.length : following.length}</span>
                  <span className="text-white">{isCreator ? "followers" : "following"}</span>
                </button>
              </div>
              
              <p className="text-sm font-black uppercase tracking-[0.2em] text-white/40">Joined {new Date(user.created_at || Date.now()).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}</p>
            </div>

            <div className={cn("grid gap-4", isCreator ? "grid-cols-2" : "grid-cols-1", "w-full max-w-2xl mx-auto")}>
              {stats.map((stat, i) => (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  onClick={() => (stat as any).isBalance && setIsAddBalanceOpen(true)}
                  className={cn(
                    "group py-6 px-4 text-center border-t border-white/5 hover:border-white/10 transition-all",
                    (stat as any).isBalance && "cursor-pointer",
                    !isCreator && "flex flex-col items-center justify-center"
                  )}
                >
                  <p className="text-[10px] font-black text-white uppercase tracking-[0.2em] mb-3">{stat.label}</p>
                  <div className="flex flex-col items-center justify-center">
                    <p className={cn("text-3xl font-black uppercase tracking-tighter", stat.color)}>{stat.value}</p>
                    {(stat as any).isBalance && (
                      <Button 
                        onClick={(e) => { e.stopPropagation(); setIsAddBalanceOpen(true); }}
                        size="sm"
                        className="h-8 px-4 bg-white/5 hover:bg-white/10 text-xs font-black uppercase tracking-wide rounded-full border border-white/10 transition-all mt-3"
                      >
                        <span className="text-primary">Add Balance</span>
                      </Button>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          </section>

        {/* Tabs and Content */}
        <div className="w-full">
          <div className="flex items-center w-full border-b border-white/5 mb-12">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => {
                  if (!tab.disabled) {
                    setActiveTab(tab.id);
                    router.push(`/account?tab=${tab.id}`, { scroll: false });
                  }
                }}
                disabled={tab.disabled}
                className={cn(
                  "relative flex-1 px-4 py-6 text-[10px] font-black uppercase tracking-[0.3em] transition-all flex items-center justify-center gap-3",
                  activeTab === tab.id 
                    ? "text-primary" 
                    : tab.disabled 
                      ? "text-zinc-800 cursor-not-allowed" 
                      : "text-zinc-500 hover:text-white"
                )}
              >
                <tab.icon className={cn("w-4 h-4", activeTab === tab.id ? "text-primary" : "text-zinc-600")} />
                {tab.label}
                {activeTab === tab.id && (
                  <motion.div
                    layoutId="activeTabAccount"
                    className="absolute bottom-[-1px] left-0 right-0 h-1 bg-primary rounded-full"
                    transition={{ type: "spring", bounce: 0, duration: 0.4 }}
                  />
                )}
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            {activeTab === "dashboard" && (
              <motion.div
                key="dashboard"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-12"
              >
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                      {dashboardData.analytics.map((item, i) => (
                        <div key={i} className="glass-card p-8 rounded-[2rem] border border-white/5 hover:border-primary/20 transition-all group flex flex-col items-center justify-center text-center">
                          <item.icon className="w-6 h-6 text-primary transition-colors mb-6" />
                          <p className="text-sm font-black text-white uppercase tracking-tight mb-2">{item.label}</p>
                          <p className="text-3xl font-black text-white tracking-tighter">{item.value}</p>
                        </div>
                      ))}
                    </div>

                    {/* Paid Post Eligibility Status */}
                    {paidPostEligibility && (
                      <div className={cn(
                        "glass-card p-6 rounded-[2rem] border transition-all",
                        paidPostEligibility.canPostPaid 
                          ? "border-green-500/20 bg-green-500/5" 
                          : "border-white/5 bg-white/[0.02]"
                      )}>
                        <div className="flex items-center gap-4">
                          <div className={cn(
                            "w-12 h-12 rounded-2xl flex items-center justify-center",
                            paidPostEligibility.canPostPaid 
                              ? "bg-green-500/20 text-green-500" 
                              : "bg-white/5 text-white/40"
                          )}>
                            {paidPostEligibility.canPostPaid ? (
                              <Check className="w-6 h-6" />
                            ) : (
                              <Lock className="w-6 h-6" />
                            )}
                          </div>
                          <div className="flex-1">
                            <p className="text-[10px] font-black text-white/40 uppercase tracking-[0.2em] mb-1">PAID POST STATUS</p>
                            {paidPostEligibility.reason === "dev_bypass" ? (
                              <p className="text-lg font-black text-yellow-500 uppercase tracking-tight">DEV MODE: Paid posting unlocked</p>
                            ) : paidPostEligibility.reason === "eligible" ? (
                              <p className="text-lg font-black text-green-500 uppercase tracking-tight">Paid posting is available</p>
                            ) : paidPostEligibility.reason === "cooldown" ? (
                              <p className="text-lg font-black text-white/60 uppercase tracking-tight">
                                Next paid post in {paidPostEligibility.hoursRemaining}h {paidPostEligibility.minutesRemaining}m
                              </p>
                            ) : paidPostEligibility.reason === "not_enough_free_posts" ? (
                              <p className="text-lg font-black text-white/60 uppercase tracking-tight">Post 3 free picks to unlock paid posts</p>
                            ) : paidPostEligibility.reason === "not_enough_time_as_creator" ? (
                              <p className="text-lg font-black text-white/60 uppercase tracking-tight">Paid posts unlock 3 days after becoming a creator</p>
                            ) : (
                              <p className="text-lg font-black text-white/60 uppercase tracking-tight">Paid posting unavailable</p>
                            )}
                          </div>
                        </div>
                      </div>
                    )}
  
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {creatorParlays.length > 0 ? (
                      creatorParlays.map((parlay: any) => {
                        const legs = Array.isArray(parlay.parlay_legs) ? parlay.parlay_legs : [];
                        const combinedDecimal = legs.reduce(
                          (acc: number, leg: any) => acc * (leg.odds > 0 ? leg.odds / 100 + 1 : 100 / Math.abs(leg.odds) + 1),
                          1
                        );
                        const combinedAmerican = combinedDecimal >= 2 
                          ? Math.round((combinedDecimal - 1) * 100)
                          : Math.round(-100 / (combinedDecimal - 1));
                        const combinedOdds = combinedAmerican > 0 ? `+${combinedAmerican}` : `${combinedAmerican}`;
                        
                        return (
                          <FeedCard 
                            key={parlay.id} 
                            pick={{
                              creator: {
                                name: user.username || "Unknown",
                                avatar: avatarInitials,
                                level: "1",
                              },
                              risk: parlay.risk_level || "medium",
                              odds: combinedOdds,
                              likes: parlay.like_count || 0,
                              tails: parlay.unlock_count || 0,
                              id: parlay.id,
                              winRate: creatorWinRate,
                              isLocked: false,
                              caption: parlay.caption || undefined,
                              sport: parlay.sport || undefined,
                              picks: legs.map((leg: any) => ({
                                team: leg.description || "",
                                market: "",
                                line: "",
                                odds: leg.odds > 0 ? `+${leg.odds}` : `${leg.odds}`,
                                isVisible: true,
                              })),
                            }}
                            status={parlay.status || "pending"}
                            hideUnlock={true}
                          />
                        );
                      })
                    ) : (
                      <div className="col-span-full text-center py-12 text-zinc-500">
                        <p className="text-sm font-black uppercase tracking-widest">No parlays posted yet</p>
                      </div>
                    )}
                  </div>
              </motion.div>
            )}

            {activeTab === "unlocked" && (
              <motion.div
                key="unlocked"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
              >
                {unlockedParlays.length > 0 ? (
                  unlockedParlays.map((parlay: any) => {
                    // Calculate combined odds
                    const combinedDecimal = parlay.legs.reduce(
                      (acc: number, leg: any) => acc * (leg.odds > 0 ? leg.odds / 100 + 1 : 100 / Math.abs(leg.odds) + 1),
                      1
                    );
                    const combinedAmerican = combinedDecimal >= 2 
                      ? Math.round((combinedDecimal - 1) * 100)
                      : Math.round(-100 / (combinedDecimal - 1));
                    const combinedOdds = combinedAmerican > 0 ? `+${combinedAmerican}` : `${combinedAmerican}`;
                    
                    const creatorInitials = parlay.creator_username ? parlay.creator_username.slice(0, 2).toUpperCase() : "U";
                    
                    return (
                      <FeedCard 
                        key={parlay.id} 
                        pick={{
                          id: parlay.id,
                          creator: {
                            name: parlay.creator_username || "Unknown",
                            avatar: creatorInitials,
                            level: "1",
                          },
                          caption: parlay.caption || undefined,
                          risk: parlay.risk_level || "low",
                          odds: combinedOdds,
                          likes: parlay.like_count || 0,
                          tails: parlay.unlock_count || 0,
                          isLiked: parlay.is_liked_by_user || false,
                          winRate: parlay.winRate || "--",
                          isLocked: parlay.locked || false,
                          unlockPrice: parlay.price_cents === null || parlay.price_cents === 0
                            ? "Free"
                            : `$${(parlay.price_cents / 100).toFixed(2)}`,
                          sport: parlay.sport || undefined,
                          picks: parlay.legs.map((leg: any) => ({
                            team: leg.description || "",
                            market: "",
                            line: "",
                            odds: leg.odds > 0 ? `+${leg.odds}` : `${leg.odds}`,
                            isVisible: true,
                          })),
                        }}
                        status={parlay.status || "pending"}
                        winRate={parlay.winRate || "--"}
                        compact
                        hideUnlock={true}
                      />
                    );
                  })
                ) : (
                  <div className="col-span-full text-center py-12 text-zinc-500">
                    <p className="text-sm font-black uppercase tracking-widest">No unlocked parlays yet</p>
                  </div>
                )}
              </motion.div>
            )}

            {activeTab === "referrals" && (
              <motion.div
                key="referrals"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-12"
              >
                <div className="glass-card p-10 rounded-[3rem] border border-white/5 relative overflow-hidden group">
                  <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 blur-[80px] -mr-32 -mt-32 rounded-full" />
                  
                  <div className="relative z-10">
                    <h3 className="text-3xl font-black uppercase tracking-tighter mb-4 flex items-center gap-4">
                      <Users className="w-8 h-8 text-primary" /> Refer & Earn
                    </h3>
                    <p className="text-zinc-400 text-lg mb-10 max-w-2xl leading-relaxed">
                      Invite friends to Hittr. When they spend their first $10, you both get <span className="text-primary font-bold">$10</span> in app balance.
                    </p>

                    <div className="space-y-4">
                      <p className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.3em]">Your Referral Link</p>
                      <div className="flex flex-col sm:flex-row gap-4">
                        <div className="flex-1 bg-white/5 border border-white/10 rounded-2xl px-6 flex items-center h-16 group/input focus-within:border-primary/50 transition-colors">
                          <input 
                            readOnly 
                            value={referralLink}
                            className="bg-transparent border-none outline-none w-full text-white font-mono text-sm tracking-tight"
                          />
                        </div>
                        <Button 
                          onClick={() => {
                            navigator.clipboard.writeText(referralLink);
                            setCopied(true);
                            setTimeout(() => setCopied(false), 2000);
                          }}
                          className="h-16 px-8 bg-primary hover:bg-primary/90 text-black font-black uppercase text-sm tracking-widest rounded-2xl transition-all active:scale-95"
                        >
                          {copied ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5 mr-2" />}
                          {copied ? "Copied" : "Copy Link"}
                        </Button>
                      </div>
                      <p className="text-[10px] font-black text-zinc-600 uppercase tracking-[0.2em]">You can share this link with unlimited friends.</p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {[
                    { label: "Total Referrals", value: "0", icon: Users },
                    { label: "Rewards Earned", value: "$0.00", icon: Wallet, color: "text-primary" },
                    { label: "Pending Rewards", value: "$0.00", icon: Clock },
                  ].map((stat, i) => (
                    <div key={i} className="glass-card p-8 rounded-[2rem] border border-white/5 hover:border-primary/20 transition-all group flex flex-col items-center justify-center text-center">
                      <div className="flex items-center justify-center mb-6">
                        <stat.icon className="w-5 h-5 text-zinc-500 group-hover:text-primary transition-colors" />
                      </div>
                      <p className="text-[11px] font-black text-white uppercase tracking-[0.3em] mb-2">{stat.label}</p>
                      <p className={cn("text-3xl font-black tracking-tighter", stat.color || "text-white")}>{stat.value}</p>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {activeTab === "history" && (
              <motion.div
                key="history"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="w-full"
              >
                <div className="glass-card p-10 rounded-[3rem] border border-white/5">
                  <h3 className="text-2xl font-black uppercase tracking-tighter mb-10 flex items-center gap-4">
                    <History className="w-6 h-6 text-primary" /> TRANSACTION LOG
                  </h3>
                  {recentActivity.length > 0 ? (
                    <div className="space-y-8">
                      {recentActivity.map((activity) => (
                        <div key={activity.id} className="flex items-center justify-between group border-b border-white/5 pb-8 last:border-0 last:pb-0">
                          <div className="flex items-center gap-6">
                            <div className={cn(
                              "w-12 h-12 rounded-2xl flex items-center justify-center",
                              activity.amount.startsWith('+') ? 'bg-green-500/10 text-green-500' : 'bg-primary/10 text-primary'
                            )}>
                              {activity.amount.startsWith('+') ? <ArrowUpRight className="w-6 h-6" /> : <Shield className="w-5 h-5" />}
                            </div>
                            <div>
                              <p className="text-base font-black text-white uppercase tracking-tighter group-hover:text-primary transition-colors mb-1">{activity.item}</p>
                              <p className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.2em]">{activity.time} • {activity.type}</p>
                            </div>
                          </div>
                          <span className={cn(
                            "text-xl font-black tracking-tighter",
                            activity.amount.startsWith('+') ? 'text-green-500' : 'text-zinc-500'
                          )}>
                            {activity.amount}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-12 text-zinc-500">
                      <p className="text-sm font-black uppercase tracking-widest">No transactions yet</p>
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {activeTab === "settings" && (
              <SettingsTab 
                isCreator={isCreator} 
                user={user}
                creatorPayoutStatus={creatorPayoutStatus}
                creatorBalance={creatorBalance}
              />
            )}
          </AnimatePresence>
        </div>

        <AddBalanceModal 
          isOpen={isAddBalanceOpen} 
          onClose={() => setIsAddBalanceOpen(false)} 
        />

        <Dialog open={followingModalType !== null} onOpenChange={(open) => !open && setFollowingModalType(null)}>
          <DialogContent className="bg-zinc-950 border-white/10 rounded-[2rem] max-w-md">
            <DialogHeader>
              <DialogTitle className="text-2xl font-black uppercase tracking-tighter text-white">
                {followingModalType === "followers" ? "Followers" : "Following"}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-2">
              {(followingModalType === "followers" ? followers : following).length > 0 ? (
                (followingModalType === "followers" ? followers : following).map((creator) => {
                  const avatarInitials = creator.username ? creator.username.slice(0, 2).toUpperCase() : "U";
                  return (
                    <Link 
                      key={creator.id || creator.username}
                      href={`/creator/${creator.username}`}
                      onClick={() => setFollowingModalType(null)}
                      className="flex items-center gap-4 p-4 rounded-2xl bg-white/5 hover:bg-white/10 transition-all cursor-pointer group"
                    >
                      <Avatar className="w-12 h-12 rounded-none border-2 border-black bg-zinc-900">
                        <AvatarImage src={creator.avatar_url || undefined} />
                        <AvatarFallback className="bg-gradient-to-br from-zinc-800 to-zinc-950 text-sm font-black rounded-none">{avatarInitials}</AvatarFallback>
                      </Avatar>
                      <div className="flex items-center gap-2">
                        <span className="text-base font-black text-white uppercase tracking-tight group-hover:text-primary transition-colors">{creator.username}</span>
                        {creator.is_creator && creator.is_verified && (
                          <div className="w-5 h-5 bg-primary rounded-full flex items-center justify-center">
                            <Check className="w-3 h-3 text-white stroke-[3]" />
                          </div>
                        )}
                      </div>
                    </Link>
                  );
                })
              ) : (
                <p className="text-sm text-zinc-500 text-center py-8">No {followingModalType === "followers" ? "followers" : "following"} yet</p>
              )}
            </div>
          </DialogContent>
        </Dialog>

        <Dialog open={isBioModalOpen} onOpenChange={setIsBioModalOpen}>
          <DialogContent className="bg-zinc-950 border-white/10 rounded-[2rem] max-w-md">
            <DialogHeader>
              <DialogTitle className="text-2xl font-black uppercase tracking-tighter text-white">Edit Bio</DialogTitle>
            </DialogHeader>
            <div className="space-y-6">
              <textarea 
                value={bioInput}
                onChange={(e) => setBioInput(e.target.value)}
                placeholder="Write something about yourself..."
                className="w-full h-32 bg-white/5 border border-white/10 rounded-2xl px-4 py-3 text-white placeholder:text-white/40 resize-none focus:outline-none focus:border-primary/50 transition-colors"
                maxLength={150}
              />
              <div className="flex items-center justify-between">
                <span className="text-xs text-white/40">{bioInput.length}/150</span>
                <Button 
                  onClick={async () => {
                    const { updateUserBio } = await import("@/app/actions/updateUserBio");
                    const result = await updateUserBio(bioInput);
                    
                    if (result.success) {
                      setBio(bioInput);
                      setIsBioModalOpen(false);
                    }
                  }}
                  className="h-12 px-8 bg-primary hover:bg-primary/90 text-black font-black uppercase text-sm tracking-widest rounded-2xl transition-all"
                >
                  Save
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </main>
    </div>
  );
}

export default function AccountPageClient(props: AccountPageClientProps) {
  return (
    <Suspense fallback={
      <div className="min-h-screen hero-gradient text-white font-sans flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary/20 border-t-primary rounded-full animate-spin mx-auto mb-4" />
          <p className="text-sm font-black uppercase tracking-widest text-zinc-500">Loading...</p>
        </div>
      </div>
    }>
      <AccountPageContent {...props} />
    </Suspense>
  );
}
