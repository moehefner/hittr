import { oddsFetch } from "./client";
import { getCached, setCached } from "./cache";

/**
 * DEV ONLY: Generate mock games for testing without Odds API calls.
 * Returns 2-3 static games per sport with realistic structure.
 */
function getMockGames(sportKey: string): any[] {
  const mockGames: Record<string, any[]> = {
    basketball_nba: [
      {
        id: `mock_nba_${Date.now()}_1`,
        sport_key: "basketball_nba",
        sport_title: "NBA",
        commence_time: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
        home_team: "Los Angeles Lakers",
        away_team: "Boston Celtics",
        bookmakers: [
          {
            key: "draftkings",
            markets: [
              {
                key: "h2h",
                outcomes: [
                  { name: "Los Angeles Lakers", price: -110 },
                  { name: "Boston Celtics", price: -110 },
                ],
              },
            ],
          },
        ],
      },
      {
        id: `mock_nba_${Date.now()}_2`,
        sport_key: "basketball_nba",
        sport_title: "NBA",
        commence_time: new Date(Date.now() + 36 * 60 * 60 * 1000).toISOString(),
        home_team: "Golden State Warriors",
        away_team: "Miami Heat",
        bookmakers: [
          {
            key: "draftkings",
            markets: [
              {
                key: "h2h",
                outcomes: [
                  { name: "Golden State Warriors", price: -150 },
                  { name: "Miami Heat", price: +130 },
                ],
              },
            ],
          },
        ],
      },
    ],
    americanfootball_nfl: [
      {
        id: `mock_nfl_${Date.now()}_1`,
        sport_key: "americanfootball_nfl",
        sport_title: "NFL",
        commence_time: new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString(),
        home_team: "Kansas City Chiefs",
        away_team: "Buffalo Bills",
        bookmakers: [
          {
            key: "draftkings",
            markets: [
              {
                key: "h2h",
                outcomes: [
                  { name: "Kansas City Chiefs", price: -120 },
                  { name: "Buffalo Bills", price: +100 },
                ],
              },
            ],
          },
        ],
      },
      {
        id: `mock_nfl_${Date.now()}_2`,
        sport_key: "americanfootball_nfl",
        sport_title: "NFL",
        commence_time: new Date(Date.now() + 72 * 60 * 60 * 1000).toISOString(),
        home_team: "Dallas Cowboys",
        away_team: "Philadelphia Eagles",
        bookmakers: [
          {
            key: "draftkings",
            markets: [
              {
                key: "h2h",
                outcomes: [
                  { name: "Dallas Cowboys", price: +150 },
                  { name: "Philadelphia Eagles", price: -180 },
                ],
              },
            ],
          },
        ],
      },
    ],
  };

  // Return mock games for known sports, empty array for unknown sports
  return mockGames[sportKey] || [
    {
      id: `mock_${sportKey}_${Date.now()}`,
      sport_key: sportKey,
      sport_title: sportKey,
      commence_time: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
      home_team: "Team A",
      away_team: "Team B",
      bookmakers: [
        {
          key: "draftkings",
          markets: [
            {
              key: "h2h",
              outcomes: [
                { name: "Team A", price: -110 },
                { name: "Team B", price: -110 },
              ],
            },
          ],
        },
      ],
    },
  ];
}

export async function getGamesBySport(sportKey: string) {
  // DEV ONLY: Bypass Odds API calls when env flag is set
  const DEV_MOCK_ODDS = process.env.NEXT_PUBLIC_DEV_MOCK_ODDS === "true";
  
  if (DEV_MOCK_ODDS) {
    return getMockGames(sportKey);
  }

  const cacheKey = `odds:games:${sportKey}`;
  const cached = await getCached(cacheKey);
  if (cached) return cached;

  const games = await oddsFetch<any[]>({
    sport_key: sportKey,
    endpoint: "games",
  });

  await setCached(cacheKey, games, 90);
  return games;
}


