"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";

export function Navbar() {
  return (
    <motion.nav 
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-8 py-4 backdrop-blur-xl bg-background/80 border-b border-white/10"
    >
      <div className="flex items-center gap-12">
        <Link href="/" className="text-2xl font-black tracking-tighter text-white flex items-center gap-1">
          HITTR<span className="text-primary">.</span>
        </Link>
        
        <div className="hidden md:flex items-center gap-8 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/60">
          <Link href="#how-it-works" className="hover:text-primary transition-colors">Performance</Link>
          <Link href="#creators" className="hover:text-primary transition-colors">Marketplace</Link>
          <Link href="#pricing" className="hover:text-primary transition-colors">Institutional</Link>
        </div>
      </div>

      <div className="flex items-center gap-6">
        <Link href="/app">
          <Button variant="ghost" size="sm" className="hidden sm:inline-flex text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground hover:text-white hover:bg-white/5 rounded-none">Join as Creator</Button>
        </Link>
        <Link href="/app">
          <Button size="sm" className="bg-primary text-black hover:bg-primary/90 transition-all px-8 h-10 text-[10px] font-black uppercase tracking-[0.2em] rounded-none glow-orange">
            Launch App
          </Button>
        </Link>
      </div>
    </motion.nav>
  );
}
