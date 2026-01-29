-- === ODDS API DATABASE STORAGE ===
-- Tables for storing game odds and player props fetched by scheduled cron job

-- Games table: stores basic game information
CREATE TABLE IF NOT EXISTS public.games (
  id text PRIMARY KEY, -- Odds API game ID
  sport_key text NOT NULL,
  sport_title text NOT NULL,
  home_team text NOT NULL,
  away_team text NOT NULL,
  commence_time timestamptz NOT NULL,
  completed boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_games_sport_key ON public.games(sport_key);
CREATE INDEX IF NOT EXISTS idx_games_commence_time ON public.games(commence_time);
CREATE INDEX IF NOT EXISTS idx_games_completed ON public.games(completed);

-- Game odds table: stores game-level markets (h2h, spreads, totals)
CREATE TABLE IF NOT EXISTS public.game_odds (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  game_id text NOT NULL REFERENCES public.games(id) ON DELETE CASCADE,
  bookmaker_key text NOT NULL,
  market_key text NOT NULL, -- h2h, spreads, totals
  outcomes jsonb NOT NULL, -- Array of outcomes with name, price, point
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(game_id, bookmaker_key, market_key)
);

CREATE INDEX IF NOT EXISTS idx_game_odds_game_id ON public.game_odds(game_id);
CREATE INDEX IF NOT EXISTS idx_game_odds_market_key ON public.game_odds(market_key);

-- Player props table: stores player prop markets
CREATE TABLE IF NOT EXISTS public.player_props (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  game_id text NOT NULL REFERENCES public.games(id) ON DELETE CASCADE,
  bookmaker_key text NOT NULL,
  market_key text NOT NULL, -- player_points, player_assists, etc.
  outcomes jsonb NOT NULL, -- Array of outcomes with name, price, point
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(game_id, bookmaker_key, market_key)
);

CREATE INDEX IF NOT EXISTS idx_player_props_game_id ON public.player_props(game_id);
CREATE INDEX IF NOT EXISTS idx_player_props_market_key ON public.player_props(market_key);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers to auto-update updated_at
CREATE TRIGGER update_games_updated_at BEFORE UPDATE ON public.games
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_game_odds_updated_at BEFORE UPDATE ON public.game_odds
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_player_props_updated_at BEFORE UPDATE ON public.player_props
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
