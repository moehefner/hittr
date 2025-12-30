"use client";

    import { useState, useEffect } from "react";
    import { FeedCard } from "./FeedCard";
    import { Skeleton } from "@/components/ui/skeleton";
    import { motion, AnimatePresence } from "framer-motion";
    import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
    import { Avatar, AvatarFallback } from "@/components/ui/avatar";
    import { Badge } from "@/components/ui/badge";
    import { Button } from "@/components/ui/button";
    import { TrendingUp, Users, Calendar, BarChart3, Shield } from "lucide-react";
    import { ParlayUnlockedModal } from "./ParlayUnlockedModal";
    import { UnlockConfirmModal } from "./UnlockConfirmModal";
    import { useRouter } from "next/navigation";
    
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
      const [loading, setLoading] = useState(true);
      const [selectedCreator, setSelectedCreator] = useState<Creator | null>(null);
      const [unlockedParlay, setUnlockedParlay] = useState<Parlay | null>(null);
      const [parlayToUnlock, setParlayToUnlock] = useState<Parlay | null>(null);
      const [isUnlocking, setIsUnlocking] = useState(false);
      const [unlockSuccess, setUnlockSuccess] = useState(false);
      const [timeframe, setTimeframe] = useState("30");
      const router = useRouter();
      const isLoggedIn = true; // Demo state

      const handleUnlockClick = (pick: any) => {
        if (!isLoggedIn) {
          router.push("/auth");
          return;
        }
        setParlayToUnlock(pick);
      };

      const handleConfirmUnlock = () => {
        setIsUnlocking(true);
        // Capture the parlay to unlock in a local variable to ensure we have it later
        const targetParlay = parlayToUnlock;
        
        // Simulate API call
        setTimeout(() => {
          setIsUnlocking(false);
          setUnlockSuccess(true);
          
          // Wait for confetti then go straight to ParlayUnlockedModal
          setTimeout(() => {
            setUnlockSuccess(false);
            setParlayToUnlock(null);
            
            // Small delay to let the first modal finish closing
            setTimeout(() => {
              if (targetParlay) {
                setUnlockedParlay(targetParlay);
              }
            }, 100);
          }, 2500); 
        }, 2000);
      };

    const handleCloseUnlockModal = () => {
      // If we're in the middle of a success transition, don't allow manual close
      // or at least don't reset things in a way that breaks the transition
      if (unlockSuccess) return;
      
      setParlayToUnlock(null);
    };
    
    useEffect(() => {
      setLoading(true);
      const timer = setTimeout(() => setLoading(false), 1000);
      return () => clearTimeout(timer);
    }, [activeTab, activeSport]);
    
      if (loading) {
        return (
          <div className="space-y-6 mt-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-black border border-white/10 p-5 space-y-6">
                <div className="flex items-center gap-3">
                  <Skeleton className="w-10 h-10 rounded-none bg-white/5" />
                  <div className="space-y-2">
                    <Skeleton className="h-3 w-24 bg-white/5" />
                    <Skeleton className="h-2 w-16 bg-white/5" />
                  </div>
                </div>
                <Skeleton className="h-24 w-full rounded-none bg-white/5" />
                <div className="flex justify-between items-center">
                  <Skeleton className="h-4 w-12 bg-white/5" />
                  <Skeleton className="h-10 w-28 rounded-none bg-white/5" />
                </div>
              </div>
            ))}
          </div>
        );
      }
    
        // Mock data
        const mockPicks = [
            {
              id: 1,
              creator: { 
                name: "SharpSignals", 
                avatar: "SS", 
                level: "4",
                winRate: "42%",
                last10: ["W", "L", "L", "W", "W", "L", "W", "L", "L", "L"],
                avgOdds: "+120",
                riskDistribution: { low: 20, med: 30, high: 40, extreme: 10 }
              },
              risk: "High",
              odds: "+450",
              likes: 124,
              tails: 45,
              isLocked: true,
              sport: "nba",
              unlockPrice: "$4.99",
              winRate: "42%",
              caption: "Lakers are a lock tonight. Trust the process.",
              picks: [
              { team: "Lakers", market: "ML", line: "vs GSW", odds: "-110", isVisible: true },
              { team: "Knicks", market: "Spread", line: "-4.5", odds: "-110", isVisible: false },
              { team: "Suns", market: "Total", line: "O 224.5", odds: "-110", isVisible: false },
            ]
          },
          {
            id: 2,
            creator: { 
              name: "ParlayPrince", 
              avatar: "PP", 
              level: "2",
              winRate: "58%",
              last10: ["W", "W", "L", "W", "L", "W", "W", "W", "L", "W"],
              avgOdds: "+240",
              riskDistribution: { low: 10, med: 50, high: 30, extreme: 10 }
            },
            risk: "Medium",
            odds: "+220",
            likes: 89,
            tails: 12,
            isLocked: false,
            sport: "nfl",
            winRate: "58%",
            picks: [
              { team: "Chiefs", market: "ML", line: "vs BUF", odds: "-140", isVisible: true },
              { team: "Eagles", market: "ML", line: "vs DAL", odds: "-160", isVisible: true },
            ]
          },
          {
            id: 3,
            creator: { 
              name: "GreenDotOnly", 
              avatar: "GD", 
              level: "7",
              winRate: "82%",
              last10: ["W", "W", "W", "W", "L", "W", "W", "W", "W", "W"],
              avgOdds: "-110",
              riskDistribution: { low: 70, med: 20, high: 10, extreme: 0 }
            },
            risk: "Extreme",
            odds: "+1200",
            likes: 542,
            tails: 210,
            isLocked: true,
            unlockPrice: "$9.99",
            sport: "nba",
            winRate: "82%",
            picks: [
              { team: "Nuggets", market: "ML", line: "vs BOS", odds: "+120", isVisible: false },
            ]
          },
            {
              id: 4,
              creator: { 
                name: "FreebieKing", 
                avatar: "FK", 
                level: "1",
                winRate: "62%",
                last10: ["W", "L", "W", "W", "L", "W", "L", "W", "W", "W"],
                avgOdds: "-110",
                riskDistribution: { low: 50, med: 50, high: 0, extreme: 0 }
              },
              risk: "Low",
              odds: "-110",
              likes: 45,
              tails: 12,
              isLocked: true,
              unlockPrice: "Free",
              sport: "nfl",
              winRate: "62%",
              picks: [
                { team: "Dolphins", market: "ML", line: "vs NYJ", odds: "-180", isVisible: false },
              ]
            }
          ];
    
      const filteredPicks = mockPicks.filter(pick => 
        activeSport === "all" || pick.sport === activeSport
      );
    
      if (filteredPicks.length === 0) {
        return (
          <div className="mt-20 text-center space-y-4">
            <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-6">
              <span className="text-4xl text-muted-foreground">🎯</span>
            </div>
            <h3 className="text-xl font-bold uppercase tracking-tight">No picks found</h3>
            <p className="text-muted-foreground max-w-xs mx-auto text-sm font-medium leading-relaxed">
              Looks like there are no picks for this sport yet. Try checking another category.
            </p>
          </div>
        );
      }
    
      return (
        <div className="space-y-6 mt-6">
          <AnimatePresence mode="popLayout">
            {filteredPicks.map((pick) => (
                <motion.div
                  key={pick.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.3 }}
                >
                    <FeedCard 
                      pick={pick} 
                      onCreatorClick={() => setSelectedCreator(pick.creator)} 
                      onUnlock={() => handleUnlockClick(pick)}
                    />
                  </motion.div>
              ))}
            </AnimatePresence>

          <Dialog open={!!selectedCreator} onOpenChange={() => setSelectedCreator(null)}>
            <DialogContent className="max-w-md bg-black border border-white/10 rounded-none p-0 overflow-hidden">
              {selectedCreator && (
                <div className="flex flex-col">
                  <div className="h-1 w-full bg-primary" />
                  <div className="p-6">
                    <DialogHeader className="mb-6">
                      <div className="flex items-center gap-4">
                        <div className="relative">
                          <Avatar className="w-16 h-16 rounded-none border border-white/20">
                            <AvatarFallback className="bg-white/5 text-xl font-black rounded-none">{selectedCreator.avatar}</AvatarFallback>
                          </Avatar>
                          <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-white text-black flex items-center justify-center">
                            <Shield className="w-3.5 h-3.5" />
                          </div>
                        </div>
                          <div className="text-left">
                            <DialogTitle className="text-2xl font-black uppercase tracking-tight text-white mb-1">
                              {selectedCreator.name}
                            </DialogTitle>
                            <div className="flex items-center gap-2">
                            <Badge variant="outline" className="h-5 px-2 text-[8px] font-black uppercase border-primary/50 text-primary bg-primary/5 rounded-none">
                              Level {selectedCreator.level}
                            </Badge>
                            <span className="text-[10px] font-bold text-muted-foreground/40 uppercase">Institutional Verified</span>
                          </div>
                        </div>
                      </div>
                    </DialogHeader>

                    {/* Stats Grid */}
                    <div className="grid grid-cols-2 gap-4 mb-6">
                      <div className="bg-white/5 border border-white/5 p-4">
                        <p className="text-[8px] font-black text-muted-foreground uppercase tracking-widest mb-1">OVERALL WINRATE</p>
                          <div className="flex items-baseline gap-2">
                            <span className={`text-2xl font-black ${
                              parseInt(selectedCreator.winRate) >= 65 
                                ? 'text-green-500' 
                                : parseInt(selectedCreator.winRate) > 55 
                                  ? 'text-yellow-500' 
                                  : 'text-white'
                            }`}>
                              {selectedCreator.winRate}
                            </span>
                            <TrendingUp className="w-4 h-4 text-muted-foreground/40" />
                          </div>
                      </div>
                      <div className="bg-white/5 border border-white/5 p-4">
                        <p className="text-[8px] font-black text-muted-foreground uppercase tracking-widest mb-1">Average Odds</p>
                        <div className="flex items-baseline gap-2">
                          <span className="text-2xl font-black text-white">{selectedCreator.avgOdds}</span>
                          <BarChart3 className="w-4 h-4 text-muted-foreground/40" />
                        </div>
                      </div>
                    </div>

                    {/* Performance Toggle & History */}
                    <div className="mb-6">
                      <div className="flex items-center justify-between mb-3">
                        <p className="text-[8px] font-black text-muted-foreground uppercase tracking-widest">Last 10 Performance</p>
                        <div className="flex bg-white/5 p-0.5 border border-white/5">
                          {["30", "60", "90"].map((t) => (
                            <button
                              key={t}
                              onClick={() => setTimeframe(t)}
                              className={`px-2 py-1 text-[8px] font-black transition-colors ${timeframe === t ? 'bg-white/10 text-white' : 'text-muted-foreground/40 hover:text-white'}`}
                            >
                              {t}D
                            </button>
                          ))}
                        </div>
                      </div>
                      <div className="flex gap-1.5">
                        {selectedCreator.last10.map((res, i) => (
                          <div 
                            key={i}
                            className={`w-full h-8 flex items-center justify-center text-[10px] font-black border ${res === 'W' ? 'bg-green-500/10 border-green-500/30 text-green-500' : 'bg-red-500/10 border-red-500/30 text-red-500'}`}
                          >
                            {res}
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Risk Distribution */}
                    <div className="mb-8">
                      <p className="text-[8px] font-black text-muted-foreground uppercase tracking-widest mb-3">Risk Distribution Summary</p>
                      <div className="h-2 w-full flex bg-white/5 border border-white/5 overflow-hidden">
                        <div style={{ width: `${selectedCreator.riskDistribution.low}%` }} className="h-full bg-green-500" />
                        <div style={{ width: `${selectedCreator.riskDistribution.med}%` }} className="h-full bg-yellow-500" />
                        <div style={{ width: `${selectedCreator.riskDistribution.high}%` }} className="h-full bg-red-500" />
                        <div style={{ width: `${selectedCreator.riskDistribution.extreme}%` }} className="h-full bg-primary" />
                      </div>
                      <div className="flex justify-between mt-2">
                        <div className="flex items-center gap-1.5">
                          <div className="w-1.5 h-1.5 bg-green-500" />
                          <span className="text-[8px] font-bold text-muted-foreground uppercase">Low</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <div className="w-1.5 h-1.5 bg-yellow-500" />
                          <span className="text-[8px] font-bold text-muted-foreground uppercase">Med</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <div className="w-1.5 h-1.5 bg-red-500" />
                          <span className="text-[8px] font-bold text-muted-foreground uppercase">High</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <div className="w-1.5 h-1.5 bg-primary" />
                          <span className="text-[8px] font-bold text-muted-foreground uppercase">Ext</span>
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="grid grid-cols-2 gap-3 pt-6 border-t border-white/5">
                      <Button variant="outline" className="rounded-none border-white/10 h-11 text-[10px] font-black uppercase tracking-widest hover:bg-white/5">
                        Follow Creator
                      </Button>
                      <Button className="rounded-none bg-primary text-black h-11 text-[10px] font-black uppercase tracking-widest hover:bg-primary/90 glow-orange">
                        View Full Profile
                      </Button>
                    </div>
                  </div>
                </div>
              )}
            </DialogContent>
            </Dialog>
    
            <UnlockConfirmModal
              isOpen={!!parlayToUnlock}
              onClose={handleCloseUnlockModal}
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
