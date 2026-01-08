import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function getPlatformTotals() {
  const supabase = await createSupabaseServerClient();

  // Total revenue (all time)
  const { data: totalData } = await supabase
    .from("platform_ledger")
    .select("amount_cents");

  const totalRevenue = (totalData?.reduce((sum, row) => sum + (row.amount_cents || 0), 0) ?? 0) / 100;

  // Last 7 days
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
  const { data: last7DaysData } = await supabase
    .from("platform_ledger")
    .select("amount_cents")
    .gte("created_at", sevenDaysAgo.toISOString());

  const last7DaysRevenue = (last7DaysData?.reduce((sum, row) => sum + (row.amount_cents || 0), 0) ?? 0) / 100;

  // Last 30 days
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  const { data: last30DaysData } = await supabase
    .from("platform_ledger")
    .select("amount_cents")
    .gte("created_at", thirtyDaysAgo.toISOString());

  const last30DaysRevenue = (last30DaysData?.reduce((sum, row) => sum + (row.amount_cents || 0), 0) ?? 0) / 100;

  return {
    totalRevenue,
    last7DaysRevenue,
    last30DaysRevenue,
  };
}

export async function getRevenueByDay(days: number) {
  const supabase = await createSupabaseServerClient();

  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);

  const { data } = await supabase
    .from("platform_ledger")
    .select("amount_cents, created_at")
    .gte("created_at", startDate.toISOString())
    .order("created_at", { ascending: true });

  if (!data) {
    return [];
  }

  // Group by date (YYYY-MM-DD)
  const groupedByDate: Record<string, number> = {};

  data.forEach((row) => {
    const date = new Date(row.created_at).toISOString().split("T")[0];
    if (!groupedByDate[date]) {
      groupedByDate[date] = 0;
    }
    groupedByDate[date] += row.amount_cents || 0;
  });

  // Convert to array of { date, revenue } objects, revenue in dollars
  return Object.entries(groupedByDate).map(([date, cents]) => ({
    date,
    revenue: cents / 100,
  }));
}

export async function getRevenueByCreator() {
  const supabase = await createSupabaseServerClient();

  const { data } = await supabase
    .from("platform_ledger")
    .select("amount_cents, creator_id");

  if (!data) {
    return [];
  }

  // Group by creator_id
  const groupedByCreator: Record<string, number> = {};

  data.forEach((row) => {
    if (!row.creator_id) return;
    if (!groupedByCreator[row.creator_id]) {
      groupedByCreator[row.creator_id] = 0;
    }
    groupedByCreator[row.creator_id] += row.amount_cents || 0;
  });

  // Convert to array of { creator_id, revenue } objects, revenue in dollars
  return Object.entries(groupedByCreator).map(([creator_id, cents]) => ({
    creator_id,
    revenue: cents / 100,
  }));
}
