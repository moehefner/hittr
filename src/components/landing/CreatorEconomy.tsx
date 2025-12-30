"use client";

import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { DollarSign, Lock, Users, BarChart3 } from "lucide-react";
import Link from "next/link";

const features = [
  {
    title: "Creators earn by locking picks",
    description: "Set your own price for premium parlays and keep the majority of the revenue.",
    icon: Lock,
  },
  {
    title: "Fans unlock what they trust",
    description: "Low-friction micro-payments allow fans to follow your best signal instantly.",
    icon: DollarSign,
  },
  {
    title: "Transparent pricing",
    description: "No hidden fees. You know exactly what you're paying for and what you're earning.",
    icon: BarChart3,
  },
  {
    title: "Performance-driven visibility",
    description: "The better you perform, the higher you rank in the marketplace feed.",
    icon: Users,
  },
];

export function CreatorEconomy() {
  return (
    <section id="creators" className="py-40 bg-background border-t border-white/5">
      <div className="container mx-auto px-6">
        <div className="flex flex-col lg:flex-row gap-24 items-center">
          <div className="flex-1 max-w-2xl">
            <h2 className="text-4xl md:text-7xl font-black tracking-tighter mb-10 uppercase leading-[0.85] text-white">
              BUILT FOR <br /> <span className="text-primary">PERFORMANCE.</span>
            </h2>
            <p className="text-lg text-muted-foreground font-medium mb-12 leading-relaxed uppercase tracking-tight">
              Hittr gives you the infrastructure to monetize your edge. No complex Discord setups, no manual payment tracking. Just verified signal distribution.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-12 mb-16">
              {features.map((feature, index) => (
                <div key={index} className="space-y-4">
                  <div className="w-12 h-12 bg-white/5 border border-white/10 flex items-center justify-center">
                    <feature.icon className="w-5 h-5 text-white" />
                  </div>
                  <h3 className="font-black uppercase tracking-tight text-white">{feature.title}</h3>
                  <p className="text-sm text-muted-foreground leading-loose uppercase tracking-wide font-medium">{feature.description}</p>
                </div>
              ))}
            </div>
            <Link href="/app">
              <Button size="lg" className="h-16 px-12 text-sm font-black uppercase tracking-[0.2em] bg-primary text-black hover:bg-primary/90 rounded-none transition-all glow-orange">
                Become a Creator
              </Button>
            </Link>
          </div>
          
          <div className="flex-1 relative w-full aspect-square max-w-lg">
            <div className="absolute inset-0 border border-white/10 bg-white/5 -rotate-3" />
            <div className="absolute inset-0 bg-black border border-white/10 flex items-center justify-center p-12 rotate-3 sharp-border">
              <div className="text-center">
                <div className="w-24 h-24 border border-white/10 bg-white/5 flex items-center justify-center mx-auto mb-8">
                  <DollarSign className="w-10 h-10 text-primary" />
                </div>
                <p className="text-6xl font-black mb-4 tracking-tighter text-white">$19/mo</p>
                <p className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground">Creator License</p>
                <div className="mt-12 pt-12 border-t border-white/10 w-full">
                  <p className="text-[10px] font-black uppercase tracking-[0.2em] text-primary">Keep 100% of earnings</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
