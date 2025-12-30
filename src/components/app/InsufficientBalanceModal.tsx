"use client";

import { useRouter } from "next/navigation";

interface Props {
  open: boolean;
  onClose: () => void;
  username: string;
}

export function InsufficientBalanceModal({ open, onClose, username }: Props) {
  const router = useRouter();

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
      <div className="w-full max-w-md rounded-2xl bg-zinc-900 p-6 shadow-xl">
        <h2 className="mb-2 text-xl font-semibold text-white">
          Insufficient Balance
        </h2>

        <p className="mb-6 text-sm text-zinc-400">
          You don't have enough funds to unlock this parlay.
        </p>

        <div className="flex gap-3">
          <button
            onClick={() => router.push(`/account/${username}?tab=wallet`)}
            className="flex-1 rounded-lg bg-white px-4 py-2 text-sm font-medium text-black"
          >
            Add Funds
          </button>

          <button
            onClick={onClose}
            className="flex-1 rounded-lg border border-zinc-700 px-4 py-2 text-sm text-white"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}

