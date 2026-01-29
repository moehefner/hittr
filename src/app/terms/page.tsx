"use client";

import { AppHeader } from "@/components/app/AppHeader";
import { motion } from "framer-motion";

export default function TermsOfService() {
  return (
    <main className="min-h-screen hero-gradient text-white selection:bg-primary/20 pb-20">
      <AppHeader />
      
      <div className="container mx-auto px-4 max-w-2xl py-12">
        <motion.header 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-12"
        >
          <h1 className="text-4xl font-black tracking-tighter uppercase mb-4">
            Terms of Service<span className="text-primary">.</span>
          </h1>
          <p className="text-white/40 text-[10px] font-black uppercase tracking-[0.2em]">
            Last updated: January 11, 2026
          </p>
        </motion.header>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="space-y-12"
        >
          <section>
            <h2 className="text-sm font-black text-primary uppercase tracking-[0.3em] mb-4 flex items-center gap-3">
              <span className="w-8 h-[1px] bg-primary/30"></span>
              1. Introduction
            </h2>
            <div className="space-y-4 text-white/70 text-sm leading-relaxed font-medium">
              <p>
                Welcome to Hittr. These Terms of Service ("Terms") govern your access to and use of the Hittr platform, 
                including our website, mobile applications, and all related services (collectively, the "Service"). 
                Hittr is owned and operated by 1001355934 ONTARIO INC., operating as Hittr ("we," "us," or "our").
              </p>
              <p>
                By accessing or using our Service, you agree to be bound by these Terms. If you do not agree to these 
                Terms, please do not use our Service.
              </p>
            </div>
          </section>

          <section>
            <h2 className="text-sm font-black text-primary uppercase tracking-[0.3em] mb-4 flex items-center gap-3">
              <span className="w-8 h-[1px] bg-primary/30"></span>
              2. Acceptance of Terms
            </h2>
            <div className="space-y-4 text-white/70 text-sm leading-relaxed font-medium">
              <p>
                By creating an account, accessing, or using Hittr, you acknowledge that you have read, understood, and 
                agree to be bound by these Terms. You also agree to comply with all applicable laws and regulations. 
                We reserve the right to modify these Terms at any time. Continued use of the Service after any changes 
                constitutes your acceptance of the revised Terms.
              </p>
            </div>
          </section>

          <section>
            <h2 className="text-sm font-black text-primary uppercase tracking-[0.3em] mb-4 flex items-center gap-3">
              <span className="w-8 h-[1px] bg-primary/30"></span>
              3. Description of Service
            </h2>
            <div className="space-y-4 text-white/70 text-sm leading-relaxed font-medium">
              <p>
                Hittr is a social marketplace where sports enthusiasts can discover, share, and unlock sports parlays. 
                Our platform enables:
              </p>
              <ul className="list-none space-y-3">
                {[
                  "Creators to post and share their sports parlay picks",
                  "Users to browse and unlock parlay content (free or paid)",
                  "Creators to earn money from unlocks of their content"
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <span className="mt-2 w-1.5 h-1.5 bg-primary shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <p className="p-4 bg-white/5 border border-white/10 text-white font-black uppercase text-[10px] tracking-widest leading-relaxed">
                Important: Hittr does not facilitate, process, or participate in any sports betting or wagering activities. 
                We are a content platform only. Creator earnings are based solely on content unlocks, not on the outcomes 
                of any parlays or sporting events.
              </p>
            </div>
          </section>

          <section>
            <h2 className="text-sm font-black text-primary uppercase tracking-[0.3em] mb-4 flex items-center gap-3">
              <span className="w-8 h-[1px] bg-primary/30"></span>
              4. User Accounts
            </h2>
            <div className="space-y-4 text-white/70 text-sm leading-relaxed font-medium">
              <p>
                To access certain features of the Service, you must create an account. When creating an account, you agree to:
              </p>
              <ul className="list-none space-y-3">
                {[
                  "Provide accurate, current, and complete information",
                  "Maintain and promptly update your account information",
                  "Keep your password secure and confidential",
                  "Be responsible for all activities under your account",
                  "Notify us immediately of any unauthorized use"
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <span className="mt-2 w-1.5 h-1.5 bg-primary shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <p>
                You must be at least 18 years old to create an account and use our Service. We reserve the right to 
                suspend or terminate accounts that violate these Terms.
              </p>
            </div>
          </section>

          <section>
            <h2 className="text-sm font-black text-primary uppercase tracking-[0.3em] mb-4 flex items-center gap-3">
              <span className="w-8 h-[1px] bg-primary/30"></span>
              5. Creator Accounts
            </h2>
            <div className="space-y-4 text-white/70 text-sm leading-relaxed font-medium">
              <p>
                Creators are users who post parlay content on Hittr. As a Creator, you additionally agree to:
              </p>
              <ul className="list-none space-y-3">
                {[
                  "Post only original content that you have the right to share",
                  "Not make false claims about your track record or expertise",
                  "Comply with all applicable laws regarding content creation",
                  "Understand that your earnings come solely from content unlocks, not parlay outcomes",
                  "Accept our revenue-sharing terms as outlined in your Creator agreement"
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <span className="mt-2 w-1.5 h-1.5 bg-primary shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <section>
            <h2 className="text-sm font-black text-primary uppercase tracking-[0.3em] mb-4 flex items-center gap-3">
              <span className="w-8 h-[1px] bg-primary/30"></span>
              6. Payments & Wallet Balance
            </h2>
            <div className="space-y-4 text-white/70 text-sm leading-relaxed font-medium">
              <p>
                Hittr facilitates payments between Users and Creators for content unlocks. Key payment terms include:
              </p>
              <ul className="list-none space-y-3">
                {[
                  "Users may purchase wallet credits to unlock paid content",
                  "Creators earn a share of revenue from paid unlocks of their content",
                  "All payments are for content access only, not for betting services",
                  "Wallet balances are non-transferable and may have expiration terms",
                  "Refunds are handled according to our refund policy"
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <span className="mt-2 w-1.5 h-1.5 bg-primary shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <p className="p-4 bg-white/5 border border-white/10 text-white font-black uppercase text-[10px] tracking-widest leading-relaxed">
                Important: Hittr does not guarantee any financial returns, betting outcomes, or winnings. Payments to 
                Creators are compensation for content creation only and are not tied to the success or failure of any 
                parlay or sporting event.
              </p>
            </div>
          </section>

          <section>
            <h2 className="text-sm font-black text-primary uppercase tracking-[0.3em] mb-4 flex items-center gap-3">
              <span className="w-8 h-[1px] bg-primary/30"></span>
              7. No Financial Advice
            </h2>
            <div className="space-y-4 text-white/70 text-sm leading-relaxed font-medium">
              <p>
                The content available on Hittr, including all parlay picks and related information, is provided for 
                entertainment and informational purposes only. This content:
              </p>
              <ul className="list-none space-y-3">
                {[
                  "Does not constitute financial, investment, or betting advice",
                  "Should not be relied upon for making betting or financial decisions",
                  "Is not a guarantee of any particular outcome",
                  "Is the opinion of individual Creators, not of Hittr"
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <span className="mt-2 w-1.5 h-1.5 bg-primary shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <section>
            <h2 className="text-sm font-black text-primary uppercase tracking-[0.3em] mb-4 flex items-center gap-3">
              <span className="w-8 h-[1px] bg-primary/30"></span>
              8. Intellectual Property
            </h2>
            <div className="space-y-4 text-white/70 text-sm leading-relaxed font-medium">
              <p>
                The Hittr name, logo, and all related trademarks, service marks, and branding are the property of 
                1001355934 ONTARIO INC., operating as Hittr. You may not use our intellectual property without prior 
                written consent.
              </p>
            </div>
          </section>

          <section>
            <h2 className="text-sm font-black text-primary uppercase tracking-[0.3em] mb-4 flex items-center gap-3">
              <span className="w-8 h-[1px] bg-primary/30"></span>
              9. Prohibited Conduct
            </h2>
            <div className="space-y-4 text-white/70 text-sm leading-relaxed font-medium">
              <ul className="list-none space-y-3">
                {[
                  "Violate any applicable laws or regulations",
                  "Impersonate any person or entity",
                  "Post false, misleading, or fraudulent content",
                  "Harass, abuse, or harm other users",
                  "Attempt to gain unauthorized access to our systems",
                  "Use automated tools to scrape or collect data",
                  "Interfere with the proper functioning of the Service"
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <span className="mt-2 w-1.5 h-1.5 bg-primary shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <section>
            <h2 className="text-sm font-black text-primary uppercase tracking-[0.3em] mb-4 flex items-center gap-3">
              <span className="w-8 h-[1px] bg-primary/30"></span>
              10. Termination
            </h2>
            <div className="space-y-4 text-white/70 text-sm leading-relaxed font-medium">
              <p>
                We may suspend or terminate your account and access to the Service at any time, with or without cause 
                or notice. Upon termination, your right to use the Service ceases immediately.
              </p>
            </div>
          </section>

          <section>
            <h2 className="text-sm font-black text-primary uppercase tracking-[0.3em] mb-4 flex items-center gap-3">
              <span className="w-8 h-[1px] bg-primary/30"></span>
              11. Limitation of Liability
            </h2>
            <div className="space-y-4 text-white/70 text-sm leading-relaxed font-medium">
              <p>
                To the maximum extent permitted by law, 1001355934 ONTARIO INC., operating as Hittr shall not be liable 
                for any indirect, incidental, special, consequential, or punitive damages arising from your use of the Service.
              </p>
            </div>
          </section>

          <section>
            <h2 className="text-sm font-black text-primary uppercase tracking-[0.3em] mb-4 flex items-center gap-3">
              <span className="w-8 h-[1px] bg-primary/30"></span>
              12. Disclaimer of Warranties
            </h2>
            <div className="space-y-4 text-white/70 text-sm leading-relaxed font-medium">
              <p>
                The Service is provided "as is" and "as available" without warranties of any kind, either express or 
                implied. We specifically disclaim all warranties including accuracy and reliability of content.
              </p>
            </div>
          </section>

          <section>
            <h2 className="text-sm font-black text-primary uppercase tracking-[0.3em] mb-4 flex items-center gap-3">
              <span className="w-8 h-[1px] bg-primary/30"></span>
              13. Governing Law
            </h2>
            <div className="space-y-4 text-white/70 text-sm leading-relaxed font-medium">
              <p>
                These Terms shall be governed by and construed in accordance with the laws of the Province of Ontario, 
                Canada. Any disputes shall be subject to the exclusive jurisdiction of the courts located in Ontario, Canada.
              </p>
            </div>
          </section>

          <section>
            <h2 className="text-sm font-black text-primary uppercase tracking-[0.3em] mb-4 flex items-center gap-3">
              <span className="w-8 h-[1px] bg-primary/30"></span>
              14. Contact Information
            </h2>
            <div className="p-6 bg-white/5 border border-white/10 rounded-none space-y-4">
              <p className="text-[10px] font-black uppercase tracking-widest text-white">
                1001355934 ONTARIO INC., operating as Hittr
              </p>
              <p className="text-sm font-medium text-white/70">
                Email:{" "}
                <a 
                  href="mailto:hittr@email.com" 
                  className="text-primary hover:underline transition-all"
                >
                  hittr@email.com
                </a>
              </p>
            </div>
          </section>
        </motion.div>

        <footer className="mt-20 pt-8 border-t border-white/10">
          <p className="text-white/20 text-[8px] font-black uppercase tracking-[0.3em] text-center">
            © {new Date().getFullYear()} 1001355934 ONTARIO INC., operating as Hittr. All rights reserved.
          </p>
        </footer>
      </div>
    </main>
  );
}
