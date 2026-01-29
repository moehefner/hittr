"use client";

import { useState, useEffect } from "react";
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
  Lock,
  Check,
  LayoutDashboard,
  FileText,
  Eye,
  MousePointer2,
  Loader2,
  Users,
  Copy,
  CheckCircle
} from "lucide-react";
import { FeedCard } from "@/components/app/FeedCard";
import { AddBalanceModal } from "@/components/app/AddBalanceModal";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { formatDistanceToNow } from "date-fns";
import { startStripeOnboarding } from "@/app/actions/startStripeOnboarding";
import { requestWithdrawal } from "@/app/actions/requestWithdrawal";
import { cn } from "@/lib/utils";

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

type AccountUser = {
  id: string;
  username: string;
  balance: number;
  balance_cents?: number;
  referral_code?: string | null;
  created_at: string;
};

type UnlockedParlay = {
  id: string;
  creator_id: string;
  unlock_price: number;
  created_at: string;
  status?: "pending" | "won" | "lost" | "void";
  is_win?: boolean | null;
  settled_at?: string | null;
  locked?: boolean;
  price_cents?: number;
  caption?: string | null;
  sport?: string | null;
  risk_level?: string | null;
  parlay_legs?: Array<{
    id: string;
    description: string;
    odds: number;
  }>;
};

type WalletHistoryItem = {
  type?: "deposit" | "unlock" | "referral";
  parlay_id?: string;
  amount_paid: number;
  created_at: string;
  description?: string;
};

interface DashboardStats {
  profileViews: number;
  totalUnlocks: number;
  revenue: number;
  conversion: number;
}

interface CreatorWallet {
  balanceCents: number;
  payoutsEnabled: boolean;
  hasStripeAccount: boolean;
  withdrawals: Array<{
    id: string;
    amount_cents: number;
    status: string;
    created_at: string;
  }>;
}

interface AccountPageClientProps {
  accountUser: AccountUser;
  unlockedParlays: UnlockedParlay[];
  creatorParlays?: any[];
  walletHistory: WalletHistoryItem[];
  isOwnAccount: boolean;
  authUserId: string | null;
  dashboardStats: DashboardStats | null;
  isCreator: boolean;
  creatorWallet: CreatorWallet | null;
  creatorWinRate?: string;
}

