"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Mail, ArrowRight, CheckCircle2, AlertCircle, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { supabaseBrowserClient } from "@/lib/supabase/client";

export default function ForgotPasswordPage() {
  const router = useRouter();
  const supabase = supabaseBrowserClient;
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const redirectUrl = `${process.env.NEXT_PUBLIC_APP_URL || window.location.origin}/auth/reset-password`;
      
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: redirectUrl,
      });

      if (resetError) {
        setError(resetError.message);
      } else {
        setSuccess(true);
      }
    } catch (err: any) {
      setError(err.message || "Failed to send reset email");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white font-sans selection:bg-primary selection:text-black flex items-center justify-center p-4 md:p-8 overflow-hidden relative">
      {/* Background Decorative Elements */}
      <div className="absolute top-1/4 -left-20 w-96 h-96 bg-primary/10 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-1/4 -right-20 w-96 h-96 bg-primary/5 blur-[120px] rounded-full pointer-events-none" />

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="w-full max-w-md glass-card relative z-10 overflow-hidden shadow-2xl p-8 md:p-12"
      >
        <Link 
          href="/auth" 
          className="inline-flex items-center gap-2 text-[9px] font-black uppercase tracking-widest text-primary hover:text-primary/80 transition-colors mb-8"
        >
          <ArrowLeft className="w-3 h-3" />
          Back to Sign In
        </Link>

        {success ? (
          <div className="space-y-6 text-center">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 200, damping: 15 }}
            >
              <CheckCircle2 className="w-16 h-16 text-green-500 mx-auto" />
            </motion.div>
            <div className="space-y-4">
              <h1 className="text-3xl font-black uppercase tracking-tighter">Check Your Email</h1>
              <p className="text-sm text-white/60 font-bold uppercase tracking-wide leading-relaxed">
                We've sent a password reset link to <span className="text-white">{email}</span>
              </p>
              <p className="text-xs text-white/40 font-bold uppercase tracking-widest leading-relaxed">
                Click the link in your email to reset your password.
              </p>
            </div>
            <Button
              onClick={() => router.push("/auth")}
              variant="outline"
              className="mt-6 border-white/10 hover:bg-white/5 text-white font-black uppercase text-xs tracking-widest rounded-none"
            >
              Back to Sign In
            </Button>
          </div>
        ) : (
          <>
            <div className="mb-8">
              <h1 className="text-3xl font-black uppercase tracking-tighter mb-2">Reset Password</h1>
              <p className="text-sm text-white/60 font-bold uppercase tracking-wide">
                Enter your email address and we'll send you a link to reset your password.
              </p>
            </div>

            {error && (
              <div className="glass-card p-4 rounded-[1.5rem] border border-red-500/20 bg-red-500/5 flex items-center gap-3 mb-6">
                <AlertCircle className="w-5 h-5 text-red-500 shrink-0" />
                <p className="text-sm font-black text-red-500 uppercase tracking-tight">{error}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Email Address</Label>
                <div className="relative group">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20 group-focus-within:text-primary transition-colors" />
                  <Input 
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@email.com" 
                    required
                    className="h-14 pl-12 bg-white/5 border-white/10 rounded-none focus:border-primary focus:ring-1 focus:ring-primary/20 transition-all font-bold uppercase text-xs" 
                  />
                </div>
              </div>

              <Button 
                type="submit"
                disabled={loading || !email}
                className="w-full h-14 bg-primary text-black font-black uppercase text-xs tracking-[0.2em] rounded-none hover:bg-primary/90 transition-all group overflow-hidden relative disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <div className="absolute inset-0 bg-white/20 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-500" />
                <span className="relative z-10 flex items-center gap-2">
                  Send Reset Link <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </span>
              </Button>
            </form>
          </>
        )}
      </motion.div>
    </div>
  );
}
