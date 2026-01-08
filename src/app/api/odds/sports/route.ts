import { NextResponse } from "next/server";
import { getSports } from "@/lib/odds/getSports";

export async function GET() {
  // Log before request
  console.info("Odds API request started", {
    endpoint: "sports",
  });

  try {
    const sports = await getSports();
    
    // Filter to only supported sports
    const supportedSports = sports.filter((s: any) =>
      ["basketball", "americanfootball", "soccer", "icehockey", "mma"].some((k) =>
        s.key.includes(k)
      )
    );

    return NextResponse.json(supportedSports);
  } catch (error: any) {
    // Log request failed
    if (error?.status !== undefined) {
      console.error("Odds API request failed", {
        endpoint: "sports",
        status: error.status,
        statusText: error.statusText,
        body: error.body || "",
      });
    } else {
      console.error("Odds API fetch exception", {
        endpoint: "sports",
        error: error?.message || "Unknown error",
      });
    }
    return NextResponse.json({ error: "Failed to fetch sports" }, { status: 500 });
  }
}


