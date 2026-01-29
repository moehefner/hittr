import { AppHeader } from "./AppHeader";
import { getUserBalance } from "@/app/actions/getUserBalance";

export async function AppHeaderServer() {
  let balance: number | undefined = undefined;
  
  try {
    const balanceData = await getUserBalance();
    if (balanceData && balanceData.balanceCents !== undefined) {
      balance = balanceData.balanceCents / 100; // Convert cents to dollars
    }
  } catch (error) {
    console.error("Failed to fetch balance for header:", error);
  }

  return <AppHeader balance={balance} />;
}
