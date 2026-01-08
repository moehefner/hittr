import { runSettlementJob } from "@/app/actions/runSettlementJob";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  // Verify cron secret if set
  const authHeader = request.headers.get("authorization");
  if (process.env.CRON_SECRET) {
    if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }
  }

  try {
    await runSettlementJob();
    return Response.json({ ok: true });
  } catch (error) {
    console.error("Cron job error:", error);
    return Response.json(
      { error: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 }
    );
  }
}
