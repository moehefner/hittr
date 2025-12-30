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
  MousePointer2
} from "lucide-react";
import { FeedCard } from "@/components/app/FeedCard";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/providers/AuthProvider";
import { formatDistanceToNow } from "date-fns";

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
  created_at: string;
};

type UnlockedParlay = {
  id: string;
  creator_id: string;
  unlock_price: number;
  created_at: string;
};

type WalletHistoryItem = {
  parlay_id: string;
  amount_paid: number;
  created_at: string;
};

interface AccountPageClientProps {
  accountUser: AccountUser;
  unlockedParlays: UnlockedParlay[];
  walletHistory: WalletHistoryItem[];
  isOwnAccount: boolean;
  authUserId: string | null;
}

export function AccountPageClient({
  accountUser,
  unlockedParlays,
  walletHistory,
  isOwnAccount,
  authUserId,
}: AccountPageClientProps) {
  const [isCreator] = useState(true); // Demo state - TODO: determine from user data
  const [activeTab, setActiveTab] = useState(isCreator ? "dashboard" : "unlocked");
  const router = useRouter();

  const tabs = [
    ...(isCreator ? [{ id: "dashboard", label: "Dashboard", icon: LayoutDashboard, disabled: false }] : []),
    { id: "unlocked", label: "Unlocked", icon: Trophy, disabled: false },
    { id: "history", label: "Wallet History", icon: History, disabled: isOwnAccount ? false : true },
    { id: "settings", label: "Preferences", icon: Settings, disabled: true },
  ];

  // Calculate stats
  const totalUnlocks = walletHistory.length;
  const winRate = "--"; // TODO: Calculate from parlays.is_win if available
  const netROI = "$0.00"; // TODO: Calculate if computable

  const stats = [
    { label: "Total Unlocks", value: totalUnlocks.toString(), icon: LockOpen, color: "text-white" },
    { label: "Win Rate", value: winRate, icon: CheckCircle2, color: "text-green-500" },
    { label: "Total Picks", value: "1,240", icon: BarChart3, color: "text-white" },
  ];

  const dashboardData = {
    analytics: [
      { label: "Profile Views", value: "4.2K", trend: "+12%", icon: Eye },
      { label: "Total Unlocks", value: "842", trend: "+8%", icon: LockOpen },
      { label: "Revenue", value: "$3,420", trend: "+15%", icon: Wallet },
      { label: "Conversion", value: "18.4%", trend: "+2%", icon: MousePointer2 },
    ],
    published: [
      { id: 101, title: "Sunday NFL Mega", odds: "+850", status: "Active", unlocks: 142, revenue: "$710" },
      { id: 102, title: "NBA Sharp Picks", odds: "+220", status: "Active", unlocks: 89, revenue: "$445" },
      { id: 103, title: "Night Owl MLB", odds: "+410", status: "Completed", unlocks: 256, revenue: "$1,280" },
    ],
    drafts: [
      { id: 201, title: "Monday Night Football", odds: "TBD", status: "Draft", lastEdited: "2 hours ago" },
      { id: 202, title: "UFC 300 Parlay", odds: "TBD", status: "Draft", lastEdited: "1 day ago" },
    ]
  };

  // Format wallet history for display
  const recentActivity = walletHistory.map((item) => ({
    type: "Unlock",
    item: `Parlay ${item.parlay_id.slice(0, 8)}`,
    time: formatDistanceToNow(new Date(item.created_at), { addSuffix: true }),
    amount: `-$${Number(item.amount_paid).toFixed(2)}`,
  }));

  const displayName = accountUser.username || "User";
  const avatarInitials = accountUser.username?.charAt(0).toUpperCase() || "U";
  const memberSince = new Date(accountUser.created_at).toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
  }).toUpperCase();

  return (
    <div className="min-h-screen bg-black text-white font-sans selection:bg-primary selection:text-black">
      <AppHeader />
      
      <main className="container mx-auto px-4 py-8 max-w-6xl">
        {/* Profile Banner Section */}
        <section className="relative mb-8 group">
          <div className="absolute inset-0 bg-primary/5 border border-primary/20 blur-[2px] group-hover:blur-[1px] transition-all duration-500" />
          <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-transparent opacity-50" />
          
          <div className="relative z-10 p-8 sm:p-12 flex flex-col lg:flex-row items-center lg:items-start justify-between gap-12 border border-white/10">
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-8 text-center sm:text-left">
              <div className="relative">
                <div className="absolute inset-0 bg-primary/20 blur-xl animate-pulse" />
                <Avatar className="w-24 h-24 sm:w-36 sm:h-36 rounded-none border-2 border-primary/50 relative z-10 bg-black">
                  <AvatarFallback className="bg-white/5 text-3xl font-black rounded-none">{avatarInitials}</AvatarFallback>
                </Avatar>
                <div className="absolute -bottom-3 -right-3 w-10 h-10 bg-primary text-black flex items-center justify-center z-20 shadow-[0_0_20px_rgba(255,107,0,0.5)]">
                  <Shield className="w-6 h-6" />
                </div>
              </div>
              
              <div className="flex flex-col justify-center pt-2">
                <div className="flex flex-col sm:flex-row items-center sm:items-center gap-4 mb-3">
                  <h1 className="text-4xl sm:text-5xl font-black uppercase tracking-tighter italic">{displayName}</h1>
                  <div className="flex items-center">
                    <div className="w-5 h-5 bg-primary rounded-full flex items-center justify-center shadow-[0_0_10px_rgba(255,107,0,0.5)]">
                      <Check className="w-3.5 h-3.5 text-black stroke-[4]" />
                    </div>
                  </div>
                </div>
                
                <p className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.4em] mb-8 flex items-center gap-2">
                  <Clock className="w-3 h-3" /> Member since {memberSince}
                </p>
                
                {isOwnAccount && (
                  <div className="flex flex-wrap justify-center sm:justify-start gap-6">
                    <div className="relative group/bal">
                      <div className="absolute inset-0 bg-white/5 blur-md group-hover/bal:bg-primary/5 transition-colors" />
                      <div className="relative border-l-2 border-primary pl-6 py-1">
                        <p className="text-[8px] font-black text-muted-foreground uppercase tracking-[0.3em] mb-2">Total Balance</p>
                        <p className="text-4xl font-black text-white leading-none tracking-tighter">
                          <CountUp value={Number(accountUser.balance) || 0} prefix="$" />
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {isOwnAccount && (
              <div className="flex flex-col gap-4 w-full sm:w-auto min-w-[200px]">
                <Button 
                  className="group relative w-full h-14 bg-primary text-black font-black uppercase text-xs tracking-[0.2em] rounded-none overflow-hidden transition-all hover:scale-[1.02] active:scale-[0.98]"
                  onClick={() => router.push(`/account/${accountUser.username}?tab=wallet`)}
                >
                  <div className="absolute inset-0 bg-white/20 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-500" />
                  <span className="relative z-10 flex items-center justify-center gap-2">
                    Add Funds <ArrowUpRight className="w-4 h-4" />
                  </span>
                </Button>
                <Button variant="outline" className="w-full h-14 border-white/10 text-white font-black uppercase text-xs tracking-[0.2em] rounded-none hover:bg-white/5 hover:border-white/30 transition-all">
                  Withdraw
                </Button>
              </div>
            )}
          </div>
        </section>

        {/* Quick Stats Grid */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-12">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              whileHover={{ y: -5, borderColor: "rgba(255,107,0,0.5)" }}
              className="bg-white/[0.03] border border-white/5 p-8 relative overflow-hidden group cursor-default transition-colors flex flex-col items-center justify-center text-center min-h-[140px]"
            >
              <div className="absolute top-0 right-0 p-3 opacity-10 group-hover:opacity-30 transition-opacity">
                <stat.icon className="w-8 h-8 text-primary" />
              </div>
              <p className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.3em] mb-4">{stat.label}</p>
              <p className={`text-4xl font-black uppercase tracking-tighter ${stat.color}`}>{stat.value}</p>
            </motion.div>
          ))}
        </section>

        <div className="w-full">
          {/* Main Content Area */}
          <div className="w-full">
            <div className="flex items-center border-b border-white/10 mb-8">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => !tab.disabled && setActiveTab(tab.id)}
                  disabled={tab.disabled}
                  className={`group relative flex-1 py-5 text-[10px] font-black uppercase tracking-[0.2em] transition-all whitespace-nowrap flex items-center justify-center gap-3 ${
                    activeTab === tab.id 
                      ? "text-white" 
                      : tab.disabled 
                        ? "text-white/10 cursor-not-allowed" 
                        : "text-white/40 hover:text-white"
                  }`}
                >
                  <tab.icon className={`w-4 h-4 transition-colors ${activeTab === tab.id ? "text-primary" : "group-hover:text-primary/60"}`} />
                  {tab.label}
                  {activeTab === tab.id && (
                    <motion.div
                      layoutId="activeTabAccount"
                      className="absolute bottom-[-1px] left-0 right-0 h-[3px] bg-primary z-10"
                      transition={{ type: "spring", bounce: 0, duration: 0.4 }}
                    />
                  )}
                </button>
              ))}
            </div>

            <AnimatePresence mode="wait">
              {activeTab === "dashboard" && isCreator && (
                <motion.div
                  key="dashboard-content"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="space-y-12"
                >
                  {/* Analytics Grid */}
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                    {dashboardData.analytics.map((item, i) => (
                      <div key={i} className="bg-white/[0.02] border border-white/5 p-6 hover:border-primary/20 transition-colors">
                        <div className="flex items-center justify-between mb-4">
                          <item.icon className="w-4 h-4 text-primary" />
                          <span className="text-[10px] font-black text-green-500 uppercase tracking-widest">{item.trend}</span>
                        </div>
                        <p className="text-[8px] font-black text-muted-foreground uppercase tracking-[0.3em] mb-1">{item.label}</p>
                        <p className="text-2xl font-black text-white">{item.value}</p>
                      </div>
                    ))}
                  </div>

                  {/* Parlays Management */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* Published */}
                    <div className="space-y-6">
                      <div className="flex items-center justify-between border-b border-white/10 pb-4">
                        <h3 className="text-sm font-black uppercase tracking-[0.3em] flex items-center gap-3">
                          <CheckCircle2 className="w-4 h-4 text-green-500" /> Published
                        </h3>
                        <span className="text-[10px] font-black text-muted-foreground uppercase">{dashboardData.published.length} Total</span>
                      </div>
                      <div className="space-y-3">
                        {dashboardData.published.map((item) => (
                          <div key={item.id} className="bg-white/[0.03] border border-white/5 p-5 group hover:bg-white/[0.05] transition-all">
                            <div className="flex items-center justify-between mb-3">
                              <h4 className="text-xs font-black uppercase tracking-widest group-hover:text-primary transition-colors">{item.title}</h4>
                              <Badge className="bg-green-500/10 text-green-500 border-none text-[8px] rounded-none px-2">{item.status}</Badge>
                            </div>
                            <div className="flex items-center gap-6">
                              <div>
                                <p className="text-[8px] font-black text-muted-foreground uppercase tracking-widest mb-1">Odds</p>
                                <p className="text-xs font-black text-white">{item.odds}</p>
                              </div>
                              <div>
                                <p className="text-[8px] font-black text-muted-foreground uppercase tracking-widest mb-1">Unlocks</p>
                                <p className="text-xs font-black text-white">{item.unlocks}</p>
                              </div>
                              <div>
                                <p className="text-[8px] font-black text-muted-foreground uppercase tracking-widest mb-1">Revenue</p>
                                <p className="text-xs font-black text-primary">{item.revenue}</p>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Drafts */}
                    <div className="space-y-6">
                      <div className="flex items-center justify-between border-b border-white/10 pb-4">
                        <h3 className="text-sm font-black uppercase tracking-[0.3em] flex items-center gap-3">
                          <FileText className="w-4 h-4 text-primary" /> Drafts
                        </h3>
                        <span className="text-[10px] font-black text-muted-foreground uppercase">{dashboardData.drafts.length} Total</span>
                      </div>
                      <div className="space-y-3">
                        {dashboardData.drafts.map((item) => (
                          <div key={item.id} className="bg-white/[0.03] border border-white/5 p-5 group hover:bg-white/[0.05] transition-all">
                            <div className="flex items-center justify-between mb-3">
                              <h4 className="text-xs font-black uppercase tracking-widest group-hover:text-primary transition-colors">{item.title}</h4>
                              <Badge className="bg-primary/10 text-primary border-none text-[8px] rounded-none px-2">DRAFT</Badge>
                            </div>
                            <div className="flex items-center justify-between">
                              <div>
                                <p className="text-[8px] font-black text-muted-foreground uppercase tracking-widest mb-1">Last Edited</p>
                                <p className="text-xs font-black text-white/60">{item.lastEdited}</p>
                              </div>
                              <Button variant="ghost" className="h-8 px-4 text-[10px] font-black uppercase tracking-widest hover:bg-primary hover:text-black rounded-none">
                                Continue Editing
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {activeTab === "unlocked" && (
                <motion.div
                  key="unlocked-content"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="space-y-6"
                >
                  {unlockedParlays.length > 0 ? (
                    <div className="text-white/60 text-sm">
                      {/* TODO: Map unlockedParlays to FeedCard format when parlay data structure is available */}
                      <p>Unlocked Parlays: {unlockedParlays.length}</p>
                      {/* Note: FeedCard expects specific format with creator, picks, etc. 
                          This needs additional data from parlays table or join with users table */}
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center py-24 text-center border-2 border-dashed border-white/5 bg-white/[0.01]">
                      <div className="w-24 h-24 bg-primary/5 border border-primary/20 flex items-center justify-center mb-8 rotate-45">
                        <Trophy className="w-10 h-10 text-primary -rotate-45" />
                      </div>
                      <h3 className="text-2xl font-black uppercase tracking-tighter mb-3">No Intel Secured</h3>
                      <p className="text-muted-foreground max-w-xs mx-auto text-[10px] font-bold uppercase tracking-[0.2em] leading-relaxed mb-8 opacity-60">
                        Institutional signals waiting for decryption in the terminal feed.
                      </p>
                      <Link href="/app">
                        <Button className="h-14 px-10 bg-white text-black font-black uppercase text-xs tracking-[0.2em] rounded-none hover:bg-primary hover:text-black transition-colors">
                          Return to Terminal
                        </Button>
                      </Link>
                    </div>
                  )}
                </motion.div>
              )}

              {activeTab === "history" && isOwnAccount && (
                <motion.div
                  key="history-content"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="space-y-6"
                >
                  <section className="border border-white/10 p-8 bg-white/[0.02]">
                    <div className="flex items-center justify-between mb-8">
                      <h3 className="text-sm font-black uppercase tracking-[0.3em]">Recent Activity</h3>
                      <History className="w-5 h-5 text-muted-foreground/40" />
                    </div>
                    <div className="space-y-8">
                      {recentActivity.length > 0 ? (
                        recentActivity.map((activity, i) => (
                          <div key={i} className="flex items-center justify-between group cursor-default border-b border-white/5 pb-6 last:border-0 last:pb-0">
                            <div className="flex items-center gap-6">
                              <div className={`w-2 h-2 rounded-full ${activity.amount.startsWith('+') ? 'bg-green-500 animate-pulse' : 'bg-primary'}`} />
                              <div>
                                <p className="text-xs font-black text-white uppercase group-hover:text-primary transition-colors mb-1">{activity.item}</p>
                                <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest">{activity.time} • {activity.type}</p>
                              </div>
                            </div>
                            <span className={`text-xs font-black ${activity.amount.startsWith('+') ? 'text-green-500' : 'text-white/60'}`}>
                              {activity.amount}
                            </span>
                          </div>
                        ))
                      ) : (
                        <p className="text-muted-foreground text-sm">No wallet history</p>
                      )}
                    </div>
                  </section>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </main>
    </div>
  );
}
