export const dynamic = "force-dynamic";

import { getFeedParlays } from "@/app/actions/getFeedParlays";
import ParlayFeedClient from "./ParlayFeedClient";

export default async function ParlayFeed() {
  // #region agent log
  fetch('http://127.0.0.1:7243/ingest/d4fd8e22-7239-4426-a673-cea445ae60db',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'ParlayFeed.tsx:6',message:'ParlayFeed entry',data:{},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'B'})}).catch(()=>{});
  // #endregion
  const parlays = await getFeedParlays();

  console.error("🔥 ParlayFeed rendered", { count: parlays.length });

  // #region agent log
  fetch('http://127.0.0.1:7243/ingest/d4fd8e22-7239-4426-a673-cea445ae60db',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'ParlayFeed.tsx:11',message:'ParlayFeed data received',data:{count:parlays.length,firstParlay:parlays[0]?{id:parlays[0].id,hasLegs:!!parlays[0].legs,legsCount:parlays[0].legs?.length||0}:null},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'B'})}).catch(()=>{});
  // #endregion

  // #region agent log
  try {
    const serialized = JSON.stringify(parlays);
    fetch('http://127.0.0.1:7243/ingest/d4fd8e22-7239-4426-a673-cea445ae60db',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'ParlayFeed.tsx:14',message:'ParlayFeed data serialization check',data:{canSerialize:true,serializedLength:serialized.length,parlaysCount:parlays.length},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'B'})}).catch(()=>{});
  } catch (e: any) {
    fetch('http://127.0.0.1:7243/ingest/d4fd8e22-7239-4426-a673-cea445ae60db',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'ParlayFeed.tsx:14',message:'ParlayFeed data serialization FAILED',data:{error:e.message},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'B'})}).catch(()=>{});
  }
  // #endregion
  // #region agent log
  fetch('http://127.0.0.1:7243/ingest/d4fd8e22-7239-4426-a673-cea445ae60db',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'ParlayFeed.tsx:21',message:'ParlayFeed return JSX',data:{willRender:true,parlaysType:typeof parlays,parlaysIsArray:Array.isArray(parlays)},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'B'})}).catch(()=>{});
  // #endregion
  return <ParlayFeedClient parlays={parlays} />;
}
