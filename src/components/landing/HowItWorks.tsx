"use client";

import { motion } from "framer-motion";
import { UserPlus, MessageSquare, LineChart, Unlock } from "lucide-react";

const steps = [
  {
    title: "Post Parlays",
    description: "Creators share their picks with verified confidence levels and reasoning.",
    icon: UserPlus,
  },
  {
    title: "Unlock Picks",
    description: "Fans unlock the picks they trust using platform credits or direct payments.",
    icon: Unlock,
  },
  {
    title: "Track Results",
    description: "Every win and loss is tracked publicly. Reputation is earned, not bought.",
    icon: LineChart,
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="py-40 bg-background border-t border-white/5">
      <div className="container mx-auto px-6">
        <div className="flex flex-col md:flex-row justify-between items-end mb-32 gap-8">
          <div className="max-w-2xl text-left">
            <h2 className="text-4xl md:text-7xl font-black tracking-tighter mb-8 uppercase text-white leading-none">THE PROTOCOL</h2>
            <p className="text-lg text-muted-foreground font-medium uppercase tracking-tight">
              A simple, performance-based loop designed for institutional transparency.
            </p>
          </div>
          <div className="text-[10px] font-black uppercase tracking-[0.4em] text-muted-foreground/20 hidden md:block pb-2">
            Verifiable Loop • SIGNAL_001
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-0 border border-white/10">
          {steps.map((step, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              transition={{ duration: 0.5 }}
              viewport={{ once: true }}
              className={`p-16 flex flex-col group transition-all duration-500 border-white/10 ${index !== 2 ? 'md:border-r border-b md:border-b-0' : ''} hover:bg-white/[0.02]`}
            >
              <div className="text-sm font-black text-primary mb-12 uppercase tracking-[0.3em]">
                PHASE 0{index + 1}
              </div>
              <h3 className="text-2xl font-black mb-6 uppercase tracking-tight text-white">{step.title}</h3>
              <p className="text-[13px] text-muted-foreground leading-loose uppercase tracking-wide font-medium">
                {step.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
