"use client";

import Link from "next/link";

export function Footer() {
  return (
    <footer className="py-24 border-t border-white/5 bg-background">
      <div className="container mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-16 mb-24">
          <div className="col-span-1 md:col-span-1">
            <Link href="/" className="text-2xl font-black tracking-tighter mb-8 block text-white">
              HITTR<span className="text-primary">.</span>
            </Link>
            <p className="text-[11px] text-muted-foreground leading-loose uppercase tracking-wide font-medium">
              Institutional sports pick marketplace. Ranked by performance. Enforced by results.
            </p>
          </div>
          
          <div>
            <h4 className="font-black mb-8 text-[10px] uppercase tracking-[0.3em] text-white">TERMINAL</h4>
            <ul className="space-y-4 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/60">
              <li><Link href="#how-it-works" className="hover:text-primary transition-colors">Performance</Link></li>
              <li><Link href="#pricing" className="hover:text-primary transition-colors">Institutional</Link></li>
              <li><Link href="/app" className="hover:text-primary transition-colors">Launch App</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-black mb-8 text-[10px] uppercase tracking-[0.3em] text-white">NETWORK</h4>
            <ul className="space-y-4 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/60">
              <li><Link href="/about" className="hover:text-primary transition-colors">Reputation</Link></li>
              <li><Link href="/terms" className="hover:text-primary transition-colors">Guardrails</Link></li>
              <li><Link href="/privacy" className="hover:text-primary transition-colors">Privacy</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-black mb-8 text-[10px] uppercase tracking-[0.3em] text-white">LEGAL GUARDRAILS</h4>
            <p className="text-[10px] text-muted-foreground/60 leading-loose uppercase tracking-wide font-medium mb-6">
              Hittr is not a sportsbook. We are a performance-based marketplace for institutional-grade sports signals.
            </p>
            <div className="p-4 border border-white/10 bg-white/5">
              <p className="text-[9px] font-black uppercase tracking-[0.2em] text-white/40 leading-none">
                No Guarantees • All Sales Final
              </p>
            </div>
          </div>
        </div>
        
        <div className="pt-12 border-t border-white/5 flex flex-col md:flex-row items-center justify-between gap-8 text-[9px] font-black uppercase tracking-[0.2em] text-muted-foreground/30">
          <p>© 2025 HITTR PROTOCOL. VERIFIED_SIGNAL_v1.0</p>
          <div className="flex items-center gap-8">
            <Link href="/twitter" className="hover:text-primary transition-colors">Twitter / X</Link>
            <Link href="/discord" className="hover:text-primary transition-colors">Terminal Discord</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
