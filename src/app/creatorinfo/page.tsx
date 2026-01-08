"use client";

import { motion } from "framer-motion";
import { ArrowRight, ArrowLeft } from "lucide-react";
import Link from "next/link";

const benefits = [
  "Post unlimited parlays",
  "Unlock paid parlays after qualifying",
  "Earn from every unlock",
  "Creator profile and public history",
  "Payouts directly to your bank (after onboarding)",
];

const rules = [
  "New creators must post 3 FREE parlays",
  "All 3 free parlays must be graded (win or loss)",
  "Only then can you charge for parlays",
  "This ensures fairness and transparency",
];

const steps = [
  { number: 1, title: "Subscribe to Creator" },
  { number: 2, title: "Complete onboarding" },
  { number: 3, title: "Post free parlays" },
  { number: 4, title: "Unlock monetization" },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

export default function CreatorPage() {
  return (
    <main className="min-h-screen hero-gradient text-white selection:bg-primary/20">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div
          className="absolute top-20 left-1/4 w-96 h-96 bg-primary/5 rounded-full blur-[120px]"
          animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.5, 0.3] }}
          transition={{ duration: 8, repeat: Infinity }}
        />
        <motion.div
          className="absolute bottom-20 right-1/4 w-96 h-96 bg-primary/5 rounded-full blur-[120px]"
          animate={{ scale: [1.2, 1, 1.2], opacity: [0.3, 0.5, 0.3] }}
          transition={{ duration: 10, repeat: Infinity }}
        />
      </div>

      <div className="container mx-auto px-4 py-12 relative z-10">
        <motion.div
          initial="hidden"
          animate="visible"
          variants={containerVariants}
          className="max-w-[900px] mx-auto"
        >
          <motion.div
            variants={itemVariants}
            className="text-center mb-6"
          >
            <Link href="/" className="inline-flex items-center gap-1 text-3xl font-black tracking-tighter">
              HITTR<span className="text-primary">.</span>
            </Link>
          </motion.div>

          <motion.section variants={itemVariants} className="text-center mb-10">
            <h1 className="text-5xl md:text-6xl font-black tracking-tight uppercase mb-4">
              Become a <span className="text-primary">Creator</span>
            </h1>
            <p className="text-white/50 text-lg max-w-lg mx-auto">
              Post your picks, grow a following, and earn from your expertise.
            </p>
          </motion.section>

          <motion.section
            variants={itemVariants}
            className="mb-6"
          >
            <motion.div 
              className="bg-white/[0.02] border border-white/10 rounded-3xl p-6 md:p-8 text-center"
              whileHover={{ scale: 1.01, borderColor: "rgba(255,255,255,0.2)" }}
              transition={{ type: "spring", stiffness: 300 }}
            >
<h2 className="text-xl font-black uppercase tracking-wide mb-6 text-primary">
                  Creator Benefits
                </h2>
              <ul className="space-y-3">
                {benefits.map((benefit, i) => (
                  <motion.li
                    key={i}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 + i * 0.05 }}
                    className="text-white/80"
                  >
                    {benefit}
                  </motion.li>
                ))}
              </ul>
            </motion.div>
          </motion.section>

          <motion.section
            variants={itemVariants}
            className="mb-6"
          >
            <motion.div 
              className="bg-gradient-to-br from-primary/10 to-transparent border border-primary/20 rounded-3xl p-6 md:p-8 text-center relative overflow-hidden"
              whileHover={{ scale: 1.01, borderColor: "rgba(var(--primary-rgb),0.4)" }}
              transition={{ type: "spring", stiffness: 300 }}
            >
              <motion.div 
                className="absolute top-0 right-0 w-40 h-40 bg-primary/10 rounded-full blur-[80px]"
                animate={{ x: [0, 20, 0], y: [0, -20, 0] }}
                transition={{ duration: 6, repeat: Infinity }}
              />
              <div className="relative">
<h2 className="text-xl font-black uppercase tracking-wide mb-6 text-primary">
                    How Monetization Works
                  </h2>
                <ul className="space-y-3">
                  {rules.map((rule, i) => (
                    <motion.li
                      key={i}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.4 + i * 0.05 }}
                      className="text-white/70"
                    >
                      {rule}
                    </motion.li>
                  ))}
                </ul>
              </div>
            </motion.div>
          </motion.section>

          <motion.section
            variants={itemVariants}
            className="mb-6"
          >
            <motion.div 
              className="bg-white/[0.02] border border-white/10 rounded-3xl p-6 md:p-8 text-center"
              whileHover={{ scale: 1.01, borderColor: "rgba(255,255,255,0.2)" }}
              transition={{ type: "spring", stiffness: 300 }}
            >
<h2 className="text-xl font-black uppercase tracking-wide mb-6 text-primary">
                  Creator Subscription
                </h2>
              <ul className="space-y-3">
                {["Monthly subscription", "Cancel anytime", "No hidden fees"].map((item, i) => (
                  <motion.li
                    key={i}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 + i * 0.05 }}
                    className="text-white/80"
                  >
                    {item}
                  </motion.li>
                ))}
              </ul>
            </motion.div>
          </motion.section>

          <motion.section
            variants={itemVariants}
            className="mb-10"
          >
            <motion.div 
              className="bg-white/[0.02] border border-white/10 rounded-3xl p-6 md:p-8 text-center"
              whileHover={{ scale: 1.01, borderColor: "rgba(255,255,255,0.2)" }}
              transition={{ type: "spring", stiffness: 300 }}
            >
<h2 className="text-xl font-black uppercase tracking-wide mb-6 text-primary">
                  What Happens Next
                </h2>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {steps.map((step, i) => (
                  <motion.div
                    key={step.number}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.6 + i * 0.1, type: "spring" }}
                    whileHover={{ scale: 1.05, y: -5 }}
                    className="relative"
                  >
                    <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-4 h-full hover:border-primary/30 transition-colors">
                      <motion.div 
                        className="text-2xl font-black text-primary mb-2"
                        animate={{ scale: [1, 1.1, 1] }}
                        transition={{ duration: 2, repeat: Infinity, delay: i * 0.2 }}
                      >
                        {step.number}
                      </motion.div>
                      <p className="text-sm font-bold text-white">{step.title}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </motion.section>

          <motion.section
            variants={itemVariants}
            className="text-center space-y-4"
          >
            <motion.div
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <Link
                href="/creator/subscribe"
                className="group relative inline-flex items-center justify-center gap-3 bg-primary hover:bg-primary/90 text-black font-black text-sm uppercase tracking-widest py-5 px-12 rounded-2xl transition-all overflow-hidden"
              >
                <span className="relative z-10">Continue to Creator Subscription</span>
                <motion.div
                  className="relative z-10"
                  animate={{ x: [0, 5, 0] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                >
                  <ArrowRight className="w-5 h-5" />
                </motion.div>
                <motion.div 
                  className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
                  animate={{ x: ["-100%", "100%"] }}
                  transition={{ duration: 2, repeat: Infinity, repeatDelay: 1 }}
                />
              </Link>
            </motion.div>
            
            <motion.div
              whileHover={{ x: -5 }}
            >
              <Link
                href="/account"
                className="inline-flex items-center gap-2 text-white/50 hover:text-white text-sm font-bold uppercase tracking-wider transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to Account
              </Link>
            </motion.div>
          </motion.section>
        </motion.div>
      </div>
    </main>
  );
}
