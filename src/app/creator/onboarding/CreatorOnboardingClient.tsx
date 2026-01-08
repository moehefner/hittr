"use client";

import { motion } from "framer-motion";
import { Check, Clock, Lock, Info, ArrowRight, LayoutDashboard, Banknote, ChevronRight, Sparkles, ArrowDown } from "lucide-react";
import Link from "next/link";

type ChecklistItemStatus = "complete" | "pending" | "locked";

interface ChecklistItem {
  id: string;
  title: string;
  description: string;
  status: ChecklistItemStatus;
  stepNumber: number;
}

const checklistItems: ChecklistItem[] = [
  {
    id: "subscription",
    title: "Creator subscription active",
    description: "Your creator account is set up and ready to go",
    status: "complete",
    stepNumber: 1,
  },
  {
    id: "post-parlays",
    title: "Post 3 free parlays",
    description: "Share your first 3 picks with the community",
    status: "pending",
    stepNumber: 2,
  },
  {
    id: "graded-parlays",
    title: "Get all 3 parlays graded",
    description: "Wait for your picks to be graded (win or loss)",
    status: "pending",
    stepNumber: 3,
  },
  {
    id: "enable-payouts",
    title: "Enable payouts (Stripe onboarding)",
    description: "Connect your bank account to receive earnings",
    status: "locked",
    stepNumber: 4,
  },
];

function StatusIcon({ status, stepNumber, isActive }: { status: ChecklistItemStatus; stepNumber: number; isActive: boolean }) {
  if (status === "complete") {
    return (
      <motion.div 
        className="relative w-16 h-16 rounded-2xl bg-green-500/20 border-2 border-green-500/50 flex items-center justify-center"
        initial={{ scale: 0.8, rotate: -10 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: "spring", stiffness: 200 }}
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: "spring" }}
        >
          <Check className="w-8 h-8 text-green-500" strokeWidth={3} />
        </motion.div>
        <motion.div
          className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-green-500 flex items-center justify-center"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.3, type: "spring" }}
        >
          <span className="text-[10px] font-black text-black">{stepNumber}</span>
        </motion.div>
      </motion.div>
    );
  }
  if (status === "pending") {
    return (
      <motion.div 
        className={`relative w-16 h-16 rounded-2xl border-2 flex items-center justify-center ${
          isActive 
            ? "bg-primary/20 border-primary/50" 
            : "bg-white/5 border-white/20"
        }`}
        animate={isActive ? { 
          boxShadow: ["0 0 0 0 rgba(255,170,0,0)", "0 0 0 12px rgba(255,170,0,0.1)", "0 0 0 0 rgba(255,170,0,0)"],
        } : {}}
        transition={{ duration: 2, repeat: Infinity }}
      >
        {isActive ? (
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
          >
            <Clock className="w-8 h-8 text-primary" />
          </motion.div>
        ) : (
          <span className="text-2xl font-black text-white/30">{stepNumber}</span>
        )}
        <motion.div
          className={`absolute -top-1 -right-1 w-6 h-6 rounded-full flex items-center justify-center ${
            isActive ? "bg-primary" : "bg-white/20"
          }`}
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.3, type: "spring" }}
        >
          <span className={`text-[10px] font-black ${isActive ? "text-black" : "text-white/50"}`}>{stepNumber}</span>
        </motion.div>
      </motion.div>
    );
  }
  return (
    <div className="relative w-16 h-16 rounded-2xl bg-white/5 border-2 border-white/10 flex items-center justify-center opacity-50">
      <Lock className="w-6 h-6 text-white/20" />
      <div className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-white/10 flex items-center justify-center">
        <span className="text-[10px] font-black text-white/30">{stepNumber}</span>
      </div>
    </div>
  );
}

function AnimatedArrow({ isCompleted, index }: { isCompleted: boolean; index: number }) {
  return (
    <div className="flex flex-col items-center py-2">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: index * 0.15 + 0.2 }}
        className="relative"
      >
        <svg width="40" height="50" viewBox="0 0 40 50" fill="none" className="overflow-visible">
          <motion.path
            d="M20 0 L20 35"
            stroke={isCompleted ? "rgb(34, 197, 94)" : "rgba(255,255,255,0.15)"}
            strokeWidth="2"
            strokeDasharray="4 4"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ delay: index * 0.15, duration: 0.5 }}
          />
          <motion.path
            d="M10 30 L20 42 L30 30"
            stroke={isCompleted ? "rgb(34, 197, 94)" : "rgba(255,255,255,0.15)"}
            strokeWidth="2"
            fill="none"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: index * 0.15 + 0.3 }}
          />
          {isCompleted && (
            <motion.circle
              cx="20"
              cy="20"
              r="4"
              fill="rgb(34, 197, 94)"
              initial={{ scale: 0 }}
              animate={{ scale: [0, 1.2, 1], y: [0, 35, 0] }}
              transition={{ duration: 1.5, repeat: Infinity, delay: index * 0.2 }}
            />
          )}
        </svg>
      </motion.div>
    </div>
  );
}

