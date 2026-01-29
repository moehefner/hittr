export type Sport =
  | "NBA"
  | "NFL"
  | "MLB"
  | "NHL"
  | "SOCCER"
  | "UFC"
  | "BOXING"
  | "CFB"
  | "CBB";

export function normalizeSport(input?: string | null): Sport | null {
  if (!input) return null;

  const s = input.toUpperCase();

  if (s.includes("NBA")) return "NBA";
  if (s.includes("NFL")) return "NFL";
  if (s.includes("MLB")) return "MLB";
  if (s.includes("NHL")) return "NHL";
  if (s.includes("SOCCER")) return "SOCCER";
  if (s.includes("UFC") || s.includes("MMA")) return "UFC";
  if (s.includes("BOX")) return "BOXING";
  if (s.includes("CFB")) return "CFB";
  if (s.includes("CBB")) return "CBB";

  return null;
}

export function getSportLogoUrl(sport?: string | null): string | null {
  const normalized = normalizeSport(sport);
  if (!normalized) return null;

  const sportLower = normalized.toLowerCase();

  // ESPN league logo URLs
  const logos: Record<string, string> = {
    nba: "https://a.espncdn.com/i/teamlogos/leagues/500/nba.png",
    nfl: "https://a.espncdn.com/i/teamlogos/leagues/500/nfl.png",
    mlb: "https://a.espncdn.com/i/teamlogos/leagues/500/mlb.png",
    nhl: "https://a.espncdn.com/i/teamlogos/leagues/500/nhl.png",
    soccer: "https://a.espncdn.com/i/teamlogos/leagues/500/soccer.png",
    ufc: "https://a.espncdn.com/i/teamlogos/leagues/500/ufc.png",
    boxing: "https://a.espncdn.com/i/teamlogos/leagues/500/boxing.png",
    cfb: "https://a.espncdn.com/i/teamlogos/leagues/500/cfb.png",
    cbb: "https://a.espncdn.com/i/teamlogos/leagues/500/cbb.png",
  };

  return logos[sportLower] || null;
}
