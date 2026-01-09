import { NextResponse } from "next/server";
import { runSettlementJob } from "@/app/actions/runSettlementJob";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  // Optional cron security
  const secret = request.headers.get("x-cron-secret");

  if (process.env.CRON_SECRET && secret !== process.env.CRON_SECRET) {
    console.error("❌ Unauthorized cron request");
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    console.log("🚀 Settlement cron started");

    const result = await runSettlementJob();

    console.log("✅ Settlement cron finished", result);

    return NextResponse.json({
      success: true,
      ...result,
    });
  } catch (error) {
    console.error("🔥 Settlement cron failed:", error);

    return NextResponse.json(
      { error: "Settlement job failed" },
      { status: 500 }
    );
  }
}