function ChecklistCard({ item, index }: { item: ChecklistItem; index: number }) {
  const isFirstPending = item.status === "pending" && checklistItems[index - 1]?.status === "complete";
  const isLast = index === checklistItems.length - 1;
  
  return (
    <div className="flex flex-col items-center">
      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.9 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ delay: index * 0.15, type: "spring", stiffness: 100 }}
        className={`relative w-full max-w-md p-6 rounded-3xl border transition-all duration-300 ${
          item.status === "complete"
            ? "bg-gradient-to-br from-green-500/10 to-green-500/5 border-green-500/30 shadow-[0_0_40px_-10px_rgba(34,197,94,0.4)]"
            : isFirstPending
            ? "bg-gradient-to-br from-primary/10 to-primary/5 border-primary/30 shadow-[0_0_40px_-10px_rgba(255,170,0,0.4)]"
            : item.status === "pending"
            ? "bg-white/[0.02] border-white/10"
            : "bg-white/[0.01] border-white/5"
        }`}
      >
        {isFirstPending && (
          <>
            <motion.div
              className="absolute -inset-[1px] rounded-3xl border-2 border-primary/50"
              animate={{ opacity: [0.3, 0.8, 0.3] }}
              transition={{ duration: 2, repeat: Infinity }}
            />
            <motion.div
              className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 bg-primary rounded-full"
              initial={{ y: -10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.5 }}
            >
              <span className="text-[10px] font-black uppercase tracking-widest text-black flex items-center gap-1">
                <Sparkles className="w-3 h-3" />
                Your Next Step
              </span>
            </motion.div>
          </>
        )}

        <div className="flex items-start gap-5">
          <StatusIcon status={item.status} stepNumber={item.stepNumber} isActive={isFirstPending} />
          <div className="flex-1 pt-1">
            <h3 className={`font-black text-base uppercase tracking-wide ${
              item.status === "locked" ? "text-white/30" : "text-white"
            }`}>
              {item.title}
            </h3>
            <p className={`text-sm mt-1 ${
              item.status === "locked" ? "text-white/15" : "text-white/50"
            }`}>
              {item.description}
            </p>
            
            {item.status === "complete" && (
              <motion.div 
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.15 + 0.4 }}
                className="mt-3 inline-flex items-center gap-2 text-green-500 text-xs font-bold"
              >
                <Check className="w-4 h-4" />
                Completed
              </motion.div>
            )}
            
            {isFirstPending && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.6 }}
                className="mt-4"
              >
                <Link
                  href="/post"
                  className="inline-flex items-center gap-2 bg-primary hover:bg-primary/90 text-black font-black text-xs uppercase tracking-wider px-4 py-2 rounded-lg transition-all"
                >
                  Start Now
                  <ArrowRight className="w-3 h-3" />
                </Link>
              </motion.div>
            )}
          </div>
        </div>
      </motion.div>

      {!isLast && (
        <AnimatedArrow isCompleted={item.status === "complete"} index={index} />
      )}
    </div>
  );
}

function EarningsStep({ step, title, description, delay }: { step: number; title: string; description: string; delay: number }) {
  return (
    <motion.div 
      className="flex items-center gap-4 group"
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay }}
    >
      <motion.div 
        className="w-12 h-12 rounded-xl bg-primary/20 border-2 border-primary/40 flex items-center justify-center flex-shrink-0 group-hover:bg-primary/30 transition-colors"
        whileHover={{ scale: 1.05, rotate: 5 }}
      >
        <span className="text-lg font-black text-primary">{step}</span>
      </motion.div>
      <div>
        <h4 className="font-black text-sm uppercase tracking-wide text-white">{title}</h4>
        <p className="text-xs text-white/40">{description}</p>
      </div>
      {step < 3 && (
        <ArrowRight className="w-5 h-5 text-white/20 ml-auto" />
      )}
    </motion.div>
  );
}

