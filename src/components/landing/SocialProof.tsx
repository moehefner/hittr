"use client";

import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Flame, TrendingUp, Users } from "lucide-react";
import Link from "next/link";

const trendingCreators = [
  {
    name: "Alex Bets",
    handle: "@alexbets",
    winRate: "72%",
    profit: "+24.5u",
    avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop",
    trending: true,
  },
  {
    name: "Sarah Parlay",
    handle: "@sarahpicks",
    winRate: "65%",
    profit: "+18.2u",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop",
    trending: true,
  },
  {
    name: "Pro Signal",
    handle: "@prosignal",
    winRate: "61%",
    profit: "+42.1u",
    avatar: "https://images.unsplash.com/photo-1599566150163-29194dcaad36?w=100&h=100&fit=crop",
    trending: false,
  },
];

export function SocialProof() {
  return (
    <section className="py-40 bg-background border-t border-white/5">
      <div className="container mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-24 items-center">
          <div>
            <div className="flex items-center gap-3 mb-10">
              <div className="w-1.5 h-1.5 bg-primary animate-pulse" />
              <span className="text-[10px] font-black uppercase tracking-[0.4em] text-muted-foreground/60">Registry Snapshot</span>
            </div>
            <h2 className="text-4xl md:text-7xl font-black tracking-tighter mb-10 uppercase leading-[0.85] text-white">
              TRUSTED BY <br /> THE <span className="text-primary">SIGNAL.</span>
            </h2>
            <p className="text-lg text-muted-foreground font-medium mb-16 leading-relaxed uppercase tracking-tight max-w-xl">
              Join 12,000+ institutional-grade sports fans who value data and performance over marketing hype.
            </p>
            
            <div className="grid grid-cols-2 gap-12 max-w-sm">
              <div className="space-y-2">
                <p className="text-5xl font-black text-white tracking-tighter">12k+</p>
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/40">Terminal Users</p>
              </div>
              <div className="space-y-2">
                <p className="text-5xl font-black text-white tracking-tighter">85k+</p>
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/40">Verified Signals</p>
              </div>
            </div>
          </div>

          <div className="space-y-px bg-white/10 border border-white/10">
            {trendingCreators.map((creator, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                transition={{ duration: 0.5 }}
                viewport={{ once: true }}
                className="p-10 bg-black flex items-center justify-between transition-all hover:bg-white/[0.02] group"
              >
                <div className="flex items-center gap-6">
                  <div className="w-16 h-16 bg-white/5 border border-white/10 flex items-center justify-center font-black text-xl text-white grayscale group-hover:grayscale-0 transition-all">
                    {creator.name[0]}
                  </div>
                  <div>
                    <h4 className="font-black text-xl uppercase tracking-tighter text-white">
                      {creator.name}
                    </h4>
                    <p className="text-[10px] font-black text-muted-foreground/40 uppercase tracking-[0.2em] mt-1">{creator.handle}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-3xl font-black text-white tracking-tighter leading-none">
                    {creator.profit}
                  </p>
                  <p className="text-[10px] font-black uppercase tracking-[0.2em] text-primary mt-2">{creator.winRate} Win Rate</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        <motion.div 
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ duration: 1 }}
          viewport={{ once: true }}
          className="mt-40 p-24 bg-white text-black text-center relative overflow-hidden"
        >
          <h2 className="text-4xl md:text-8xl font-black mb-12 uppercase tracking-tighter leading-[0.8]">STOP GUESSING. <br /> FOLLOW RESULTS.</h2>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-6">
            <Link href="/app">
              <Button size="lg" className="h-16 px-12 text-sm font-black uppercase tracking-[0.2em] bg-black text-white hover:bg-black/90 rounded-none transition-all">
                Launch App
              </Button>
            </Link>
            <Link href="/app">
              <Button size="lg" variant="outline" className="h-16 px-12 text-sm font-black uppercase tracking-[0.2em] border-black/20 hover:bg-black/5 rounded-none">
                Become a Creator
              </Button>
            </Link>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
