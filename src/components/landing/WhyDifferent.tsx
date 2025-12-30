"use client";

import { motion } from "framer-motion";
import { ShieldCheck, BarChart3, Users, Zap } from "lucide-react";

const differences = [
  {
    title: "No fake 'experts'",
    description: "Results are confirmed by the community. You can't delete losses or fake win rates.",
    icon: ShieldCheck,
  },
  {
    title: "Creator leveling system",
    description: "Consistency earns rank. The best creators rise to the top of the feed automatically.",
    icon: Zap,
  },
  {
    title: "Win rates shown (30/60/90 days)",
    description: "See short-term heat and long-term consistency. Full historical data for every creator.",
    icon: BarChart3,
  },
  {
    title: "Social proof over manipulation",
    description: "Follow results, not odds manipulation. Real people, real tails, real performance.",
    icon: Users,
  },
];

export function WhyDifferent() {
  return (
    <section className="py-40 bg-background border-t border-white/5 relative overflow-hidden">
      <div className="container mx-auto px-6">
        <div className="max-w-4xl mb-32">
          <h2 className="text-4xl md:text-[5rem] font-black tracking-tighter mb-10 uppercase leading-[0.85] text-white">
            TRUST IS ENFORCED <br /> BY <span className="text-primary">RESULTS.</span>
          </h2>
          <p className="text-lg text-muted-foreground font-medium max-w-2xl leading-relaxed uppercase tracking-tight">
            Institutional signal marketplace. We solve the trust problem by making performance public, permanent, and impossible to fake.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-24 items-start">
          <div className="space-y-16">
            {differences.map((item, index) => (
              <motion.div 
                key={index}
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5 }}
                viewport={{ once: true }}
                className="flex gap-8 group"
              >
                <div className="shrink-0 w-16 h-16 bg-white/5 border border-white/10 flex items-center justify-center transition-all group-hover:border-primary/50">
                  <item.icon className="w-6 h-6 text-white group-hover:text-primary transition-colors" />
                </div>
                <div>
                  <h3 className="text-xl font-black mb-4 uppercase tracking-tight text-white">{item.title}</h3>
                  <p className="text-sm text-muted-foreground leading-loose uppercase tracking-wide font-medium">{item.description}</p>
                </div>
              </motion.div>
            ))}
          </div>

          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="relative"
          >
            <div className="sharp-border p-1 bg-black/40 backdrop-blur-sm relative z-10">
              <div className="bg-white text-black p-12">
                <div className="flex items-center justify-between mb-12">
                  <div className="flex items-center gap-6">
                    <div className="w-16 h-16 bg-black text-white flex items-center justify-center font-black text-2xl uppercase">
                      JS
                    </div>
                    <div>
                      <h4 className="font-black text-xl uppercase tracking-tighter">Jordan Sharp</h4>
                      <div className="flex items-center gap-2 mt-1">
                        <div className="w-2 h-2 bg-green-600 animate-pulse" />
                        <p className="text-[10px] font-black opacity-60 uppercase tracking-[0.2em]">Live Signal</p>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-5xl font-black tracking-tighter leading-none">68.4%</p>
                    <p className="text-[10px] font-black uppercase tracking-[0.2em] opacity-40 mt-1">Win Rate</p>
                  </div>
                </div>

                <div className="space-y-8 mb-12">
                  <div className="h-2 w-full bg-black/5 overflow-hidden">
                    <div className="h-full bg-black w-[68%]" />
                  </div>
                  <div className="grid grid-cols-2 gap-1 bg-black/5 p-1">
                    <div className="p-8 bg-white border border-black/5">
                      <p className="text-[10px] font-black uppercase tracking-[0.2em] opacity-40 mb-2">90 Days</p>
                      <p className="text-3xl font-black">+45.2u</p>
                    </div>
                    <div className="p-8 bg-white border border-black/5">
                      <p className="text-[10px] font-black uppercase tracking-[0.2em] opacity-40 mb-2">Total</p>
                      <p className="text-3xl font-black">242-112</p>
                    </div>
                  </div>
                </div>

                <div className="p-8 border-2 border-black/5 space-y-4">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-black" />
                    <span className="text-[10px] font-black uppercase tracking-[0.2em]">Institutional Guardrail</span>
                  </div>
                  <p className="text-xs font-bold leading-loose uppercase tracking-wide opacity-50">
                    Signal verification protocol active. All results are permanent and immutable within the reputation registry.
                  </p>
                </div>
              </div>
            </div>
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-primary/5 blur-[120px] -z-10" />
            </motion.div>
          </div>
        </div>
      </section>
    );
  }
