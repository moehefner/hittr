import { getFeedParlays } from "@/app/app/actions/getFeedParlays";
import ParlayCard from "./ParlayCard";

export default async function ParlayFeed() {
  const parlays = await getFeedParlays();

  return (
    <div className="space-y-4">
      {parlays.map((parlay) => (
        <ParlayCard
          key={parlay.id}
          id={parlay.id}
          creatorUsername={parlay.creator_username || "unknown"}
          creatorLevel={parlay.creator_level}
          sport={parlay.sport || ""}
          confidence={parlay.risk_level || ""}
          isLocked={parlay.locked}
          price={parlay.price_cents ? parlay.price_cents / 100 : null}
          legs={parlay.legs}
        />
      ))}
    </div>
  );
}
