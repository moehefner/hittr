"use client";

import { AppHeader } from "@/components/app/AppHeader";
import { motion } from "framer-motion";
import { Mail, MessageCircle, CreditCard, UserCircle, AlertCircle, HelpCircle, ChevronRight, Send } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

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

const faqItems = [
  {
    id: "item-1",
    question: "Trouble unlocking a parlay",
    answer: "If you're having issues unlocking a parlay, please ensure you have sufficient balance in your wallet. If the issue persists, try refreshing the page or checking your internet connection. For further assistance, contact support with the parlay ID.",
    icon: HelpCircle
  },
  {
    id: "item-2",
    question: "Payment or wallet issues",
    answer: "Wallet transactions are processed securely. If your balance doesn't update after a deposit, please wait a few minutes. For withdrawal issues or failed payments, contact us with your transaction details.",
    icon: CreditCard
  },
  {
    id: "item-3",
    question: "Creator earnings questions",
    answer: "Creators earn from content unlocks. Earnings are typically processed and available for withdrawal according to our standard schedule. You can track your earnings in your creator dashboard.",
    icon: UserCircle
  },
  {
    id: "item-4",
    question: "Account or login issues",
    answer: "If you're unable to log in or access your account, try resetting your password. Ensure you're using the correct email address associated with your Hittr account.",
    icon: AlertCircle
  },
  {
    id: "item-5",
    question: "Reporting content or bugs",
    answer: "We take community safety and platform stability seriously. If you encounter a bug or need to report inappropriate content, please use our reporting tool or email us directly at hittr@email.com.",
    icon: MessageCircle
  }
];

export default function SupportPage() {
  const fadeIn = {
    initial: { opacity: 0, y: 20 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true },
    transition: { duration: 0.6 }
  };

  return (
    <main className="relative min-h-screen bg-black text-white selection:bg-primary/20 pb-32 overflow-hidden">
      <AppHeader />
      <GridPattern />
      
      {/* Background Ornaments */}
      <FloatingShape className="w-[500px] h-[500px] bg-primary/20 -top-40 -right-40" />
      <FloatingShape className="w-[400px] h-[400px] bg-blue-500/10 bottom-40 -left-40" delay={2} />

      <div className="container mx-auto px-6 max-w-4xl relative z-10 pt-20">
        {/* Hero Section */}
        <motion.header 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-24 text-center"
        >
          <h1 className="text-6xl md:text-8xl font-black tracking-tighter uppercase mb-6 leading-[0.9] flex flex-wrap items-center justify-center gap-x-6">
            HITTR<span className="text-primary ml-[-0.1em]">.</span> <span className="font-bold text-white/90">SUPPORT</span>
          </h1>
          <p className="text-white/50 text-lg md:text-xl max-w-2xl mx-auto font-medium leading-relaxed">
            We're here to help.
          </p>
        </motion.header>

        <div className="space-y-32">
          {/* Contact Section */}
          <motion.section {...fadeIn}>
            <div className="p-1 w-full bg-gradient-to-r from-primary/20 via-primary/40 to-primary/20 rounded-[2.5rem]">
              <div className="bg-black/90 backdrop-blur-xl p-8 md:p-12 rounded-[2.2rem] border border-white/5">
                <div className="max-w-2xl mx-auto text-center">
                  <Mail className="w-12 h-12 text-primary mb-6 mx-auto" />
                  <h2 className="text-3xl font-black uppercase tracking-tight mb-2">Contact Us</h2>
                  <p className="text-white/50 font-bold uppercase tracking-widest text-xs mb-8">
                    We typically respond within 24–48 hours.
                  </p>
                  
                  <form className="space-y-4 text-left" onSubmit={(e) => e.preventDefault()}>
                    <div className="space-y-2">
                      <Textarea 
                        placeholder="HOW CAN WE HELP?" 
                        className="min-h-[150px] bg-white/5 border-white/10 rounded-xl focus:border-primary/50 transition-all text-sm font-bold tracking-wide placeholder:text-white/20 uppercase p-6"
                      />
                    </div>
                    <Button className="w-full h-14 bg-primary text-black font-black uppercase tracking-[0.2em] rounded-xl hover:bg-primary/90 flex items-center justify-center gap-3 group">
                      Send Message
                      <Send className="w-4 h-4 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                    </Button>
                    <div className="text-center pt-4">
                      <span className="text-white/30 text-[10px] font-black uppercase tracking-widest">Or email us directly at </span>
                      <a href="mailto:hittr@email.com" className="text-primary text-[10px] font-black uppercase tracking-widest hover:underline">hittr@email.com</a>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          </motion.section>

          {/* FAQ Section */}
          <motion.section {...fadeIn}>
            <div className="text-center mb-16">
              <h2 className="text-4xl font-black uppercase tracking-tight mb-4">
                Frequently Asked <span className="text-primary">Questions</span>
              </h2>
              <p className="text-white/40 max-w-xl mx-auto">Quick answers to common questions about the Hittr platform.</p>
            </div>

            <div className="max-w-3xl mx-auto">
              <Accordion type="single" collapsible className="space-y-4">
                {faqItems.map((item) => (
                  <AccordionItem 
                    key={item.id} 
                    value={item.id}
                    className="border border-white/5 bg-white/[0.02] rounded-2xl px-6 hover:bg-white/[0.04] transition-all overflow-hidden"
                  >
                    <AccordionTrigger className="hover:no-underline py-6 group">
                      <div className="flex items-center gap-4 text-left">
                        <item.icon className="w-6 h-6 text-primary shrink-0" />
                        <span className="text-xl font-black uppercase tracking-tight text-white leading-tight">{item.question}</span>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent className="text-white/60 text-base leading-relaxed pb-6 pt-2">
                      {item.answer}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </div>
          </motion.section>
        </div>

        {/* Footer Note */}
        <footer className="mt-40 pt-20 border-t border-white/5 text-center">
          <p className="text-white/20 text-[10px] font-black uppercase tracking-[0.4em] mb-4">
            Hittr is a content marketplace. We do not facilitate betting.
          </p>
          <p className="text-white/10 text-[9px] font-black uppercase tracking-[0.3em]">
            © {new Date().getFullYear()} Hittr. All rights reserved.
          </p>
        </footer>
      </div>
    </main>
  );
}
