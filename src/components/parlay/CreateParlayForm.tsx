"use client";

import { useState } from "react";
import { createParlay } from "@/app/app/actions/createParlay";
import { useRouter } from "next/navigation";

export default function CreateParlayForm() {
  const router = useRouter();

  const [sport, setSport] = useState("");
  const [confidence, setConfidence] = useState("");
  const [isLocked, setIsLocked] = useState(false);
  const [price, setPrice] = useState<number | null>(null);
  const [notes, setNotes] = useState("");
  const [legs, setLegs] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      await createParlay({
        sport,
        legs,
        confidence,
        isLocked,
        price,
        notes,
      });

      router.push("/app");
    } catch (err: any) {
      setError(err.message ?? "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <input
        placeholder="Sport"
        value={sport}
        onChange={(e) => setSport(e.target.value)}
        required
      />

      <input
        placeholder="Confidence (e.g. High)"
        value={confidence}
        onChange={(e) => setConfidence(e.target.value)}
        required
      />

      <textarea
        placeholder="Notes (optional)"
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
      />

      <label>
        <input
          type="checkbox"
          checked={isLocked}
          onChange={(e) => setIsLocked(e.target.checked)}
        />
        Locked Parlay
      </label>

      {isLocked && (
        <input
          type="number"
          min={2}
          placeholder="Price (min $2)"
          value={price ?? ""}
          onChange={(e) => setPrice(Number(e.target.value))}
          required
        />
      )}

      {error && <p className="text-red-500">{error}</p>}

      <button type="submit" disabled={loading}>
        {loading ? "Posting..." : "Post Parlay"}
      </button>
    </form>
  );
}


