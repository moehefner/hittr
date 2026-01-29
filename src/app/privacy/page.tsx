"use client";

import { AppHeader } from "@/components/app/AppHeader";
import { motion } from "framer-motion";

export default function PrivacyPolicy() {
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
            Privacy Policy<span className="text-primary">.</span>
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
                At Hittr, we respect your privacy and are committed to protecting your personal data. This Privacy Policy 
                describes how 1001355934 ONTARIO INC., operating as Hittr ("we," "us," or "our") collects, uses, and 
                shares your information when you use our platform.
              </p>
              <p>
                By using Hittr, you agree to the collection and use of information in accordance with this policy. 
                We are governed by the laws of Ontario, Canada.
              </p>
            </div>
          </section>

          <section>
            <h2 className="text-sm font-black text-primary uppercase tracking-[0.3em] mb-4 flex items-center gap-3">
              <span className="w-8 h-[1px] bg-primary/30"></span>
              2. Information We Collect
            </h2>
            <div className="space-y-4 text-white/70 text-sm leading-relaxed font-medium">
              <p>We collect several different types of information for various purposes to provide and improve our Service to you:</p>
              <ul className="list-none space-y-3">
                <li className="flex items-start gap-3">
                  <span className="mt-2 w-1.5 h-1.5 bg-primary shrink-0" />
                  <div>
                    <strong className="text-white block">Account Information:</strong>
                    When you create an account via Supabase Auth, we collect your email address and profile information.
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <span className="mt-2 w-1.5 h-1.5 bg-primary shrink-0" />
                  <div>
                    <strong className="text-white block">Usage Data:</strong>
                    We may collect information on how the Service is accessed and used, including your IP address, browser type, and page interaction data.
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <span className="mt-2 w-1.5 h-1.5 bg-primary shrink-0" />
                  <div>
                    <strong className="text-white block">Payment Information:</strong>
                    Financial transactions are handled securely by Stripe. We do not store your full credit card details on our servers; Stripe provides us with limited information like the last four digits and transaction status.
                  </div>
                </li>
              </ul>
            </div>
          </section>

          <section>
            <h2 className="text-sm font-black text-primary uppercase tracking-[0.3em] mb-4 flex items-center gap-3">
              <span className="w-8 h-[1px] bg-primary/30"></span>
              3. How We Use Information
            </h2>
            <div className="space-y-4 text-white/70 text-sm leading-relaxed font-medium">
              <ul className="list-none space-y-3">
                {[
                  "To provide and maintain our Service",
                  "To notify you about changes to our Service",
                  "To process payments and facilitate Creator earnings",
                  "To provide customer support",
                  "To gather analysis or valuable information so that we can improve our Service",
                  "To monitor the usage of our Service",
                  "To detect, prevent and address technical issues"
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
              4. How We Share Information
            </h2>
            <div className="space-y-4 text-white/70 text-sm leading-relaxed font-medium">
              <p>
                We do NOT sell your user data. We only share information with third-party service providers 
                necessary to operate our platform:
              </p>
              <ul className="list-none space-y-3">
                {[
                  "Supabase: For authentication and database management",
                  "Stripe: For payment processing and financial transactions",
                  "The Odds API: To retrieve sports data (only anonymized usage data may be shared)"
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
              5. Data Retention
            </h2>
            <div className="space-y-4 text-white/70 text-sm leading-relaxed font-medium">
              <p>
                We will retain your personal information only for as long as is necessary for the purposes set out 
                in this Privacy Policy. We will retain and use your information to the extent necessary to comply 
                with our legal obligations and resolve disputes.
              </p>
            </div>
          </section>

          <section>
            <h2 className="text-sm font-black text-primary uppercase tracking-[0.3em] mb-4 flex items-center gap-3">
              <span className="w-8 h-[1px] bg-primary/30"></span>
              6. Security
            </h2>
            <div className="space-y-4 text-white/70 text-sm leading-relaxed font-medium">
              <p>
                The security of your data is important to us. While we strive to use commercially acceptable 
                means to protect your personal information, no method of transmission over the Internet is 
                100% secure. We utilize Supabase's secure infrastructure and Stripe's world-class payment 
                security to protect your data.
              </p>
            </div>
          </section>

          <section>
            <h2 className="text-sm font-black text-primary uppercase tracking-[0.3em] mb-4 flex items-center gap-3">
              <span className="w-8 h-[1px] bg-primary/30"></span>
              7. User Rights
            </h2>
            <div className="space-y-4 text-white/70 text-sm leading-relaxed font-medium">
              <p>Depending on your location, you may have the following rights regarding your personal data:</p>
              <ul className="list-none space-y-3">
                {[
                  "The right to access the personal data we hold about you",
                  "The right to request the correction of inaccurate data",
                  "The right to request the deletion of your data",
                  "The right to withdraw consent for data processing"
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
              8. Cookies & Analytics
            </h2>
            <div className="space-y-4 text-white/70 text-sm leading-relaxed font-medium">
              <p>
                We use cookies and similar tracking technologies to track activity on our Service and hold 
                certain information. Cookies are files with a small amount of data which may include an 
                anonymous unique identifier. You can instruct your browser to refuse all cookies or to 
                indicate when a cookie is being sent.
              </p>
            </div>
          </section>

          <section>
            <h2 className="text-sm font-black text-primary uppercase tracking-[0.3em] mb-4 flex items-center gap-3">
              <span className="w-8 h-[1px] bg-primary/30"></span>
              9. Children's Privacy
            </h2>
            <div className="space-y-4 text-white/70 text-sm leading-relaxed font-medium">
              <p>
                Our Service does not address anyone under the age of 18 ("Children"). We do not knowingly 
                collect personally identifiable information from anyone under the age of 18. If you are a 
                parent or guardian and you are aware that your Children have provided us with Personal 
                Data, please contact us.
              </p>
            </div>
          </section>

          <section>
            <h2 className="text-sm font-black text-primary uppercase tracking-[0.3em] mb-4 flex items-center gap-3">
              <span className="w-8 h-[1px] bg-primary/30"></span>
              10. Changes to Policy
            </h2>
            <div className="space-y-4 text-white/70 text-sm leading-relaxed font-medium">
              <p>
                We may update our Privacy Policy from time to time. We will notify you of any changes by 
                posting the new Privacy Policy on this page and updating the "Last updated" date at the 
                top of this policy.
              </p>
            </div>
          </section>

          <section>
            <h2 className="text-sm font-black text-primary uppercase tracking-[0.3em] mb-4 flex items-center gap-3">
              <span className="w-8 h-[1px] bg-primary/30"></span>
              11. Contact Information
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
              <p className="text-[10px] font-black uppercase tracking-widest text-white/40">
                Jurisdiction: Ontario, Canada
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
