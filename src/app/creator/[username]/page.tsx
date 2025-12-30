"use client";

import { use } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Shield, 
  Trophy, 
  Zap, 
  TrendingUp, 
  CheckCircle2,
  Clock,
  Users,
  BarChart3,
  ArrowLeft,
  Share2,
  Check,
  Target,
  Sparkles
} from "lucide-react";
import { FeedCard } from "@/components/app/FeedCard";
import Link from "next/link";
import { AppHeader } from "@/components/app/AppHeader";
import { UnlockConfirmModal } from "@/components/app/UnlockConfirmModal";
import { ParlayUnlockedModal } from "@/components/app/ParlayUnlockedModal";
import { useState } from "react";
import { cn } from "@/lib/utils";

export default function CreatorProfilePage({ params }: { params: Promise<{ username: string }> }) {
  const resolvedParams = use(params);
  const username = resolvedParams.username;

  const [parlayToUnlock, setParlayToUnlock] = useState<any>(null);
  const [unlockedParlay, setUnlockedParlay] = useState<any>(null);
  const [isUnlocking, setIsUnlocking] = useState(false);
  const [unlockSuccess, setUnlockSuccess] = useState(false);

  const handleUnlockClick = (pick: any) => {
    setParlayToUnlock(pick);
  };

  const handleConfirmUnlock = () => {
    setIsUnlocking(true);
    const targetParlay = parlayToUnlock;
    
    setTimeout(() => {
      setIsUnlocking(false);
      setUnlockSuccess(true);
      
      setTimeout(() => {
        setUnlockSuccess(false);
        setParlayToUnlock(null);
        
        setTimeout(() => {
          if (targetParlay) {
            setUnlockedParlay(targetParlay);
          }
        }, 100);
      }, 2500); 
    }, 2000);
  };

  const creatorStats = [
    { label: "Win Rate", value: "68.2%", icon: CheckCircle2, trend: "+2.4%", color: "text-primary" },
    { label: "Avg Odds", value: "+145", icon: Zap, trend: "Stable", color: "text-white" },
    { label: "Total Picks", value: "1,240", icon: BarChart3, trend: "+45", color: "text-white" },
  ];

  const recentParlays = [
    {
      id: 1,
      creator: { name: username, avatar: username.substring(0, 2).toUpperCase(), level: "4" },
      risk: "High",
      odds: "+450",
      likes: 124,
      tails: 45,
      isLocked: false,
      sport: "nba",
      winRate: "68%",
      picks: [
        { team: "Lakers", market: "ML", line: "vs GSW", odds: "-110", isVisible: true },
        { team: "Knicks", market: "Spread", line: "-4.5", odds: "-110", isVisible: true },
        { team: "Suns", market: "Total", line: "O 224.5", odds: "-110", isVisible: true },
      ]
    },
    {
      id: 2,
      creator: { name: username, avatar: username.substring(0, 2).toUpperCase(), level: "4" },
      risk: "Medium",
      odds: "+220",
      likes: 89,
      tails: 12,
      isLocked: true,
      unlockPrice: "$4.99",
      sport: "nfl",
      winRate: "68%",
      picks: [
        { team: "Eagles", market: "ML", line: "vs DAL", odds: "-145", isVisible: false },
        { team: "Chiefs", market: "Spread", line: "-3.5", odds: "-110", isVisible: false },
      ]
    },
    {
      id: 3,
      creator: { name: username, avatar: username.substring(0, 2).toUpperCase(), level: "4" },
      risk: "Low",
      odds: "-110",
      likes: 245,
      tails: 156,
      isLocked: false,
      sport: "mlb",
      winRate: "68%",
      picks: [
        { team: "Dodgers", market: "Run Line", line: "-1.5", odds: "-110", isVisible: true },
      ]
    }
  ];

  return (
    <div className="min-h-screen hero-gradient text-white font-sans selection:bg-primary/20">
      <AppHeader />
      
      <main className="container mx-auto px-4 py-12 max-w-6xl">
        <Link href="/app" className="inline-flex items-center gap-3 text-[10px] font-black uppercase tracking-[0.4em] text-zinc-500 hover:text-primary transition-all mb-12 group">
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          BACK TO HUB
        </Link>

        {/* Creator Profile Header */}
        <section className="relative mb-12">
          <div className="glass-card rounded-[3rem] p-10 sm:p-14 border border-white/5 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-96 h-96 bg-primary/5 blur-[100px] -mr-48 -mt-48 rounded-full" />
            
            <div className="relative z-10 flex flex-col lg:flex-row items-center lg:items-start justify-between gap-12">
              <div className="flex flex-col sm:flex-row items-center sm:items-start gap-10 text-center sm:text-left">
                <div className="relative">
                  <div className="absolute inset-0 bg-primary/20 blur-2xl group-hover:bg-primary/30 transition-all" />
                  <Avatar className="w-28 h-28 sm:w-40 sm:h-40 rounded-[2.5rem] border-4 border-black relative z-10 bg-zinc-900 ring-2 ring-white/5">
                    <AvatarFallback className="bg-gradient-to-br from-zinc-800 to-zinc-950 text-4xl font-black rounded-[2.5rem]">
                      {username.substring(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="absolute -bottom-2 -right-2 w-12 h-12 bg-primary text-black flex items-center justify-center z-20 rounded-2xl shadow-[0_0_30px_rgba(255,102,0,0.5)] rotate-12 group-hover:rotate-0 transition-transform">
                    <Shield className="w-6 h-6" />
                  </div>
                </div>
                
                <div className="flex flex-col justify-center pt-2">
                  <div className="flex flex-col sm:flex-row items-center gap-5 mb-4">
                    <h1 className="text-5xl sm:text-6xl font-black uppercase tracking-tighter drop-shadow-2xl">@{username}</h1>
                    <Badge className="bg-primary/10 text-primary border border-primary/20 px-4 py-2 rounded-xl font-black text-[10px]">VERIFIED CREATOR</Badge>
                  </div>
                  
                  <div className="flex flex-col gap-2 mb-10">
                    <p className="text-sm sm:text-xl font-black text-primary uppercase tracking-[0.2em] flex items-center gap-3 justify-center sm:justify-start">
                      <Users className="w-5 h-5" /> 12,400 ACTIVE TAILS
                    </p>
                    <p className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.4em] flex items-center justify-center sm:justify-start gap-3">
                      <Clock className="w-4 h-4" /> ACTIVATED DEC 2024
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-4 w-full sm:w-auto min-w-[240px]">
                <Button className="w-full h-16 bg-primary hover:bg-primary/90 text-black font-black uppercase text-sm tracking-[0.1em] rounded-2xl shadow-xl shadow-primary/20 transition-all hover:scale-[1.02] active:scale-[0.98] group">
                  Follow <Sparkles className="w-5 h-5 ml-2 group-hover:animate-pulse" />
                </Button>
                <Button variant="ghost" className="w-full h-16 bg-white/5 text-white font-black uppercase text-[10px] tracking-[0.3em] rounded-2xl border border-white/5 hover:bg-white/10 transition-all">
                  <Share2 className="w-4 h-4 mr-2" /> Share Profile
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* Stats Grid */}
        <section className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 mb-16">
          {creatorStats.map((stat, i) => (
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
              <p className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.4em] mb-4">{stat.label}</p>
              <div className="flex items-baseline gap-3">
                <p className={cn("text-5xl font-black uppercase tracking-tighter", stat.color)}>{stat.value}</p>
                <span className="text-[10px] font-black text-primary/60 uppercase tracking-widest">{stat.trend}</span>
              </div>
            </motion.div>
          ))}
        </section>

        {/* Recent Parlays Feed */}
        <section className="space-y-10">
          <div className="flex items-end justify-between border-b border-white/5 pb-8">
            <div className="flex flex-col gap-2">
              <h2 className="text-3xl font-black uppercase tracking-tighter flex items-center gap-4">
                <Target className="w-8 h-8 text-primary" />
                RECENT SIGNALS
              </h2>
              <p className="text-[10px] font-black text-zinc-500 uppercase tracking-[0.3em]">Institutional grade picks for the community</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {recentParlays.map((parlay) => (
              <FeedCard 
                key={parlay.id} 
                pick={parlay as any} 
                onUnlock={() => handleUnlockClick(parlay)}
              />
            ))}
          </div>
        </section>
      </main>

      <UnlockConfirmModal
        isOpen={!!parlayToUnlock}
        onClose={() => setParlayToUnlock(null)}
        onConfirm={handleConfirmUnlock}
        isLoading={isUnlocking}
        isSuccess={unlockSuccess}
        creator={parlayToUnlock?.creator}
        price={parlayToUnlock?.unlockPrice}
        parlaySummary={parlayToUnlock?.picks as any}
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
  );
}
