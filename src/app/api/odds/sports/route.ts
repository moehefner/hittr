import { NextResponse } from "next/server";
import { getSports } from "@/lib/odds/getSports";

export async function GET() {
  try {
    const sports = await getSports();
    
    // Filter to only supported sports
    const supportedSports = sports.filter((s: any) =>
      ["basketball", "americanfootball", "soccer", "icehockey", "mma"].some((k) =>
        s.key.includes(k)
      )
    );

    return NextResponse.json(supportedSports);
  } catch (error) {
    console.error("Error fetching sports:", error);
    return NextResponse.json({ error: "Failed to fetch sports" }, { status: 500 });
  }
}

