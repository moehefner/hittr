"use client";

import { AppHeader } from "@/components/app/AppHeader";
import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { Shield, Zap, Users, Target, Info, Ban, TrendingUp, Search } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const GridPattern = () => (
  <div className="absolute inset-0 z-0 opacity-[0.03] pointer-events-none overflow-hidden">
    <div 
      className="absolute inset-0" 
      style={{ 
        backgroundImage: `radial-gradient(circle at 2px 2px, white 1px, transparent 0)`,
        backgroundSize: '40px 40px' 
      }} 
    />
  </div>
);

const FloatingShape = ({ className, delay = 0 }: { className?: string; delay?: number }) => (
  <motion.div
    initial={{ opacity: 0 }}
    animate={{ 
      opacity: [0.1, 0.2, 0.1],
      scale: [1, 1.1, 1],
      rotate: [0, 45, 0]
    }}
    transition={{ 
      duration: 10, 
      repeat: Infinity, 
      delay,
      ease: "easeInOut" 
    }}
    className={`absolute rounded-full blur-[100px] pointer-events-none ${className}`}
  />
);

export default function AboutPage() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"]
  });

  const fadeIn = {
    initial: { opacity: 0, y: 20 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true },
    transition: { duration: 0.6 }
  };

  return (
    <main ref={containerRef} className="relative min-h-screen bg-black text-white selection:bg-primary/20 pb-32 overflow-hidden">
      <AppHeader />
      <GridPattern />
      
      {/* Background Ornaments */}
      <FloatingShape className="w-[500px] h-[500px] bg-primary/20 -top-40 -right-40" />
      <FloatingShape className="w-[400px] h-[400px] bg-blue-500/10 bottom-40 -left-40" delay={2} />

      <div className="container mx-auto px-6 max-w-5xl relative z-10 pt-20">
        {/* Hero Section */}
          <motion.header 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-32 text-center"
          >
              <h1 className="text-6xl md:text-8xl font-black tracking-tighter uppercase mb-6 leading-[0.9]">
              About HITTR<span className="text-primary">.</span>
            </h1>
          <p className="text-white/50 text-lg md:text-xl max-w-2xl mx-auto font-medium leading-relaxed">
            A social marketplace where creators share expertise, users unlock value, and transparency is the only standard.
          </p>
        </motion.header>

        <div className="space-y-40">
          {/* Section 1: What is Hittr? */}
          <motion.section {...fadeIn} className="relative">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
              <div>
                <div className="flex items-center gap-4 mb-6">
                  <div className="p-3 bg-primary/10 border border-primary/20 rounded-xl">
                    <Search className="w-6 h-6 text-primary" />
                  </div>
                  <h2 className="text-3xl font-black uppercase tracking-tight">What is Hittr?</h2>
                </div>
                <div className="space-y-6 text-white/70 text-lg leading-relaxed">
                  <p>
                    Hittr is a specialized social platform designed for sports enthusiasts and creators. 
                    We provide a space where creators can post their analyzed sports parlays and insights.
                  </p>
                  <p>
                    By decoupling creator earnings from betting outcomes, we focus on the value of the 
                    analysis and the quality of the content shared within our community.
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-1 gap-4">
                {[
                  { icon: Zap, text: "Creators share expert sports parlay content" },
                  { icon: Target, text: "Users choose which picks to unlock and view" },
                  { icon: Users, text: "Creator compensation is derived directly from content unlocks" }
                ].map((item, i) => (
                  <Card key={i} className="bg-white/[0.03] border-white/10 p-6 flex items-center gap-4 group hover:bg-white/[0.05] transition-colors">
                    <item.icon className="w-5 h-5 text-primary shrink-0" />
                    <span className="text-sm font-semibold text-white/80">{item.text}</span>
                  </Card>
                ))}
              </div>
            </div>
          </motion.section>

          {/* Section 2: What Hittr is NOT */}
          <motion.section {...fadeIn}>
            <div className="p-1 w-full bg-gradient-to-r from-red-500/20 via-primary/20 to-red-500/20 rounded-3xl">
              <div className="bg-black/90 backdrop-blur-xl p-8 md:p-12 rounded-[22px] border border-white/5">
                <div className="flex flex-col md:flex-row gap-12 items-center">
                  <div className="bg-red-500/10 p-8 rounded-full border border-red-500/20">
                    <Ban className="w-16 h-16 text-red-500" />
                  </div>
                  <div className="flex-1">
                    <h2 className="text-3xl font-black uppercase tracking-tight mb-4 text-red-500">What Hittr is NOT</h2>
                    <p className="text-white/70 text-lg leading-relaxed mb-6">
                      It is critical to understand our position in the ecosystem. We are a content marketplace, not a gambling platform.
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="flex items-center gap-3 text-sm font-bold text-white/50 uppercase tracking-widest">
                        <div className="w-2 h-2 bg-red-500 rounded-full" />
                        Not a Sportsbook
                      </div>
                      <div className="flex items-center gap-3 text-sm font-bold text-white/50 uppercase tracking-widest">
                        <div className="w-2 h-2 bg-red-500 rounded-full" />
                        No Betting or Wagering
                      </div>
                      <div className="flex items-center gap-3 text-sm font-bold text-white/50 uppercase tracking-widest">
                        <div className="w-2 h-2 bg-red-500 rounded-full" />
                        No Gambling Payouts
                      </div>
                      <div className="flex items-center gap-3 text-sm font-bold text-white/50 uppercase tracking-widest">
                        <div className="w-2 h-2 bg-red-500 rounded-full" />
                        No House Participation
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.section>

          {/* Section 3: How creators earn */}
          <motion.section {...fadeIn}>
            <div className="flex flex-col md:flex-row gap-16 items-start">
              <div className="md:w-1/3">
                <h2 className="text-5xl font-black uppercase tracking-tighter leading-none mb-6">
                  Transparent <br />
                  <span className="text-primary italic">Economics</span>
                </h2>
                <p className="text-white/50 font-medium">
                  Our economy is built on transparency and fair compensation for creators.
                </p>
              </div>
              <div className="flex-1 space-y-4">
                {[
                  { title: "Unlock Revenue", desc: "Earnings are generated solely from user-driven content unlocks.", icon: TrendingUp },
                  { title: "80/20 Revenue Split", desc: "Creators receive an industry-leading share of every unlock they generate.", icon: Shield },
                  { title: "Reputation Based", desc: "Success is built through performance visibility and community trust.", icon: Users }
                ].map((item, i) => (
                  <div key={i} className="group relative p-8 bg-white/[0.02] border border-white/5 rounded-2xl hover:bg-white/[0.04] transition-all overflow-hidden">
                    <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-20 transition-opacity">
                      <item.icon className="w-24 h-24" />
                    </div>
                    <h3 className="text-xl font-black uppercase mb-2 text-white group-hover:text-primary transition-colors">{item.title}</h3>
                    <p className="text-white/60 text-sm leading-relaxed max-w-md">{item.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </motion.section>

          {/* Section 4: How it works - Bento Grid */}
          <motion.section {...fadeIn} className="pb-20">
            <div className="text-center mb-16">
              <h2 className="text-4xl font-black uppercase tracking-tight mb-4">
                How HITTR<span className="text-primary">.</span> Works
              </h2>
              <p className="text-white/40 max-w-xl mx-auto">A transparent marketplace for elite sports analysis and performance tracking.</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-6 md:grid-rows-2 gap-4 h-full">
              {/* Marketplace */}
              <div className="md:col-span-3 md:row-span-2 p-8 bg-primary/5 border border-primary/20 rounded-3xl flex flex-col justify-between group hover:bg-primary/10 transition-all">
                <div className="p-4 bg-primary/20 w-fit rounded-2xl mb-8">
                  <Zap className="w-8 h-8 text-primary" />
                </div>
                <div>
                  <h3 className="text-3xl font-black uppercase mb-3">The Marketplace</h3>
                  <p className="text-white/60 leading-relaxed">
                    Browse a curated list of creators and their recent parlays. Use platform credits to unlock the full analysis and specific picks. This ensures creators are paid for their expertise while users get direct access to high-value insights.
                  </p>
                </div>
              </div>

              {/* Dynamic Grading */}
              <div className="md:col-span-3 p-8 bg-white/[0.03] border border-white/10 rounded-3xl flex flex-col justify-between hover:border-white/20 transition-all">
                <div className="flex justify-between items-start">
                  <div className="p-3 bg-white/5 rounded-xl">
                    <Target className="w-6 h-6 text-white/50" />
                  </div>
                  <Badge className="bg-white/5 text-white/40 border-none uppercase tracking-widest text-[8px]">Grading</Badge>
                </div>
                <div>
                  <h3 className="text-xl font-black uppercase mb-2">Automated Grading</h3>
                  <p className="text-white/50 text-sm leading-relaxed">
                    Every pick is automatically tracked and graded in real-time. No faked screenshots or manual entries—just pure, verified performance data.
                  </p>
                </div>
              </div>

              {/* Verified Winrate */}
              <div className="md:col-span-3 p-8 bg-white/[0.03] border border-white/10 rounded-3xl flex flex-col justify-between hover:border-white/20 transition-all">
                <div className="flex justify-between items-start">
                  <div className="p-3 bg-white/5 rounded-xl">
                    <TrendingUp className="w-6 h-6 text-white/50" />
                  </div>
                  <Badge className="bg-white/5 text-white/40 border-none uppercase tracking-widest text-[8px]">Performance</Badge>
                </div>
                <div>
                  <h3 className="text-xl font-black uppercase mb-2">Verified Winrate</h3>
                  <p className="text-white/50 text-sm leading-relaxed">
                    Creators are ranked by their true winrate and total 'Hits'. This transparency allows users to follow the most consistent performers on the platform.
                  </p>
                </div>
              </div>
            </div>
          </motion.section>
        </div>
      </div>

      <div className="container mx-auto px-6 max-w-5xl">
        <footer className="pt-20 border-t border-white/5 text-center">
          <p className="text-white/20 text-[10px] font-black uppercase tracking-[0.4em]">
            © {new Date().getFullYear()} Hittr. All rights reserved.
          </p>
        </footer>
      </div>
    </main>
  );
}