export function CreatorOnboardingClient() {
  return (
    <main className="min-h-screen hero-gradient text-white selection:bg-primary/20">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div
          className="absolute top-20 left-1/4 w-96 h-96 bg-primary/5 rounded-full blur-[120px]"
          animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.5, 0.3] }}
          transition={{ duration: 8, repeat: Infinity }}
        />
        <motion.div
          className="absolute bottom-20 right-1/4 w-96 h-96 bg-green-500/5 rounded-full blur-[120px]"
          animate={{ scale: [1.2, 1, 1.2], opacity: [0.3, 0.5, 0.3] }}
          transition={{ duration: 10, repeat: Infinity }}
        />
      </div>

      <div className="container mx-auto px-4 py-16 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-4xl mx-auto"
        >
          <div className="text-center space-y-4 mb-12">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ type: "spring" }}
            >
              <Link href="/app" className="inline-flex items-center gap-1 text-3xl font-black tracking-tighter">
                HITTR<span className="text-primary">.</span>
              </Link>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="space-y-4"
            >
              <div className="inline-flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] text-primary/80 bg-primary/10 px-4 py-2 rounded-full border border-primary/20">
                <Sparkles className="w-3 h-3" />
                Creator Setup
              </div>
              <h1 className="text-4xl md:text-5xl font-black tracking-tight uppercase">
                Your Path to <span className="text-primary">Earning</span>
              </h1>
              <p className="text-white/50 text-sm max-w-md mx-auto">
                Complete these steps to start monetizing your picks on HITTR.
              </p>
            </motion.div>
          </div>

          <div className="grid lg:grid-cols-2 gap-8 items-start">
            <div className="space-y-0">
              {checklistItems.map((item, index) => (
                <ChecklistCard key={item.id} item={item} index={index} />
              ))}
            </div>

            <div className="space-y-6 lg:sticky lg:top-8">
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.5 }}
                className="relative bg-gradient-to-br from-primary/10 to-transparent border border-primary/20 rounded-3xl p-6 overflow-hidden"
              >
                <div className="absolute top-0 right-0 w-40 h-40 bg-primary/10 rounded-full blur-[80px]" />
                <div className="relative">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-xl bg-primary/20 border border-primary/30 flex items-center justify-center">
                      <Info className="w-5 h-5 text-primary" />
                    </div>
                    <h3 className="font-black text-sm uppercase tracking-wide text-white">Important Rules</h3>
                  </div>
                  <ul className="space-y-3">
                    {[
                      "Post at least 3 free parlays first",
                      "All 3 must be graded (win or loss)",
                      "Then unlock paid pricing features"
                    ].map((text, i) => (
                      <motion.li 
                        key={i}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.6 + i * 0.1 }}
                        className="flex items-start gap-3 text-sm text-white/70"
                      >
                        <div className="w-5 h-5 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                          <ChevronRight className="w-3 h-3 text-primary" />
                        </div>
                        {text}
                      </motion.li>
                    ))}
                  </ul>
                  <p className="text-[10px] text-white/30 mt-4 uppercase tracking-wider border-t border-white/10 pt-4">
                    This builds trust with your audience.
                  </p>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.7 }}
                className="bg-white/[0.02] border border-white/10 rounded-3xl p-6"
              >
                <h3 className="font-black text-[10px] uppercase tracking-[0.2em] text-white/40 mb-5">How Earnings Work</h3>
                <div className="space-y-4">
                  <EarningsStep
                    step={1}
                    title="Set your prices"
                    description="Choose unlock cost per parlay"
                    delay={0.8}
                  />
                  <EarningsStep
                    step={2}
                    title="Users pay to unlock"
                    description="Fans access your premium picks"
                    delay={0.9}
                  />
                  <EarningsStep
                    step={3}
                    title="You keep 80%"
                    description="Direct to your bank account"
                    delay={1.0}
                  />
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.9 }}
                className="bg-white/[0.02] border border-white/10 rounded-3xl p-6 relative overflow-hidden opacity-60"
              >
                <div className="absolute inset-0 bg-[repeating-linear-gradient(45deg,transparent,transparent_10px,rgba(255,255,255,0.02)_10px,rgba(255,255,255,0.02)_20px)]" />
                <div className="relative flex items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center">
                    <Banknote className="w-7 h-7 text-white/20" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-black text-sm uppercase tracking-wide text-white/40">Payouts</h3>
                    <p className="text-xs text-white/25 mt-0.5">Locked until requirements met</p>
                  </div>
                  <Lock className="w-5 h-5 text-white/20" />
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.0 }}
                className="flex flex-col gap-3"
              >
                <Link
                  href="/post"
                  className="group relative bg-primary hover:bg-primary/90 text-black font-black text-sm uppercase tracking-widest py-4 px-8 rounded-xl transition-all flex items-center justify-center gap-3 overflow-hidden"
                >
                  <span className="relative z-10">Post Your First Parlay</span>
                  <motion.div
                    className="relative z-10"
                    animate={{ x: [0, 5, 0] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                  >
                    <ArrowRight className="w-4 h-4" />
                  </motion.div>
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
                </Link>
                <Link
                  href="/app"
                  className="bg-white/5 hover:bg-white/10 text-white font-black text-sm uppercase tracking-widest py-4 px-8 rounded-xl transition-all border border-white/10 hover:border-white/20 flex items-center justify-center gap-3"
                >
                  <LayoutDashboard className="w-4 h-4" />
                  Go to Dashboard
                </Link>
              </motion.div>
            </div>
          </div>
        </motion.div>
      </div>
    </main>
  );
}
