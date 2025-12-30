"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AppHeader } from "@/components/app/AppHeader";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, Zap, Shield, TrendingUp, Loader2 } from "lucide-react";
import { createCreatorCheckout } from "@/app/actions/createCreatorCheckout";
import { getCreatorStatus } from "@/app/actions/getCreatorStatus";
import { motion } from "framer-motion";

function CreatorSubscribeContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isLoading, setIsLoading] = useState(false);
  const [isCreator, setIsCreator] = useState<boolean | null>(null);
  const [error, setError] = useState<string | null>(null);
  const canceled = searchParams.get("canceled") === "true";

  useEffect(() => {
    const checkStatus = async () => {
      try {
        const status = await getCreatorStatus();
        setIsCreator(status.isCreator);
        
        // If already creator, redirect to app
        if (status.isCreator) {
          router.push("/app");
        }
      } catch (err) {
        console.error("Error checking creator status:", err);
      }
    };

    checkStatus();
  }, [router]);

  const handleSubscribe = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const { url } = await createCreatorCheckout();
      if (url) {
        window.location.href = url;
      }
    } catch (err: any) {
      setError(err.message || "Failed to create checkout session");
      setIsLoading(false);
    }
  };

  if (isCreator === null) {
    return (
      <div className="min-h-screen hero-gradient text-white font-sans">
        <AppHeader />
        <div className="flex items-center justify-center min-h-[60vh]">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </div>
    );
  }

  if (isCreator) {
    return null; // Will redirect
  }

  return (
    <div className="min-h-screen hero-gradient text-white font-sans selection:bg-primary/20">
      <AppHeader />
      
      <main className="container mx-auto px-4 py-16 max-w-4xl">
        <div className="text-center mb-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-block mb-6"
          >
            <Badge className="bg-primary/10 text-primary border border-primary/20 px-6 py-2 rounded-xl font-black text-[10px] uppercase tracking-[0.3em]">
              CREATOR ACCESS
            </Badge>
          </motion.div>
          
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-5xl sm:text-6xl font-black uppercase tracking-tighter mb-6"
          >
            Become a Creator
          </motion.h1>
          
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-lg text-zinc-400 max-w-2xl mx-auto"
          >
            Unlock the ability to post parlays and build your following. Share your picks, grow your audience, and monetize your expertise.
          </motion.p>
        </div>

        {canceled && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mb-8 p-4 bg-amber-500/10 border border-amber-500/20 rounded-2xl text-center"
          >
            <p className="text-sm text-amber-500 font-bold uppercase tracking-widest">
              Checkout was canceled
            </p>
          </motion.div>
        )}

        {error && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mb-8 p-4 bg-red-500/10 border border-red-500/20 rounded-2xl text-center"
          >
            <p className="text-sm text-red-500 font-bold uppercase tracking-widest">
              {error}
            </p>
          </motion.div>
        )}

        <div className="grid md:grid-cols-2 gap-8 mb-12">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="glass-card p-8 rounded-[2.5rem] border border-white/5"
          >
            <div className="flex items-center gap-4 mb-6">
              <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center">
                <Zap className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-2xl font-black uppercase tracking-tighter">Post Parlays</h3>
            </div>
            <p className="text-zinc-400 text-sm leading-relaxed">
              Share your picks with the community. Build your reputation and grow your following with every winning parlay.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
            className="glass-card p-8 rounded-[2.5rem] border border-white/5"
          >
            <div className="flex items-center gap-4 mb-6">
              <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-primary" />
              </div>
              <h3 className="text-2xl font-black uppercase tracking-tighter">Monetize</h3>
            </div>
            <p className="text-zinc-400 text-sm leading-relaxed">
              Set prices on your premium picks after building your reputation. Earn from your expertise and insights.
            </p>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="glass-card p-10 rounded-[3rem] border border-white/5 max-w-2xl mx-auto"
        >
          <div className="text-center mb-8">
            <div className="inline-flex items-baseline gap-2 mb-4">
              <span className="text-6xl font-black text-white">$39</span>
              <span className="text-xl text-zinc-400 font-bold">/month</span>
            </div>
            <p className="text-sm text-zinc-500 uppercase tracking-widest font-black mb-6">
              Cancel Anytime
            </p>
          </div>

          <div className="space-y-4 mb-8">
            {[
              "Post unlimited free parlays",
              "Set prices on premium picks (after eligibility)",
              "Build your creator profile",
              "Track your performance",
              "Cancel anytime, no commitments",
            ].map((feature, i) => (
              <div key={i} className="flex items-center gap-4">
                <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <Check className="w-4 h-4 text-primary" />
                </div>
                <span className="text-sm text-zinc-300">{feature}</span>
              </div>
            ))}
          </div>

          <Button
            onClick={handleSubscribe}
            disabled={isLoading}
            className="w-full h-16 bg-primary hover:bg-primary/90 text-black font-black uppercase text-lg tracking-tighter rounded-2xl shadow-xl shadow-primary/20 transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                Processing...
              </>
            ) : (
              <>
                <Shield className="w-5 h-5 mr-2" />
                Become a Creator
              </>
            )}
          </Button>
        </motion.div>
      </main>
    </div>
  );
}

export default function CreatorSubscribePage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen hero-gradient text-white font-sans">
        <AppHeader />
        <div className="flex items-center justify-center min-h-[60vh]">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </div>
    }>
      <CreatorSubscribeContent />
    </Suspense>
  );
}

