"use client";

import { Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AppHeader } from "@/components/app/AppHeader";
import { Button } from "@/components/ui/button";
import { Loader2, CheckCircle2, Clock } from "lucide-react";
import { motion } from "framer-motion";
import Link from "next/link";

function CreatorSuccessContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");

  return (
    <div className="min-h-screen hero-gradient text-white font-sans selection:bg-primary/20">
      <AppHeader />
      
      <main className="container mx-auto px-4 py-16 max-w-2xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card p-12 rounded-[3rem] border border-white/5 text-center"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring" }}
            className="w-20 h-20 mx-auto mb-8 rounded-full bg-primary/10 flex items-center justify-center"
          >
            <CheckCircle2 className="w-10 h-10 text-primary" />
          </motion.div>

          <h1 className="text-4xl font-black uppercase tracking-tighter mb-4">
            Subscription Processing
          </h1>

          <p className="text-zinc-400 mb-8 leading-relaxed">
            Your subscription is being processed. This may take a moment.
          </p>

          <div className="flex items-center justify-center gap-3 mb-8 text-zinc-500">
            <Clock className="w-4 h-4" />
            <span className="text-sm font-bold uppercase tracking-widest">
              Please wait while we confirm your payment
            </span>
          </div>

          {sessionId && (
            <div className="mb-8 p-4 bg-white/5 rounded-2xl border border-white/10">
              <p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest mb-2">
                Session ID
              </p>
              <p className="text-xs font-mono text-zinc-400 break-all">
                {sessionId}
              </p>
            </div>
          )}

          <div className="space-y-4">
            <Link href="/app">
              <Button className="w-full h-14 bg-primary hover:bg-primary/90 text-black font-black uppercase text-sm tracking-tighter rounded-2xl">
                Go to App
              </Button>
            </Link>
            
            <Button
              variant="ghost"
              onClick={() => router.push("/creator/subscribe")}
              className="w-full h-14 bg-white/5 hover:bg-white/10 text-white font-black uppercase text-sm tracking-tighter rounded-2xl border border-white/10"
            >
              Back to Subscribe
            </Button>
          </div>

          <div className="mt-8 pt-8 border-t border-white/5">
            <p className="text-[10px] text-zinc-600 uppercase tracking-widest font-black">
              ⚠️ Note: Your creator status will be activated once payment is confirmed
            </p>
          </div>
        </motion.div>
      </main>
    </div>
  );
}

export default function CreatorSuccessPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen hero-gradient text-white font-sans">
        <AppHeader />
        <div className="flex items-center justify-center min-h-[60vh]">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </div>
    }>
      <CreatorSuccessContent />
    </Suspense>
  );
}

