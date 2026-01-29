"use client";

import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

const tiers = [
  {
    name: "Free",
    price: "$0",
    description: "BROWSE THE COMMUNITY, FOLLOW YOUR FAVORITE CREATORS AND UNLOCK PICKS.",
    features: [
      "browse community picks",
      "LIKE & SHARE PICKS",
      "Unlock paid picks",
      "Follow all the top creators",
    ],
    cta: "Become a user",
    href: "/app",
    variant: "outline" as const,
  },
  {
    name: "Creator",
    price: "$19",
    description: "MONETIZE YOUR PICKS, Build trust publicly and get paid per unlock.",
    features: [
      "Post Free/Paid Picks",
      "Set your own unlock prices",
      "Keep 100% of your earnings",
      "PUBLIC WIN-RATE & PERFORMANCE TRACKING",
      "+ EVERYTHING IN USER",
    ],
    cta: "Become a Creator",
    href: "/creator/subscribe",
    variant: "default" as const,
    popular: true,
  },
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
    <main className="min-h-screen bg-background text-white selection:bg-primary/20">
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
          className="max-w-5xl mx-auto"
        >
          <motion.div
            variants={itemVariants}
            className="text-center mb-6"
          >
            <Link href="/" className="inline-flex items-center gap-1 text-3xl font-black tracking-tighter">
              HITTR<span className="text-primary">.</span>
            </Link>
          </motion.div>

          <motion.section variants={itemVariants} className="text-center mb-16">
            <h1 className="text-4xl md:text-6xl font-black tracking-tighter uppercase mb-6 text-white">
              Become a <span className="text-primary">Creator</span>
            </h1>
            <p className="text-white max-w-xl mx-auto text-lg font-medium uppercase tracking-tight">
              Post your picks, grow a following, and earn from your expertise.
            </p>
          </motion.section>

          <motion.section variants={itemVariants}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-px bg-white/10 border border-white/10">
              {tiers.map((tier, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0 }}
                  whileInView={{ opacity: 1 }}
                  transition={{ duration: 0.5 }}
                  viewport={{ once: true }}
                  className="p-16 bg-black flex flex-col group transition-all duration-500"
                >
                  <div className="mb-12">
                    <div className="flex flex-col items-center justify-center mb-6 text-center">
                      <h3 className="text-xl font-black uppercase tracking-[0.3em] text-white">
                        {tier.popular ? (
                          <>
                            <span className="text-primary">CREATOR</span> ACCESS
                          </>
                        ) : (
                          "USER ACCESS"
                        )}
                      </h3>
                      {tier.popular && (
                        <span className="text-[10px] font-black uppercase tracking-widest text-white mt-2">POPULAR CHOICE</span>
                      )}
                    </div>
                    <div className="flex items-baseline justify-center gap-2 mb-8">
                      <span className="text-6xl font-black text-white tracking-tighter">{tier.price}</span>
                      <span className="text-xs font-black text-muted-foreground uppercase tracking-widest">/mo</span>
                    </div>
                    <p className="text-sm leading-loose uppercase tracking-wide font-medium text-center text-white">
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

                  <Link href={tier.href} className="w-full">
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
          </motion.section>

          <motion.div
            variants={itemVariants}
            className="text-center mt-12"
            whileHover={{ x: -5 }}
          >
            <Link
              href="/app"
              className="inline-flex items-center gap-2 text-white/50 hover:text-white text-sm font-bold uppercase tracking-wider transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              BACK TO APP
            </Link>
          </motion.div>
        </motion.div>
      </div>
    </main>
  );
}
