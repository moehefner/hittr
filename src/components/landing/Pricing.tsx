"use client";

import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import Link from "next/link";

const tiers = [
  {
    name: "Free",
    price: "$0",
    description: "Browse the community and follow your favorite creators.",
    features: [
      "Browse community picks",
      "Like & tail parlays",
      "Unlock paid picks",
      "Verified performance tracking",
    ],
    cta: "Start Free",
    variant: "outline" as const,
  },
    {
      name: "Creator",
      price: "$19",
      description: "Monetize your performance and build a loyal institutional following.",
      features: [
        "Post locked parlays",
        "Set your own unlock prices",
        "Keep 100% of your earnings",
        "Institutional performance badges",
        "Priority in signal feeds",
      ],
      cta: "Become a Creator",
      variant: "default" as const,
      popular: true,
    },
  ];

  export function Pricing() {
    return (
      <section id="pricing" className="py-40 bg-background border-t border-white/5 relative overflow-hidden">
        <div className="container mx-auto px-6">
          <div className="text-center mb-24">
            <h2 className="text-4xl md:text-6xl font-black tracking-tighter mb-6 uppercase text-white">Institutional Access</h2>
            <p className="text-muted-foreground max-w-xl mx-auto text-lg font-medium uppercase tracking-tight">
              Verified performance metrics. Transparent signal data. Simple pricing.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-px bg-white/10 max-w-5xl mx-auto border border-white/10">
            {tiers.map((tier, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                transition={{ duration: 0.5 }}
                viewport={{ once: true }}
                className={`p-16 bg-black flex flex-col group transition-all duration-500`}
              >
                <div className="mb-12">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-xs font-black uppercase tracking-[0.3em] text-muted-foreground/60">{tier.name} ACCESS</h3>
                    {tier.popular && (
                      <span className="text-[10px] font-black uppercase tracking-widest text-primary">PRO CHOICE</span>
                    )}
                  </div>
                  <div className="flex items-baseline gap-2 mb-8">
                    <span className="text-6xl font-black text-white tracking-tighter">{tier.price}</span>
                    <span className="text-xs font-black text-muted-foreground uppercase tracking-widest">/mo</span>
                  </div>
                  <p className="text-sm leading-loose text-muted-foreground uppercase tracking-wide font-medium">
                    {tier.description}
                  </p>
                </div>

                <ul className="space-y-6 mb-16 flex-grow">
                  {tier.features.map((feature, fIndex) => (
                    <li key={fIndex} className="flex items-center gap-4 text-[11px] font-black uppercase tracking-[0.1em] text-muted-foreground group-hover:text-white transition-colors">
                      <div className={`w-1.5 h-1.5 ${tier.popular ? 'bg-primary' : 'bg-white/20'}`} />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>

                <Link href="/app" className="w-full">
                  <Button 
                    variant={tier.variant} 
                    className={`w-full h-14 text-xs font-black uppercase tracking-[0.2em] rounded-none transition-all duration-300 ${tier.popular ? 'bg-primary text-black hover:bg-primary/90 glow-orange' : 'bg-white/5 text-white hover:bg-white/10 border border-white/10'}`}
                  >
                    {tier.cta}
                  </Button>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
  );
}
