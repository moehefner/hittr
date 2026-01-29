"use client";

import React, { useState, useMemo, useEffect } from "react";
import { useRouter } from "next/navigation";
import { 
  ChevronLeft, 
  X, 
  Plus, 
  Trophy, 
  Check, 
  Search,
  Dribbble,
  Activity,
  User,
  Info,
  Zap,
  Star,
  Target,
  Loader2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription,
  DialogFooter
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { AnimatePresence, motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { getCreatorEligibility } from "@/app/actions/getCreatorEligibility";
import { postParlay } from "@/app/actions/postParlay";
import { getSportLogoUrl } from "@/lib/sports";

// Types
type Step = "sport" | "game" | "market" | "pick";

interface ApiSport {
  key: string;
  group: string;
  title: string;
  description: string;
  active: boolean;
  has_outrights: boolean;
}

interface ApiGame {
  id: string;
  sport_key: string;
  sport_title: string;
  commence_time: string;
  home_team: string;
  away_team: string;
  bookmakers: Array<{
    key: string;
    title: string;
    last_update: string;
    markets: Array<{
      key: string;
      last_update: string;
      outcomes: Array<{
        name: string;
        price: number;
        point?: number;
      }>;
    }>;
  }>;
}

interface Sport {
  key: string;
  name: string;
  icon: React.ElementType;
  color: string;
}

interface Game {
  id: string;
  sport_key: string;
  home_team: string;
  away_team: string;
  commence_time: string;
  sport_title: string;
  bookmakers: ApiGame["bookmakers"];
}

interface Market {
  key: string;
  label: string;
}

interface Pick {
  name: string;
  price: number; // American odds
  point?: number;
  market_key: string;
}

interface ParlayLeg {
  sport_key: string;
  game_id: string;
  commence_time: string;
  home_team: string;
  away_team: string;
  market_key: string;
  selection: string;
  outcome_point?: number | null;
  odds_american: number;
  odds_decimal: number;
}

// Market labels mapping
const MARKET_LABELS: Record<string, string> = {
  h2h: "Moneyline",
  spreads: "Spread",
  totals: "Totals",
  player_points: "Player Points",
  player_rebounds: "Player Rebounds",
  player_assists: "Player Assists",
};

// Sport icon mapping
const SPORT_ICONS: Record<string, React.ElementType> = {
  basketball: Dribbble,
  americanfootball: Activity,
  baseball: Trophy, // MLB uses Trophy icon
  soccer: Dribbble,
  icehockey: Trophy,
  mma: User,
};

// Sport color mapping
const SPORT_COLORS: Record<string, string> = {
  basketball: "from-orange-500/20 to-orange-600/20",
  americanfootball: "from-blue-500/20 to-blue-600/20",
  baseball: "from-green-500/20 to-green-600/20", // MLB color
  soccer: "from-emerald-500/20 to-emerald-600/20",
  icehockey: "from-cyan-500/20 to-cyan-600/20",
  mma: "from-red-500/20 to-red-600/20",
};

// Odds conversion functions
function americanToDecimal(odds: number): number {
  return odds > 0
    ? odds / 100 + 1
    : 100 / Math.abs(odds) + 1;
}

function decimalToAmerican(decimal: number): number {
  return decimal >= 2
    ? Math.round((decimal - 1) * 100)
    : Math.round(-100 / (decimal - 1));
}

export default function ParlayBuilderPage() {
  const router = useRouter();
  
  // State
  const [currentStep, setCurrentStep] = useState<Step>("sport");
  const [sports, setSports] = useState<Sport[]>([]);
  const [selectedSport, setSelectedSport] = useState<Sport | null>(null);
  const [games, setGames] = useState<Game[]>([]);
  const [selectedGame, setSelectedGame] = useState<Game | null>(null);
  const [availableMarkets, setAvailableMarkets] = useState<Market[]>([]);
  const [selectedMarket, setSelectedMarket] = useState<Market | null>(null);
  const [availablePicks, setAvailablePicks] = useState<Pick[]>([]);
  const [parlayLegs, setParlayLegs] = useState<ParlayLeg[]>([]);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [caption, setCaption] = useState("");
  const [price, setPrice] = useState(0);
  const [canSetPrice, setCanSetPrice] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadingGames, setLoadingGames] = useState(false);
  const [isPosting, setIsPosting] = useState(false);
  const [loadingPlayerProps, setLoadingPlayerProps] = useState(false);
  const [playerPropsMarkets, setPlayerPropsMarkets] = useState<any[]>([]);

  // Fetch creator eligibility on mount
  useEffect(() => {
    const fetchEligibility = async () => {
      try {
        const eligibility = await getCreatorEligibility();
        if (eligibility) {
          setCanSetPrice(eligibility.canSetPrice);
        }
      } catch (error) {
        console.error("Error fetching creator eligibility:", error);
      }
    };

    fetchEligibility();
  }, []);

  // Fetch sports on mount
  useEffect(() => {
    const fetchSports = async () => {
      setLoading(true);
      try {
        const res = await fetch("/api/odds/sports");
        const apiSports: ApiSport[] = await res.json();
        
        // Filter to only core leagues: NBA, NFL, MLB, NHL, NCAAB (optional)
        const coreSportKeys = [
          "basketball_nba",
          "americanfootball_nfl",
          "baseball_mlb",
          "icehockey_nhl",
          "basketball_ncaab", // Optional NCAAB
        ];
        
        const supportedSports: Sport[] = apiSports
          .filter((s) => coreSportKeys.includes(s.key))
          .map((s) => {
            // Map sport key to type for icon/color
            let sportType = "basketball";
            if (s.key.includes("americanfootball")) sportType = "americanfootball";
            else if (s.key.includes("baseball")) sportType = "baseball";
            else if (s.key.includes("icehockey")) sportType = "icehockey";
            else if (s.key.includes("basketball")) sportType = "basketball";
            
            return {
              key: s.key,
              name: s.title,
              icon: SPORT_ICONS[sportType] || Dribbble,
              color: SPORT_COLORS[sportType] || "from-orange-500/20 to-orange-600/20",
            };
          });
        
        setSports(supportedSports);
      } catch (error) {
        console.error("Error fetching sports:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchSports();
  }, []);

  // Fetch games when sport is selected
  useEffect(() => {
    if (!selectedSport) return;

    const fetchGames = async () => {
      setLoadingGames(true);
      try {
        const res = await fetch(`/api/odds/games?sportKey=${selectedSport.key}`);
        const data = await res.json();
        
        // Handle new response format with unavailable flag
        const apiGames: ApiGame[] = data.games || [];
        
        const formattedGames: Game[] = apiGames.map((g) => ({
          id: g.id,
          sport_key: g.sport_key,
          home_team: g.home_team,
          away_team: g.away_team,
          commence_time: g.commence_time,
          sport_title: g.sport_title,
          bookmakers: g.bookmakers,
        }));
        
        setGames(formattedGames);
      } catch (error) {
        console.error("Error fetching games:", error);
        setGames([]); // Set empty games on error
      } finally {
        setLoadingGames(false);
      }
    };

    fetchGames();
  }, [selectedSport]);

  // Fetch player props when game is selected
  useEffect(() => {
    if (!selectedGame) {
      setPlayerPropsMarkets([]);
      return;
    }

    const fetchPlayerProps = async () => {
      setLoadingPlayerProps(true);
      try {
        const res = await fetch(
          `/api/odds/player-props?game_id=${selectedGame.id}&sport_key=${selectedGame.sport_key}`
        );
        const data = await res.json();
        
        if (data.markets && Array.isArray(data.markets)) {
          setPlayerPropsMarkets(data.markets);
        } else {
          setPlayerPropsMarkets([]);
        }
      } catch (error) {
        console.error("Error fetching player props:", error);
        setPlayerPropsMarkets([]);
      } finally {
        setLoadingPlayerProps(false);
      }
    };

    fetchPlayerProps();
  }, [selectedGame]);

  // Extract markets when game is selected (merge game markets + player props)
  useEffect(() => {
    if (!selectedGame) {
      setAvailableMarkets([]);
      return;
    }

    const marketKeys = new Set<string>();

    // Get game markets from bookmakers (exclude championship/futures markets)
    if (selectedGame.bookmakers && selectedGame.bookmakers.length > 0) {
      const firstBookmaker = selectedGame.bookmakers[0];
      firstBookmaker.markets.forEach((market) => {
        // Filter out championship/futures markets
        const isChampionshipMarket = market.key.includes("championship") || 
                                     market.key.includes("winner") ||
                                     market.key.includes("futures") ||
                                     market.key.includes("outright");
        
        if (MARKET_LABELS[market.key] && !isChampionshipMarket) {
          marketKeys.add(market.key);
        }
      });
    }

    // Add player props markets (player props are never championship markets)
    playerPropsMarkets.forEach((propMarket) => {
      if (MARKET_LABELS[propMarket.key]) {
        marketKeys.add(propMarket.key);
      }
    });

    const markets: Market[] = Array.from(marketKeys).map((key) => ({
      key,
      label: MARKET_LABELS[key],
    }));

    setAvailableMarkets(markets);
  }, [selectedGame, playerPropsMarkets]);

  // Extract picks when market is selected (from game markets or player props)
  useEffect(() => {
    if (!selectedGame || !selectedMarket) {
      setAvailablePicks([]);
      return;
    }

    // Check if it's a player prop market
    const isPlayerProp = selectedMarket.key.startsWith("player_");
    
    if (isPlayerProp) {
      // Get picks from player props
      const propMarket = playerPropsMarkets.find((m) => m.key === selectedMarket.key);
      if (propMarket && propMarket.outcomes) {
        const picks: Pick[] = propMarket.outcomes.map((outcome: any) => ({
          name: outcome.name,
          price: outcome.price,
          point: outcome.point,
          market_key: selectedMarket.key,
        }));
        setAvailablePicks(picks);
        return;
      }
    } else {
      // Get picks from game bookmakers
      if (selectedGame.bookmakers && selectedGame.bookmakers.length > 0) {
        const firstBookmaker = selectedGame.bookmakers[0];
        const market = firstBookmaker.markets.find((m) => m.key === selectedMarket.key);

        if (market && market.outcomes) {
          const picks: Pick[] = market.outcomes.map((outcome) => ({
            name: outcome.name,
            price: outcome.price,
            point: outcome.point,
            market_key: selectedMarket.key,
          }));
          setAvailablePicks(picks);
          return;
        }
      }
    }

    setAvailablePicks([]);
  }, [selectedGame, selectedMarket, playerPropsMarkets]);

  // Derived - Total odds calculation
  const totalOdds = useMemo(() => {
    if (parlayLegs.length === 0) return 0;
    
    const totalDecimal = parlayLegs.reduce(
      (acc, leg) => acc * leg.odds_decimal,
      1
    );
    
    return decimalToAmerican(totalDecimal);
  }, [parlayLegs]);

  const totalOddsDisplay = totalOdds > 0 ? `+${totalOdds}` : totalOdds.toString();

  // Handlers
  const handleBack = () => {
    if (currentStep === "pick") setCurrentStep("market");
    else if (currentStep === "market") setCurrentStep("game");
    else if (currentStep === "game") setCurrentStep("sport");
    else router.back();
  };

  const selectSport = (sport: Sport) => {
    setSelectedSport(sport);
    setSelectedGame(null);
    setAvailableMarkets([]);
    setSelectedMarket(null);
    setAvailablePicks([]);
    setCurrentStep("game");
  };

  const selectGame = (game: Game) => {
    setSelectedGame(game);
    setSelectedMarket(null);
    setAvailablePicks([]);
    setCurrentStep("market");
  };

  const selectMarket = (market: Market) => {
    setSelectedMarket(market);
    setCurrentStep("pick");
  };

  const selectPick = (pick: Pick) => {
    if (!selectedGame || !selectedMarket) return;
    
    const oddsDecimal = americanToDecimal(pick.price);
    
    const newLeg: ParlayLeg = {
      sport_key: selectedGame.sport_key,
      game_id: selectedGame.id,
      commence_time: selectedGame.commence_time,
      home_team: selectedGame.home_team,
      away_team: selectedGame.away_team,
      market_key: pick.market_key,
      selection: pick.name,
      outcome_point: pick.point ?? null,
      odds_american: pick.price,
      odds_decimal: oddsDecimal,
    };
    
    setParlayLegs([...parlayLegs, newLeg]);
    setCurrentStep("sport");
    setSelectedSport(null);
    setSelectedGame(null);
    setSelectedMarket(null);
    setAvailablePicks([]);
  };

  const removeLeg = (index: number) => {
    const newLegs = [...parlayLegs];
    newLegs.splice(index, 1);
    setParlayLegs(newLegs);
  };

  const handlePostParlay = () => {
    if (parlayLegs.length === 0) return;
    setShowConfirmation(true);
  };

  const confirmPost = async () => {
    if (parlayLegs.length === 0) return;

    setIsPosting(true);
    try {
      const sportKeys = Array.from(new Set(parlayLegs.map(leg => leg.sport_key)));
      
      await postParlay({
        legs: parlayLegs,
        total_odds_american: totalOdds,
        total_odds_decimal: parlayLegs.reduce((acc, leg) => acc * leg.odds_decimal, 1),
        sport_keys: sportKeys,
        price_cents: price * 100,
        caption: caption || undefined,
      });

      setShowConfirmation(false);
      router.push("/app");
    } catch (error) {
      console.error("Error posting parlay:", error);
      alert("Failed to post parlay. Please try again.");
    } finally {
      setIsPosting(false);
    }
  };

  const formatCommenceTime = (timeString: string) => {
    const date = new Date(timeString);
    return date.toLocaleTimeString("en-US", { 
      hour: "numeric", 
      minute: "2-digit",
      hour12: true 
    });
  };

  const formatDateHeader = (dateString: string) => {
    const date = new Date(dateString);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const gameDate = new Date(date);
    gameDate.setHours(0, 0, 0, 0);

    if (gameDate.getTime() === today.getTime()) {
      return "Today";
    } else if (gameDate.getTime() === tomorrow.getTime()) {
      return "Tomorrow";
    } else {
      return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      });
    }
  };

  // Group games by date
  const gamesByDate = useMemo(() => {
    const grouped: Record<string, Game[]> = {};
    games.forEach((game) => {
      const dateKey = new Date(game.commence_time).toISOString().split("T")[0];
      if (!grouped[dateKey]) {
        grouped[dateKey] = [];
      }
      grouped[dateKey].push(game);
    });
    // Sort dates
    return Object.keys(grouped)
      .sort()
      .reduce((acc, key) => {
        acc[key] = grouped[key];
        return acc;
      }, {} as Record<string, Game[]>);
  }, [games]);

  const formatPickLabel = (pick: Pick, marketKey: string) => {
    if (marketKey === "h2h") {
      return `${pick.name} ML`;
    } else if (marketKey === "spreads" || marketKey === "totals") {
      const point = pick.point !== undefined ? pick.point : "";
      const pointStr = point > 0 ? `+${point}` : point.toString();
      return `${pick.name} ${pointStr}`;
    } else {
      // Player props
      return pick.name;
    }
  };

  return (
    <div className="min-h-screen hero-gradient text-white font-sans selection:bg-primary/30 pb-40">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-black/40 backdrop-blur-xl border-b border-white/5 px-4 py-6">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={handleBack}
              className="rounded-2xl bg-white/5 hover:bg-white/10"
            >
              <ChevronLeft className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="text-xl font-black uppercase tracking-tighter">Parlay Builder</h1>
              <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">Secure your next winning ticket</p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-12">
        <AnimatePresence mode="wait">
          {/* Step 1: Sport Selection */}
          {currentStep === "sport" && (
            <motion.div 
              key="sport-step"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-8"
            >
              <div className="flex flex-col gap-1">
                <h2 className="text-3xl font-black uppercase tracking-tighter">Select Sport</h2>
                <p className="text-sm text-zinc-400">Choose a league to find live markets</p>
              </div>
              {loading ? (
                <div className="flex items-center justify-center py-20">
                  <Loader2 className="w-8 h-8 animate-spin text-primary" />
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                  {sports.map((sport) => {
                    const Icon = sport.icon;
                    const sportLogoUrl = getSportLogoUrl(sport.name);
                    return (
                      <motion.div
                        key={sport.key}
                        whileHover={{ scale: 1.02, y: -4 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => selectSport(sport)}
                        className={cn(
                          "p-8 glass-card rounded-[2rem] cursor-pointer transition-all flex flex-col items-center gap-6 text-center group relative overflow-hidden",
                          "hover:border-primary/50 hover:shadow-[0_0_30px_rgba(255,102,0,0.1)]"
                        )}
                      >
                        <div className={cn("absolute inset-0 bg-gradient-to-br opacity-0 group-hover:opacity-100 transition-opacity", sport.color)} />
                        <div className="p-5 rounded-[1.5rem] bg-white/5 group-hover:bg-primary/20 group-hover:text-primary transition-all relative z-10 flex items-center justify-center">
                          {sportLogoUrl ? (
                            <img src={sportLogoUrl} alt={sport.name} className="h-8 w-8" />
                          ) : (
                            <Icon className="h-8 w-8" />
                          )}
                        </div>
                        <span className="font-black uppercase tracking-tighter text-sm relative z-10">{sport.name}</span>
                      </motion.div>
                    );
                  })}
                </div>
              )}
            </motion.div>
          )}

          {/* Step 2: Game Selection */}
          {currentStep === "game" && (
            <motion.div 
              key="game-step"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-8"
            >
              <div className="flex items-end justify-between border-b border-white/5 pb-6">
                <div className="flex flex-col gap-1">
                  <h2 className="text-3xl font-black uppercase tracking-tighter">Select Game</h2>
                  <p className="text-sm text-zinc-400">Upcoming matchups in the {selectedSport?.name}</p>
                </div>
                <Badge className="bg-white/5 border border-white/10 text-zinc-400 px-4 py-2 rounded-full uppercase font-black text-[10px] tracking-widest">
                  {selectedSport?.name}
                </Badge>
              </div>
              
              {loadingGames ? (
                <div className="flex items-center justify-center py-20">
                  <Loader2 className="w-8 h-8 animate-spin text-primary" />
                </div>
              ) : games.length === 0 ? (
                <div className="text-center py-20">
                  <p className="text-zinc-400">No upcoming games available</p>
                </div>
              ) : (
                <div className="space-y-8">
                  {Object.entries(gamesByDate).map(([dateKey, dateGames]) => {
                    const firstGame = dateGames[0];
                    const sportTitle = firstGame?.sport_title || "";
                    const sportLogoUrl = getSportLogoUrl(sportTitle);
                    return (
                      <div key={dateKey} className="space-y-4">
                        <div className="flex items-center gap-3 border-b border-white/5 pb-2">
                          {sportLogoUrl && (
                            <img 
                              src={sportLogoUrl} 
                              alt={sportTitle}
                              className="w-10 h-10"
                            />
                          )}
                          <h3 className="text-lg font-black uppercase tracking-tighter text-zinc-400">
                            {formatDateHeader(firstGame.commence_time)}
                          </h3>
                        </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {dateGames.map((game) => (
                          <motion.div
                            key={game.id}
                            whileHover={{ scale: 1.01 }}
                            whileTap={{ scale: 0.99 }}
                            onClick={() => selectGame(game)}
                            className="p-6 glass-card rounded-[2rem] cursor-pointer transition-all flex flex-col gap-6 relative group overflow-hidden"
                          >
                            <div className="flex justify-between items-center relative z-10">
                              <div className="flex flex-col gap-4">
                                <div className="flex items-center gap-4">
                                  <div className="w-10 h-10 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center font-black text-xs group-hover:border-primary/50 transition-colors">
                                    {game.away_team[0]}
                                  </div>
                                  <span className="font-black uppercase tracking-tighter text-lg">{game.away_team}</span>
                                </div>
                                <div className="flex items-center gap-4">
                                  <div className="w-10 h-10 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center font-black text-xs group-hover:border-primary/50 transition-colors">
                                    {game.home_team[0]}
                                  </div>
                                  <span className="font-black uppercase tracking-tighter text-lg">{game.home_team}</span>
                                </div>
                              </div>
                              
                              <div className="flex flex-col items-end gap-2 bg-black/40 p-4 rounded-2xl border border-white/5">
                                <span className="text-[10px] font-black text-primary uppercase tracking-widest">{game.sport_title}</span>
                                <span className="text-xs font-bold text-zinc-400">{formatCommenceTime(game.commence_time)}</span>
                              </div>
                            </div>
                          </motion.div>
                        ))}
                      </div>
                    </div>
                    );
                  })}
                </div>
              )}
            </motion.div>
          )}

          {/* Step 3: Market Selection */}
          {currentStep === "market" && (
            <motion.div 
              key="market-step"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-8"
            >
              <div className="flex flex-col gap-4">
                <h2 className="text-3xl font-black uppercase tracking-tighter">Market Selection</h2>
                <div className="flex items-center gap-3 overflow-x-auto no-scrollbar">
                  <Badge className="bg-primary/10 text-primary border-none px-4 py-2 rounded-xl text-[10px] font-black uppercase">
                    {selectedSport?.name}
                  </Badge>
                  <div className="w-1 h-1 rounded-full bg-white/20" />
                  <Badge className="bg-white/5 border border-white/10 text-zinc-400 px-4 py-2 rounded-xl text-[10px] font-black uppercase whitespace-nowrap">
                    {selectedGame?.away_team} @ {selectedGame?.home_team}
                  </Badge>
                </div>
              </div>
              
              {loadingPlayerProps ? (
                <div className="flex items-center justify-center py-20">
                  <Loader2 className="w-8 h-8 animate-spin text-primary" />
                  <span className="ml-4 text-zinc-400">Loading player props...</span>
                </div>
              ) : availableMarkets.length === 0 ? (
                <div className="text-center py-20">
                  <p className="text-zinc-400">No markets available for this game</p>
                  {playerPropsMarkets.length === 0 && (
                    <p className="text-[10px] text-zinc-500 mt-2">Player props unavailable</p>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {availableMarkets.map((market) => (
                    <motion.div
                      key={market.key}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => selectMarket(market)}
                      className="p-8 glass-card rounded-[2rem] cursor-pointer group flex items-center justify-between transition-all hover:border-primary/40"
                    >
                      <div className="flex items-center gap-5">
                        <div className="w-12 h-12 rounded-[1.2rem] bg-white/5 flex items-center justify-center group-hover:bg-primary/10 transition-colors">
                          <Target className="h-6 w-6 text-zinc-500 group-hover:text-primary transition-colors" />
                        </div>
                        <span className="text-xl font-black uppercase tracking-tighter">{market.label}</span>
                      </div>
                      <Plus className="h-6 w-6 text-zinc-600 group-hover:text-primary group-hover:rotate-90 transition-all duration-300" />
                    </motion.div>
                  ))}
                </div>
              )}
            </motion.div>
          )}

          {/* Step 4: Pick Selection */}
          {currentStep === "pick" && (
            <motion.div 
              key="pick-step"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-8"
            >
              <div className="flex flex-col gap-4">
                <h2 className="text-3xl font-black uppercase tracking-tighter">{selectedMarket?.label}</h2>
                <div className="flex items-center gap-3 overflow-x-auto no-scrollbar">
                  <Badge className="bg-primary/10 text-primary border-none px-4 py-2 rounded-xl text-[10px] font-black uppercase">
                    {selectedSport?.name}
                  </Badge>
                  <div className="w-1 h-1 rounded-full bg-white/20" />
                  <Badge className="bg-white/5 border border-white/10 text-zinc-400 px-4 py-2 rounded-xl text-[10px] font-black uppercase">
                    {selectedGame?.away_team} @ {selectedGame?.home_team}
                  </Badge>
                </div>
              </div>

              {availablePicks.length === 0 ? (
                <div className="text-center py-20">
                  <p className="text-zinc-400">No picks available for this market</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {availablePicks.map((pick, idx) => (
                    <motion.div
                      key={`${pick.name}-${idx}`}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => selectPick(pick)}
                      className="p-6 glass-card rounded-[2.5rem] cursor-pointer transition-all hover:border-primary/50 group"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-5">
                          <div>
                            <p className="font-black text-xl uppercase tracking-tighter group-hover:text-primary transition-colors">
                              {formatPickLabel(pick, pick.market_key)}
                            </p>
                          </div>
                        </div>
                        <div className="bg-primary px-6 py-3 rounded-[1.5rem] shadow-[0_0_20px_rgba(255,102,0,0.3)]">
                          <span className="font-black text-black text-xl leading-none">
                            {pick.price > 0 ? `+${pick.price}` : pick.price}
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Improved Parlay Slip (Sticky Bottom) */}
      <AnimatePresence>
        {parlayLegs.length > 0 && (
          <motion.div 
            initial={{ y: 150, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 150, opacity: 0 }}
            className="fixed bottom-0 left-0 right-0 z-40 p-6 sm:p-8"
          >
            <div className="max-w-5xl mx-auto">
              <div className="glass-card rounded-[3rem] shadow-2xl overflow-hidden border-t-2 border-primary/40 p-6 sm:p-8 relative">
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-1 bg-white/10 rounded-full mt-3" />
                
                <div className="flex flex-col lg:flex-row items-stretch lg:items-center gap-8">
                  {/* Legs Scroll Area */}
                  <div className="flex-1 flex items-center gap-4 overflow-x-auto no-scrollbar pb-2 lg:pb-0">
                    {parlayLegs.map((leg, i) => (
                      <motion.div 
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        key={`${leg.game_id}-${i}`}
                        className="flex-shrink-0 bg-black/40 border border-white/10 rounded-[2rem] p-5 flex items-center gap-6 group hover:border-primary/40 transition-all min-w-[240px]"
                      >
                        <div className="flex flex-col gap-1 flex-1">
                          <span className="text-[9px] uppercase font-black text-zinc-500 tracking-widest flex items-center gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                            {leg.away_team} vs {leg.home_team}
                          </span>
                          <span className="text-base font-black uppercase tracking-tighter truncate">
                            {leg.selection}
                          </span>
                          <span className="text-[10px] font-bold text-primary">
                            {leg.odds_american > 0 ? `+${leg.odds_american}` : leg.odds_american}
                          </span>
                        </div>
                        <button 
                          onClick={() => removeLeg(i)}
                          className="w-8 h-8 flex items-center justify-center bg-white/5 hover:bg-red-500/20 hover:text-red-500 rounded-full transition-all group-hover:scale-110"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </motion.div>
                    ))}
                    
                    <motion.button 
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => setCurrentStep("sport")}
                      className="flex-shrink-0 w-16 h-16 rounded-full bg-white/5 border border-dashed border-white/20 flex items-center justify-center hover:bg-primary/10 hover:border-primary/50 hover:text-primary transition-all group"
                    >
                      <Plus className="h-6 w-6 group-hover:rotate-90 transition-transform" />
                    </motion.button>
                  </div>

                  {/* Stats & Actions */}
                  <div className="flex items-center gap-8 pl-0 lg:pl-8 border-t lg:border-t-0 lg:border-l border-white/10 pt-6 lg:pt-0">
                    <div className="flex flex-col items-start lg:items-end">
                      <span className="text-[10px] uppercase font-black text-zinc-500 tracking-[0.2em] mb-1">Total Odds</span>
                      <span className="text-4xl font-black text-primary leading-none tracking-tighter drop-shadow-[0_0_15px_rgba(255,102,0,0.4)]">
                        {totalOddsDisplay}
                      </span>
                    </div>
                    
                    <Button 
                      onClick={handlePostParlay}
                      disabled={parlayLegs.length === 0}
                      className="flex-1 lg:flex-none bg-primary hover:bg-primary/90 text-black font-black uppercase text-xl py-8 px-12 rounded-[2rem] shadow-[0_0_40px_rgba(255,102,0,0.3)] hover:scale-[1.02] active:scale-[0.98] transition-all group disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <span className="flex items-center gap-3">
                        LOCK IN <Zap className="h-6 w-6 group-hover:animate-pulse" />
                      </span>
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Confirmation Modal */}
      <Dialog open={showConfirmation} onOpenChange={setShowConfirmation}>
        <DialogContent className="bg-zinc-950 border-white/10 text-white max-w-md rounded-[3rem] p-8 shadow-2xl">
            <DialogHeader className="mb-6">
              <DialogTitle className="text-3xl font-black uppercase tracking-tighter text-center">Final Review</DialogTitle>
              <DialogDescription className="text-zinc-500 text-center uppercase text-[10px] font-bold tracking-widest mt-2">
                Verify your ticket before deployment
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-6">
              <div className="space-y-2">
                <span className="text-[10px] font-black text-zinc-500 uppercase tracking-widest px-1">Add a Caption</span>
                <Textarea 
                  placeholder="What's the lock today? (Optional)" 
                  value={caption}
                  onChange={(e) => setCaption(e.target.value)}
                  className="bg-white/5 border-white/10 rounded-[1.5rem] min-h-[100px] resize-none focus:border-primary/50 transition-colors text-sm uppercase font-bold placeholder:text-zinc-700 no-scrollbar"
                />
              </div>

              <div className="space-y-2">
                <span className="text-[10px] font-black text-zinc-500 uppercase tracking-widest px-1">Unlock Price (USD)</span>
                <Input
                  type="number"
                  min={0}
                  step="0.01"
                  disabled={!canSetPrice}
                  value={price}
                  onChange={(e) => setPrice(Number(e.target.value))}
                  placeholder="0.00"
                  className="bg-white/5 border-white/10 rounded-[1.5rem] focus:border-primary/50 transition-colors text-sm uppercase font-bold disabled:opacity-50 disabled:cursor-not-allowed"
                />
                {!canSetPrice && (
                  <p className="text-[10px] text-zinc-500 uppercase tracking-widest px-1">
                    Paid picks unlock after 5 days + 5 graded free picks
                  </p>
                )}
              </div>

              <div className="glass-card rounded-[2rem] p-6 space-y-4 max-h-[300px] overflow-y-auto no-scrollbar">
              {parlayLegs.map((leg, i) => (
                <div key={i} className="flex justify-between items-center border-b border-white/5 last:border-0 pb-4 last:pb-0">
                  <div className="flex flex-col gap-1">
                    <span className="text-[9px] font-black text-zinc-600 uppercase tracking-widest">{leg.away_team} @ {leg.home_team}</span>
                    <span className="font-black text-sm uppercase tracking-tighter">{leg.selection}</span>
                  </div>
                  <Badge className="bg-primary/10 text-primary border-none font-black">
                    {leg.odds_american > 0 ? `+${leg.odds_american}` : leg.odds_american}
                  </Badge>
                </div>
              ))}
            </div>
            
            <div className="flex justify-between items-center px-4 bg-white/5 p-6 rounded-[2rem] border border-white/5">
              <span className="text-zinc-500 font-black uppercase text-xs tracking-[0.2em]">COMBINED ODDS</span>
              <span className="text-4xl font-black text-primary tracking-tighter">{totalOddsDisplay}</span>
            </div>

            <div className="bg-amber-500/5 border border-amber-500/20 rounded-[1.5rem] p-5 flex gap-4">
              <div className="w-10 h-10 rounded-full bg-amber-500/20 flex items-center justify-center flex-shrink-0">
                <Info className="h-5 w-5 text-amber-500" />
              </div>
              <p className="text-[11px] text-amber-500/80 font-bold uppercase tracking-wide leading-relaxed">
                <strong>Deployment Warning:</strong> This ticket will be permanent once finalized. All odds are locked.
              </p>
            </div>
          </div>

          <DialogFooter className="flex-col sm:flex-row gap-4 mt-8">
            <Button 
              variant="ghost" 
              onClick={() => setShowConfirmation(false)}
              className="w-full sm:flex-1 text-zinc-500 hover:text-white hover:bg-white/5 rounded-2xl font-black uppercase tracking-widest text-[10px]"
            >
              Back to Edits
            </Button>
            <Button 
              onClick={confirmPost}
              disabled={isPosting || parlayLegs.length === 0}
              className="w-full sm:flex-1 bg-primary hover:bg-primary/90 text-black font-black uppercase text-lg py-7 rounded-2xl shadow-lg shadow-primary/20 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isPosting ? "POSTING..." : "SHIP IT"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
