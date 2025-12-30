"use client";

export default function WalletCard({ balance }: { balance: number }) {
  const handleDeposit = async () => {
    const amount = prompt("Enter deposit amount (minimum $10):");
    if (!amount) return;

    const res = await fetch("/api/stripe/deposit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ amount: Number(amount) }),
    });

    const data = await res.json();
    if (data.url) {
      window.location.href = data.url;
    }
  };

  return (
    <div className="rounded-xl border border-neutral-800 bg-neutral-950 p-4 space-y-3">
      <div className="text-sm text-neutral-400">Wallet Balance</div>
      <div className="text-2xl font-bold">${balance.toFixed(2)}</div>
      <button
        onClick={handleDeposit}
        className="w-full rounded-lg bg-orange-500 px-4 py-2 text-sm font-medium text-black"
      >
        Deposit Funds
      </button>
    </div>
  );
}


