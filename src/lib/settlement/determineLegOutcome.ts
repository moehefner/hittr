export type MarketKey = "h2h" | "spreads" | "totals";

interface TeamScore {
  name: string;
  score: number;
}

interface GameScore {
  home: TeamScore;
  away: TeamScore;
}

export function determineLegOutcome(params: {
  market_key: MarketKey;
  selection: string;
  outcome_point: number | null;
  score: GameScore;
}): "won" | "lost" | "void" {
  const { market_key, selection, outcome_point, score } = params;

  if (!score?.home || !score?.away) return "void";

  const homeScore = score.home.score;
  const awayScore = score.away.score;

  if (market_key === "h2h") {
    const winner =
      homeScore > awayScore ? score.home.name :
      awayScore > homeScore ? score.away.name :
      null;

    if (!winner) return "void";
    return winner === selection ? "won" : "lost";
  }

  if (market_key === "spreads") {
    if (outcome_point === null) return "void";

    const isHome = selection === score.home.name;
    const adjusted =
      isHome
        ? homeScore + outcome_point
        : awayScore + outcome_point;

    const opponentScore = isHome ? awayScore : homeScore;

    if (adjusted === opponentScore) return "void";
    return adjusted > opponentScore ? "won" : "lost";
  }

  if (market_key === "totals") {
    if (outcome_point === null) return "void";

    const total = homeScore + awayScore;

    if (total === outcome_point) return "void";
    if (selection === "Over") return total > outcome_point ? "won" : "lost";
    if (selection === "Under") return total < outcome_point ? "won" : "lost";
  }

  return "void";
}
