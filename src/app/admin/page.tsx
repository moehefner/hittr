import { requireAdmin } from "@/lib/server/adminAuth";
import { getPlatformTotals } from "@/lib/server/platformStats";

export default async function AdminPage() {
  // Require admin access
  await requireAdmin();

  // Fetch platform totals
  const totals = await getPlatformTotals();

  return (
    <div style={{ padding: "2rem", fontFamily: "monospace" }}>
      <h1>Platform Revenue (Admin Only)</h1>
      <div style={{ marginTop: "2rem" }}>
        <p>Total Revenue: ${totals.totalRevenue.toFixed(2)}</p>
        <p>Last 7 Days: ${totals.last7DaysRevenue.toFixed(2)}</p>
        <p>Last 30 Days: ${totals.last30DaysRevenue.toFixed(2)}</p>
      </div>
    </div>
  );
}
