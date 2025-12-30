"use client";

import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowRight, Trophy, ShieldCheck, TrendingUp } from "lucide-react";

export function Hero() {
  return (
    <section className="relative pt-40 pb-24 overflow-hidden bg-background hero-gradient">
        <div className="container mx-auto px-6 relative z-10">
          <div className="max-w-4xl mx-auto text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <h1 className="text-6xl md:text-[7.5rem] font-black tracking-tight mb-10 leading-[0.85] text-white uppercase">
                PARLAYS RANKED BY <span className="text-primary">PERFORMANCE.</span>
              </h1>
              <p className="text-lg md:text-xl text-muted-foreground mb-14 leading-relaxed max-w-2xl mx-auto font-medium tracking-tight">
                Institutional-grade sports pick marketplace. No hype, just verified performance and reputation-based ranking.
              </p>
              
              <div className="flex flex-col sm:flex-row items-center justify-center gap-6 mb-20">
                <Link href="/app">
                  <Button size="lg" className="h-14 px-12 text-sm font-black uppercase tracking-widest bg-primary text-black hover:bg-primary/90 rounded-none transition-all glow-orange">
                    Go to App
                  </Button>
                </Link>
                <Link href="/app">
                  <Button size="lg" variant="outline" className="h-14 px-12 text-sm font-black uppercase tracking-widest rounded-none border border-white/20 hover:bg-white/5 transition-all">
                    Become a Creator
                  </Button>
                </Link>
              </div>

            <div className="flex flex-wrap justify-center gap-x-12 gap-y-6 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/40">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-3 h-3" />
                <span>Verified Results</span>
              </div>
              <div className="flex items-center gap-2 text-primary/60">
                <Trophy className="w-3 h-3" />
                <span>Top 1% Creators</span>
              </div>
              <div className="flex items-center gap-2">
                <TrendingUp className="w-3 h-3" />
                <span>Real-time Odds</span>
              </div>
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.8 }}
            className="mt-24 relative"
          >
            <div className="sharp-border bg-black/40 backdrop-blur-sm p-1">
              <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-white/10">
                  <div className="p-10 space-y-4">
                    <div className="text-yellow-500 font-black text-4xl tracking-tighter">64.2%</div>
                    <h3 className="font-black text-xs uppercase tracking-widest text-white">Avg. Win Rate</h3>
                    <p className="text-xs text-muted-foreground uppercase leading-loose tracking-wider">Top 10 creators maintain sustained profitability across all major sports markets.</p>
                  </div>
                <div className="p-10 space-y-4 bg-white/5">
                  <div className="text-white font-black text-4xl tracking-tighter">12.4K+</div>
                  <h3 className="font-black text-xs uppercase tracking-widest text-white">Verified Tails</h3>
                  <p className="text-xs text-muted-foreground uppercase leading-loose tracking-wider">Community trust built through thousands of successfully tracked and verified picks.</p>
                </div>
                <div className="p-10 space-y-4">
                  <div className="text-primary font-black text-4xl tracking-tighter">$2M+</div>
                  <h3 className="font-black text-xs uppercase tracking-widest text-white">Market Volume</h3>
                  <p className="text-xs text-muted-foreground uppercase leading-loose tracking-wider">The premier destination for high-stakes signals and performance-driven insights.</p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
