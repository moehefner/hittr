export const dynamic = "force-dynamic";

import { getFeedParlays } from "@/app/actions/getFeedParlays";
import ParlayFeedClient from "./ParlayFeedClient";

export default async function ParlayFeed() {
  const parlays = await getFeedParlays();
  return <ParlayFeedClient parlays={parlays} />;
}
