"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowRight, User, Mail, Lock, ChevronRight, Trophy, Zap, Activity } from "lucide-react";
import Link from "next/link";
import { supabaseBrowserClient } from "@/lib/supabase/client";

export default function AuthPage() {
  const router = useRouter();
  const supabase = supabaseBrowserClient;
  const [activeTab, setActiveTab] = useState("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [loading, setLoading] = useState(false);

  return (
    <div className="min-h-screen bg-black text-white font-sans selection:bg-primary selection:text-black flex items-center justify-center p-4 md:p-8 overflow-hidden relative">
      {/* Background Decorative Elements */}
      <div className="absolute top-1/4 -left-20 w-96 h-96 bg-primary/10 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-1/4 -right-20 w-96 h-96 bg-primary/5 blur-[120px] rounded-full pointer-events-none" />

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="w-full max-w-5xl flex flex-col md:flex-row glass-card relative z-10 overflow-hidden shadow-2xl"
      >
        {/* Left Side: Branding & Value Prop */}
        <div className="w-full md:w-[42%] p-8 md:p-12 border-b md:border-b-0 md:border-r border-white/10 flex flex-col justify-between relative bg-primary/[0.02]">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-transparent opacity-50" />
          
          <div className="relative z-10">
            <Link href="/" className="text-2xl font-black tracking-tighter text-white flex items-center gap-1 mb-12 inline-block">
              HITTR<span className="text-primary">.</span>
            </Link>

            <div className="space-y-8">
              <div className="space-y-4">
                <motion.h1 
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.2 }}
                  className="text-4xl md:text-5xl lg:text-6xl font-black uppercase tracking-tighter leading-[0.9]"
                >
                  Unlock <span className="text-primary italic">Verified</span> Picks
                </motion.h1>
                <motion.p 
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 }}
                  className="text-muted-foreground text-sm font-bold uppercase tracking-[0.2em] leading-relaxed max-w-xs"
                >
                  Access elite insights from proven creators. Stop guessing, start hitting.
                </motion.p>
              </div>
            </div>
          </div>

          <div className="relative z-10">
            <p className="text-sm font-black uppercase tracking-[0.3em] text-white">
              Trusted by <span className="text-primary">10,000</span>+ Bettors
            </p>
          </div>
        </div>

        {/* Right Side: Auth Form */}
        <div className="w-full md:w-[58%] p-8 md:p-12 bg-black/40 backdrop-blur-md relative">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-2 bg-white/5 rounded-none h-14 p-1 mb-10">
              <TabsTrigger 
                value="signin" 
                className="rounded-none font-black uppercase text-[10px] tracking-[0.2em] data-[state=active]:bg-white data-[state=active]:text-black transition-all"
              >
                Sign In
              </TabsTrigger>
              <TabsTrigger 
                value="signup" 
                className="rounded-none font-black uppercase text-[10px] tracking-[0.2em] data-[state=active]:bg-white data-[state=active]:text-black transition-all"
              >
                Create Account
              </TabsTrigger>
            </TabsList>

            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.2 }}
              >
                <TabsContent value="signin" className="mt-0 space-y-6">
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Email or Username</Label>
                        <div className="relative group">
                          <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20 group-focus-within:text-primary transition-colors" />
                          <Input 
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="email or username" 
                            className="h-14 pl-12 bg-white/5 border-white/10 rounded-none focus:border-primary focus:ring-1 focus:ring-primary/20 transition-all font-bold uppercase text-xs" 
                          />
                        </div>
                      </div>
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Password</Label>
                        <button className="text-[9px] font-black uppercase tracking-widest text-primary hover:text-primary/80 transition-colors">Forgot Password?</button>
                      </div>
                      <div className="relative group">
                        <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20 group-focus-within:text-primary transition-colors" />
                        <Input 
                          type="password"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="••••••••" 
                          className="h-14 pl-12 bg-white/5 border-white/10 rounded-none focus:border-primary focus:ring-1 focus:ring-primary/20 transition-all font-bold text-xs" 
                        />
                      </div>
                    </div>
                  </div>

                  <Button 
                    onClick={async () => {
                      setLoading(true);
                      try {
                        const identifier = email.trim();
                        let emailToUse = identifier;

                        if (!identifier.includes("@")) {
                          const normalizedUsername = identifier.toUpperCase();

                          const { data, error: lookupError } = await supabase
                            .from("users")
                            .select("email")
                            .eq("username", normalizedUsername)
                            .maybeSingle();

                          if (lookupError || !data?.email) {
                            throw new Error("Invalid username or password");
                          }

                          emailToUse = data.email;
                        }

                        const { error } = await supabase.auth.signInWithPassword({
                          email: emailToUse,
                          password,
                        });
                        if (error) {
                          console.error("Sign in error:", error);
                          alert(error.message);
                        } else {
                          router.push("/app");
                        }
                      } catch (err: any) {
                        console.error("Sign in error:", err);
                        alert(err.message || "Failed to sign in");
                      } finally {
                        setLoading(false);
                      }
                    }}
                    disabled={loading || !email || !password}
                    className="w-full h-14 bg-primary text-black font-black uppercase text-xs tracking-[0.2em] rounded-none hover:bg-primary/90 transition-all group overflow-hidden relative disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <div className="absolute inset-0 bg-white/20 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-500" />
                    <span className="relative z-10 flex items-center gap-2">
                      Log In to Terminal <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </span>
                  </Button>
                </TabsContent>

                  <TabsContent value="signup" className="mt-0 space-y-6">
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Username</Label>
                        <div className="relative group">
                          <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20 group-focus-within:text-primary transition-colors" />
                          <Input 
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            placeholder="HITTR_PRO" 
                            className="h-14 pl-12 bg-white/5 border-white/10 rounded-none focus:border-primary focus:ring-1 focus:ring-primary/20 transition-all font-bold uppercase text-xs" 
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Email Address</Label>
                        <div className="relative group">
                          <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20 group-focus-within:text-primary transition-colors" />
                          <Input 
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="name@email.com" 
                            className="h-14 pl-12 bg-white/5 border-white/10 rounded-none focus:border-primary focus:ring-1 focus:ring-primary/20 transition-all font-bold uppercase text-xs" 
                          />
                        </div>
                      </div>
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Password</Label>
                      <Input 
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Create a strong password" 
                        className="h-14 bg-white/5 border-white/10 rounded-none focus:border-primary focus:ring-1 focus:ring-primary/20 transition-all font-bold text-xs" 
                      />
                    </div>
                  </div>

                  <Button 
                    onClick={async () => {
                      setLoading(true);
                      try {
                        const normalizedUsername = username.trim().toUpperCase();
                        // #region agent log
                        fetch('http://127.0.0.1:7243/ingest/d4fd8e22-7239-4426-a673-cea445ae60db',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'auth/page.tsx:224',message:'Signup attempt started',data:{email,normalizedUsername},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'B'})}).catch(()=>{});
                        // #endregion

                        const { data, error } = await supabase.auth.signUp({
                          email,
                          password,
                          options: {
                            data: {
                              username: normalizedUsername,
                            },
                          },
                        });
                        // #region agent log
                        fetch('http://127.0.0.1:7243/ingest/d4fd8e22-7239-4426-a673-cea445ae60db',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'auth/page.tsx:235',message:'Signup response',data:{hasError:!!error,hasUser:!!data?.user,userId:data?.user?.id,errorMessage:error?.message},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'B'})}).catch(()=>{});
                        // #endregion
                        if (error) {
                          console.error("Sign up error:", error);
                          alert(error.message);
                        } else if (!error && data.user) {
                          // #region agent log
                          fetch('http://127.0.0.1:7243/ingest/d4fd8e22-7239-4426-a673-cea445ae60db',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'auth/page.tsx:239',message:'Before users insert',data:{userId:data.user.id,email,normalizedUsername},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'B'})}).catch(()=>{});
                          // #endregion
                          
                          // Get referral code from URL
                          const urlParams = new URLSearchParams(window.location.search);
                          const referralCode = urlParams.get("ref");

                          // Use createUserWithReferral action
                          try {
                            const { createUserWithReferral } = await import("@/app/actions/createUserWithReferral");
                            await createUserWithReferral(
                              data.user.id,
                              normalizedUsername,
                              referralCode
                            );
                            // #region agent log
                            fetch('http://127.0.0.1:7243/ingest/d4fd8e22-7239-4426-a673-cea445ae60db',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'auth/page.tsx:246',message:'Users insert result',data:{hasError:false},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'B'})}).catch(()=>{});
                            // #endregion
                          } catch (insertError: any) {
                            // #region agent log
                            fetch('http://127.0.0.1:7243/ingest/d4fd8e22-7239-4426-a673-cea445ae60db',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'auth/page.tsx:246',message:'Users insert result',data:{hasError:true,errorMessage:insertError?.message},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'B'})}).catch(()=>{});
                            // #endregion
                            console.error("Failed to create user record:", insertError);
                            alert("Account created but profile setup failed. Please contact support.");
                          }

                          router.push("/app");
                        }
                      } catch (err: any) {
                        // #region agent log
                        fetch('http://127.0.0.1:7243/ingest/d4fd8e22-7239-4426-a673-cea445ae60db',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({location:'auth/page.tsx:250',message:'Signup catch error',data:{errorMessage:err?.message},timestamp:Date.now(),sessionId:'debug-session',runId:'run1',hypothesisId:'B'})}).catch(()=>{});
                        // #endregion
                        console.error("Sign up error:", err);
                        alert(err.message || "Failed to create account");
                      } finally {
                        setLoading(false);
                      }
                    }}
                    disabled={loading || !email || !password || !username}
                    className="w-full h-14 bg-primary text-black font-black uppercase text-xs tracking-[0.2em] rounded-none hover:bg-primary/90 transition-all group overflow-hidden relative disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <div className="absolute inset-0 bg-white/20 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-500" />
                    <span className="relative z-10 flex items-center gap-2">
                      Access Elite Picks <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </span>
                  </Button>
                </TabsContent>
              </motion.div>
            </AnimatePresence>

            <div className="mt-10 space-y-8">
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t border-white/10"></span>
                </div>
                <div className="relative flex justify-center text-[8px] font-black uppercase tracking-[0.3em]">
                  <span className="bg-[#0c0c0c] px-4 text-muted-foreground">Or continue with</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <Button 
                  variant="outline" 
                  onClick={async () => {
                    setLoading(true);
                    try {
                      const { error } = await supabase.auth.signInWithOAuth({
                        provider: "google",
                        options: {
                          redirectTo: typeof window !== "undefined" ? `${window.location.origin}/app` : "/app",
                        },
                      });
                      if (error) {
                        console.error("Google OAuth error:", error);
                        alert(error.message);
                        setLoading(false);
                      }
                    } catch (err: any) {
                      console.error("Google OAuth error:", err);
                      alert(err.message || "Failed to sign in with Google");
                      setLoading(false);
                    }
                  }}
                  disabled={loading}
                  className="h-12 border-white/10 rounded-none hover:bg-white/5 font-black uppercase text-[10px] tracking-widest transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Google
                </Button>
                <Button 
                  variant="outline" 
                  onClick={async () => {
                    setLoading(true);
                    try {
                      const { error } = await supabase.auth.signInWithOAuth({
                        provider: "discord",
                        options: {
                          redirectTo: typeof window !== "undefined" ? `${window.location.origin}/app` : "/app",
                        },
                      });
                      if (error) {
                        console.error("Discord OAuth error:", error);
                        alert(error.message);
                        setLoading(false);
                      }
                    } catch (err: any) {
                      console.error("Discord OAuth error:", err);
                      alert(err.message || "Failed to sign in with Discord");
                      setLoading(false);
                    }
                  }}
                  disabled={loading}
                  className="h-12 border-white/10 rounded-none hover:bg-white/5 font-black uppercase text-[10px] tracking-widest transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Discord
                </Button>
              </div>

              <div className="pt-8 border-t border-white/5 flex flex-col items-center gap-4">
                <p className="text-[9px] text-muted-foreground font-medium uppercase tracking-widest text-center leading-relaxed max-w-sm">
                  By joining HITTR, you agree to our <span className="text-white hover:text-primary cursor-pointer transition-colors">Terms of Service</span> and <span className="text-white hover:text-primary cursor-pointer transition-colors">Privacy Policy</span>.
                </p>
              </div>
            </div>
          </Tabs>
        </div>
      </motion.div>
    </div>
  );
}


