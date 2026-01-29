import { notFound } from "next/navigation";
import { getParlayById } from "@/app/actions/getParlayById";
import { PublicParlayPageClient } from "./PublicParlayPageClient";

export const dynamic = "force-dynamic";

export default async function PublicParlayPage({
  params,
}: {
  params: { parlayId: string };
}) {
  const parlay = await getParlayById(params.parlayId);

  if (!parlay) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center p-4">
        <div className="text-center">
          <h1 className="text-2xl font-black uppercase tracking-tighter mb-4">Parlay not found</h1>
          <p className="text-sm text-white/60 font-bold uppercase tracking-wide">
            This parlay may have been deleted or the link is invalid.
          </p>
        </div>
      </div>
    );
  }

  return <PublicParlayPageClient parlay={parlay} />;
}