export function AccountPageClient({
  accountUser,
  unlockedParlays,
  creatorParlays = [],
  walletHistory,
  isOwnAccount,
  authUserId,
  dashboardStats,
  isCreator,
  creatorWallet,
  creatorWinRate = "--",
}: AccountPageClientProps) {
  const [activeTab, setActiveTab] = useState(isCreator ? "dashboard" : "unlocked");
  const router = useRouter();
  const [copied, setCopied] = useState(false);
  const [isAddBalanceOpen, setIsAddBalanceOpen] = useState(false);

  const tabs = [
    ...(isCreator ? [{ id: "dashboard", label: "Dashboard", icon: LayoutDashboard, disabled: false }] : []),
    { id: "unlocked", label: "Unlocked", icon: Trophy, disabled: false },
    { id: "referrals", label: "Referrals", icon: Users, disabled: isOwnAccount ? false : true },
    { id: "history", label: "Wallet", icon: History, disabled: isOwnAccount ? false : true },
    { id: "settings", label: "Settings", icon: Settings, disabled: true },
  ];

  const getWinRateColor = (value: string) => {
    const num = parseFloat(value.replace('%', ''));
    if (isNaN(num) || num < 50) return "text-white";
    if (num <= 65) return "text-yellow-500";
    return "text-green-500";
  };

  // Calculate stats
  const totalUnlocks = unlockedParlays.length;
  
  // Calculate creator stats
  const totalParlays = creatorParlays.length;
  const totalPicks = creatorParlays.reduce((sum, parlay) => {
    return sum + (Array.isArray(parlay.parlay_legs) ? parlay.parlay_legs.length : 0);
  }, 0);

  // Use real win rate if available, otherwise fallback
  const winRate = isCreator && creatorWinRate ? creatorWinRate : "--";

  const stats = [
    { label: "Total Unlocks", value: totalUnlocks.toString(), icon: LockOpen, color: "text-white" },
    { label: "Win Rate", value: winRate, icon: CheckCircle2, color: getWinRateColor(winRate) },
    { label: "Total Picks", value: totalPicks.toString(), icon: BarChart3, color: "text-white" },
  ];

  // Use real stats if available, otherwise use defaults
  const dashboardStatsData = dashboardStats || {
    profileViews: 0,
    totalUnlocks: 0,
    revenue: 0,
    conversion: 0,
  };

  const dashboardData = {
    analytics: [
      { 
        label: "Profile Views", 
        value: dashboardStatsData.profileViews.toLocaleString(), 
        trend: "+12%", 
        icon: Eye 
      },
      { 
        label: "Total Unlocks", 
        value: dashboardStatsData.totalUnlocks.toLocaleString(), 
        trend: "+8%", 
        icon: LockOpen 
      },
      { 
        label: "Revenue", 
        value: `$${dashboardStatsData.revenue.toLocaleString()}`, 
        trend: "+15%", 
        icon: Wallet 
      },
      { 
        label: "Conversion", 
        value: `${(dashboardStatsData.conversion * 100).toFixed(1)}%`, 
        trend: "+2%", 
        icon: MousePointer2 
      },
    ],
  };

  // Format wallet history for display
  const recentActivity = walletHistory.map((item) => {
    const amount = item.amount_paid;
    const isPositive = amount > 0;
    const typeLabel = item.type === "deposit" ? "Deposit" : item.type === "referral" ? "Referral Reward" : "Unlock";
    const description = item.description || (item.type === "unlock" && item.parlay_id ? `Parlay ${item.parlay_id.slice(0, 8)}` : typeLabel);
    
    return {
      type: typeLabel,
      item: description,
      time: formatDistanceToNow(new Date(item.created_at), { addSuffix: true }),
      amount: `${isPositive ? "+" : ""}$${Math.abs(amount / 100).toFixed(2)}`,
    };
  });

  const displayName = accountUser.username || "User";
  const avatarInitials = accountUser.username?.charAt(0).toUpperCase() || "U";
  const memberSince = new Date(accountUser.created_at).toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
  }).toUpperCase();

  // Creator wallet state
  const [walletLoading, setWalletLoading] = useState(false);
  const [withdrawAmount, setWithdrawAmount] = useState("");
  const MIN_WITHDRAWAL_CENTS = 5000;
  const balanceDollars = creatorWallet ? (creatorWallet.balanceCents / 100).toFixed(2) : "0.00";
  const balanceValue = (accountUser.balance_cents || accountUser.balance || 0) / 100;

  const handleStartOnboarding = async () => {
    if (!authUserId) return;
    setWalletLoading(true);
    try {
      const url = await startStripeOnboarding(authUserId);
      window.location.href = url;
    } catch (error: any) {
      alert(error.message || "Failed to start onboarding");
      setWalletLoading(false);
    }
  };

  const handleWithdraw = async () => {
    if (!authUserId || !creatorWallet) return;
    const amountCents = Math.round(parseFloat(withdrawAmount) * 100);
    
    if (isNaN(amountCents) || amountCents < MIN_WITHDRAWAL_CENTS) {
      alert(`Minimum withdrawal is $${(MIN_WITHDRAWAL_CENTS / 100).toFixed(2)}`);
      return;
    }

    setWalletLoading(true);
    try {
      await requestWithdrawal(authUserId, amountCents);
      setWithdrawAmount("");
      // Reload page to refresh wallet data
      window.location.reload();
    } catch (error: any) {
      alert(error.message || "Failed to process withdrawal");
      setWalletLoading(false);
    }
  };

  return (
    <div className="min-h-screen hero-gradient text-white font-sans selection:bg-primary/20">
      <AppHeader />
      
      <main className="container mx-auto px-4 py-12 max-w-6xl">
        {/* Profile Banner Section */}
        <section className="relative mb-12">
          <div className="glass-card rounded-[3rem] p-10 sm:p-14 border border-white/5 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-96 h-96 bg-primary/5 blur-[100px] -mr-48 -mt-48 rounded-full" />
            
            <div className="relative z-10 flex flex-col lg:flex-row items-center lg:items-start justify-between gap-12">
              <div className="flex flex-col sm:flex-row items-center sm:items-start gap-10 text-center sm:text-left">
                <div className="relative">
                  <div className="absolute inset-0 bg-primary/20 blur-2xl group-hover:bg-primary/30 transition-all" />
                  <Avatar className="w-28 h-28 sm:w-40 sm:h-40 rounded-[2.5rem] border-4 border-black relative z-10 bg-zinc-900 ring-2 ring-white/5">
                    <AvatarImage src="" />
                    <AvatarFallback className="bg-gradient-to-br from-zinc-800 to-zinc-950 text-4xl font-black rounded-[2.5rem]">{avatarInitials}</AvatarFallback>
                  </Avatar>
                  <div className="absolute -bottom-2 -right-2 w-12 h-12 bg-primary text-black flex items-center justify-center z-20 rounded-2xl shadow-[0_0_30px_rgba(255,102,0,0.5)] rotate-12 group-hover:rotate-0 transition-transform">
                    <Shield className="w-6 h-6" />
                  </div>
                </div>
                
                <div className="flex flex-col justify-center pt-2">
                  <div className="flex flex-col sm:flex-row items-center gap-5 mb-4">
                    <h1 className="text-5xl sm:text-6xl font-black uppercase tracking-tighter drop-shadow-2xl">{displayName}</h1>
                    {isCreator && (
                      <Badge className="bg-primary/10 text-primary border border-primary/20 px-4 py-2 rounded-xl font-black text-[10px]">VERIFIED PRO</Badge>
                    )}
                  </div>
                  
                  <p className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.4em] mb-10 flex items-center justify-center sm:justify-start gap-3">
                    <Clock className="w-4 h-4" /> ACTIVATED {memberSince}
                  </p>
                  
                  {isOwnAccount && (
                    <div className="flex flex-wrap justify-center sm:justify-start gap-10">
                      <div className="relative group/bal">
                        <p className="text-[9px] font-black text-zinc-500 uppercase tracking-[0.3em] mb-3">Available Liquidity</p>
                        <p className="text-5xl font-black text-white leading-none tracking-tighter">
                          <CountUp value={balanceValue} prefix="$" />
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {isOwnAccount && (
                <div className="flex flex-col gap-4 w-full sm:w-auto min-w-[240px]">
                  <Button 
                    onClick={() => setIsAddBalanceOpen(true)}
                    className="w-full h-16 bg-primary hover:bg-primary/90 text-black font-black uppercase text-sm tracking-[0.1em] rounded-2xl shadow-xl shadow-primary/20 transition-all hover:scale-[1.02] active:scale-[0.98] group"
                  >
                    Add Funds <Zap className="w-5 h-5 ml-2 group-hover:animate-pulse" />
                  </Button>
                  <Button variant="ghost" className="w-full h-16 bg-white/5 text-white font-black uppercase text-[10px] tracking-[0.3em] rounded-2xl border border-white/5 hover:bg-white/10 transition-all">
                    Withdraw Intel
                  </Button>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Stats Grid */}
        <section className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 mb-16">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              whileHover={{ y: -8 }}
              className="glass-card p-10 rounded-[2.5rem] border border-white/5 relative overflow-hidden group transition-all hover:border-primary/30"
            >
              <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-20 transition-opacity">
                <stat.icon className="w-16 h-16 text-primary" />
              </div>
              <p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-4">{stat.label}</p>
              <p className={cn("text-5xl font-black uppercase tracking-tighter", stat.color)}>{stat.value}</p>
            </motion.div>
          ))}
        </section>

        {/* Tabs and Content */}
        <div className="w-full">
          <div className="flex items-center w-full border-b border-white/5 mb-12">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => !tab.disabled && setActiveTab(tab.id)}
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
            {activeTab === "dashboard" && isCreator && (
              <motion.div
                key="dashboard"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-12"
              >
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  {dashboardData.analytics.map((item, i) => (
                    <div key={i} className="glass-card p-8 rounded-[2rem] border border-white/5 hover:border-primary/20 transition-all group">
                      <div className="flex items-center justify-between mb-6">
                        <div className="p-3 bg-white/5 rounded-xl group-hover:bg-primary/10 transition-colors">
                          <item.icon className="w-4 h-4 text-zinc-500 group-hover:text-primary transition-colors" />
                        </div>
                      </div>
                      <p className="text-[9px] font-black text-zinc-500 uppercase tracking-[0.3em] mb-2">{item.label}</p>
                      <p className="text-3xl font-black text-white tracking-tighter">{item.value}</p>
                    </div>
                  ))}
                </div>
                
                {/* Creator Parlays */}
                <div className="glass-card p-10 rounded-[3rem] border border-white/5">
                  <h3 className="text-2xl font-black uppercase tracking-tighter mb-8 flex items-center gap-4">
                    <FileText className="w-6 h-6 text-primary" /> My Parlays ({totalParlays})
                  </h3>
                  <div className="grid grid-cols-1 gap-6">
                    {creatorParlays.length > 0 ? (
                      creatorParlays.map((parlay) => {
                        const legs = Array.isArray(parlay.parlay_legs) ? parlay.parlay_legs : [];
                        const combinedDecimal = legs.reduce(
                          (acc: number, leg: any) => {
                            const odds = leg.odds || 0;
                            const decimal = odds > 0 ? odds / 100 + 1 : 100 / Math.abs(odds) + 1;
                            return acc * decimal;
                          },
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
                                name: accountUser.username || "Unknown",
                                avatar: (accountUser.username || "U").slice(0, 2).toUpperCase(),
                                level: "1",
                              },
                              caption: parlay.caption || undefined,
                              risk: parlay.risk_level || "low",
                              odds: combinedOdds,
                              likes: 0,
                              tails: 0,
                              winRate: creatorWinRate,
                              isLocked: parlay.locked || false,
                              unlockPrice: parlay.price_cents && parlay.price_cents > 0
                                ? `$${(parlay.price_cents / 100).toFixed(2)}`
                                : "Free",
                              picks: legs.map((leg: any) => ({
                                team: leg.description || "",
                                market: "",
                                line: "",
                                odds: leg.odds ? (leg.odds > 0 ? `+${leg.odds}` : leg.odds.toString()) : "",
                                isVisible: !parlay.locked || parlay.status === "won" || parlay.status === "lost",
                              })),
                            }}
                            status={(parlay.status || "pending") as "pending" | "won" | "lost" | "void"}
                            winRate={creatorWinRate}
                          />
                        );
                      })
                    ) : (
                      <div className="text-center py-12 text-zinc-500">
                        <p className="text-sm font-black uppercase tracking-widest">No parlays posted yet</p>
                      </div>
                    )}
                  </div>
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
                    const legs = Array.isArray(parlay.parlay_legs) ? parlay.parlay_legs : [];
                    const combinedDecimal = legs.reduce(
                      (acc: number, leg: any) => {
                        const odds = leg.odds || 0;
                        const decimal = odds > 0 ? odds / 100 + 1 : 100 / Math.abs(odds) + 1;
                        return acc * decimal;
                      },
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
                            name: "Unknown",
                            avatar: "U",
                            level: "1",
                          },
                          risk: parlay.risk_level || "low",
                          odds: combinedOdds,
                          likes: 0,
                          tails: 0,
                          winRate: "--",
                          isLocked: false,
                          picks: legs.map((leg: any) => ({
                            team: leg.description || "",
                            market: "",
                            line: "",
                            odds: leg.odds ? (leg.odds > 0 ? `+${leg.odds}` : leg.odds.toString()) : "",
                            isVisible: true,
                          })),
                        }}
                        status={(parlay.status || "pending") as "pending" | "won" | "lost" | "void"}
                        winRate="--"
                      />
                    );
                  })
                ) : (
                  <div className="col-span-full flex flex-col items-center justify-center py-24 text-center border-2 border-dashed border-white/5 bg-white/[0.01] rounded-[2rem]">
                    <div className="w-24 h-24 bg-primary/5 border border-primary/20 flex items-center justify-center mb-8 rotate-45">
                      <Trophy className="w-10 h-10 text-primary -rotate-45" />
                    </div>
                    <h3 className="text-2xl font-black uppercase tracking-tighter mb-3">No Intel Secured</h3>
                    <p className="text-zinc-500 max-w-xs mx-auto text-[10px] font-black uppercase tracking-[0.2em] leading-relaxed mb-8 opacity-60">
                      Institutional signals waiting for decryption in the terminal feed.
                    </p>
                    <Link href="/app">
                      <Button className="h-14 px-10 bg-primary text-black font-black uppercase text-sm tracking-[0.2em] rounded-2xl hover:bg-primary/90 transition-all hover:scale-105 shadow-xl shadow-primary/20">
                        Return to Terminal
                      </Button>
                    </Link>
                  </div>
                )}
              </motion.div>
            )}

            {activeTab === "referrals" && isOwnAccount && (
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

                    {accountUser.referral_code ? (
                      <div className="space-y-4">
                        <p className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.3em]">Your Referral Link</p>
                        <div className="flex flex-col sm:flex-row gap-4">
                          <div className="flex-1 bg-white/5 border border-white/10 rounded-2xl px-6 flex items-center h-16 group/input focus-within:border-primary/50 transition-colors">
                            <input 
                              readOnly 
                              value={`https://hittr.vercel.app/?ref=${accountUser.referral_code}`}
                              className="bg-transparent border-none outline-none w-full text-white font-mono text-sm tracking-tight"
                            />
                          </div>
                          <Button 
                            onClick={() => {
                              navigator.clipboard.writeText(`https://hittr.vercel.app/?ref=${accountUser.referral_code}`);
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
                    ) : (
                      <p className="text-zinc-500 text-sm">Referral code not available</p>
                    )}
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === "history" && isOwnAccount && (
              <motion.div
                key="history"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="max-w-3xl"
              >
                {isCreator && creatorWallet ? (
                  <>
                    {/* Creator Wallet Section */}
                    <div className="glass-card p-10 rounded-[3rem] border border-white/5 mb-8">
                      <div className="flex items-center justify-between mb-8">
                        <h3 className="text-2xl font-black uppercase tracking-tighter">Creator Wallet</h3>
                        <Wallet className="w-6 h-6 text-primary" />
                      </div>
                      <div className="space-y-6">
                        {/* Balance Display */}
                        <div className="border-l-2 border-primary pl-6 py-4">
                          <p className="text-[9px] font-black text-zinc-500 uppercase tracking-[0.3em] mb-2">Available Balance</p>
                          <p className="text-4xl font-black text-white leading-none tracking-tighter">${balanceDollars}</p>
                        </div>

                        {/* Payout Setup */}
                        {(!creatorWallet.hasStripeAccount || !creatorWallet.payoutsEnabled) && (
                          <div className="border border-primary/20 bg-primary/5 p-6 rounded-2xl">
                            <p className="text-sm font-black text-white uppercase tracking-widest mb-4">Complete Payout Setup</p>
                            <p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-4">
                              Connect your Stripe account to enable withdrawals
                            </p>
                            <Button
                              onClick={handleStartOnboarding}
                              disabled={walletLoading}
                              className="w-full h-12 bg-primary text-black font-black uppercase text-sm tracking-[0.2em] rounded-2xl hover:bg-primary/90"
                            >
                              {walletLoading ? (
                                <Loader2 className="w-4 h-4 animate-spin mr-2" />
                              ) : null}
                              Complete Payout Setup
                            </Button>
                          </div>
                        )}

                        {/* Withdraw Section */}
                        {creatorWallet.hasStripeAccount && creatorWallet.payoutsEnabled && (
                          <div className="border border-white/5 p-6 space-y-4 rounded-2xl">
                            <p className="text-sm font-black text-white uppercase tracking-widest">Withdraw Funds</p>
                            <div className="flex gap-4">
                              <input
                                type="number"
                                step="0.01"
                                min="50"
                                placeholder="50.00"
                                value={withdrawAmount}
                                onChange={(e) => setWithdrawAmount(e.target.value)}
                                className="flex-1 bg-white/5 border border-white/10 px-4 py-3 text-white font-black text-sm uppercase tracking-widest focus:outline-none focus:border-primary rounded-2xl"
                              />
                              <Button
                                onClick={handleWithdraw}
                                disabled={walletLoading || creatorWallet.balanceCents < MIN_WITHDRAWAL_CENTS}
                                className="h-12 px-8 bg-primary text-black font-black uppercase text-sm tracking-[0.2em] rounded-2xl hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed"
                              >
                                {walletLoading ? (
                                  <Loader2 className="w-4 h-4 animate-spin" />
                                ) : (
                                  "Withdraw"
                                )}
                              </Button>
                            </div>
                            {creatorWallet.balanceCents < MIN_WITHDRAWAL_CENTS && (
                              <p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">
                                Minimum withdrawal: $50.00
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Withdrawal History */}
                    <div className="glass-card p-10 rounded-[3rem] border border-white/5">
                      <div className="flex items-center justify-between mb-8">
                        <h3 className="text-2xl font-black uppercase tracking-tighter">Withdrawal History</h3>
                        <History className="w-6 h-6 text-primary" />
                      </div>
                      <div className="space-y-8">
                        {creatorWallet.withdrawals.length > 0 ? (
                          creatorWallet.withdrawals.map((withdrawal) => (
                            <div key={withdrawal.id} className="flex items-center justify-between group border-b border-white/5 pb-8 last:border-0 last:pb-0">
                              <div className="flex items-center gap-6">
                                <div className="w-12 h-12 rounded-2xl bg-green-500/10 text-green-500 flex items-center justify-center">
                                  <ArrowUpRight className="w-6 h-6" />
                                </div>
                                <div>
                                  <p className="text-base font-black text-white uppercase tracking-tighter group-hover:text-primary transition-colors mb-1">
                                    Withdrawal {withdrawal.status}
                                  </p>
                                  <p className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.2em]">
                                    {formatDistanceToNow(new Date(withdrawal.created_at), { addSuffix: true })} • {withdrawal.status}
                                  </p>
                                </div>
                              </div>
                              <span className="text-xl font-black text-green-500 tracking-tighter">
                                -${(withdrawal.amount_cents / 100).toFixed(2)}
                              </span>
                            </div>
                          ))
                        ) : (
                          <p className="text-zinc-500 text-sm">No withdrawal history</p>
                        )}
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="glass-card p-10 rounded-[3rem] border border-white/5">
                    <h3 className="text-2xl font-black uppercase tracking-tighter mb-10 flex items-center gap-4">
                      <History className="w-6 h-6 text-primary" /> TRANSACTION LOG
                    </h3>
                    <div className="space-y-8">
                      {recentActivity.length > 0 ? (
                        recentActivity.map((activity, i) => (
                          <div key={i} className="flex items-center justify-between group border-b border-white/5 pb-8 last:border-0 last:pb-0">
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
                        ))
                      ) : (
                        <p className="text-zinc-500 text-sm">No wallet history</p>
                      )}
                    </div>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <AddBalanceModal 
          isOpen={isAddBalanceOpen} 
          onClose={() => setIsAddBalanceOpen(false)} 
        />
      </main>
    </div>
  );
}
