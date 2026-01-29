"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowRight, User, Mail, Lock, ChevronRight, Trophy, Zap, Activity, CheckCircle2, AlertCircle } from "lucide-react";
import Link from "next/link";
import { supabaseBrowserClient } from "@/lib/supabase/client";

export default function AuthPage() {
  return (
    <Suspense fallback={null}>
      <AuthPageInner />
    </Suspense>
  );
}

function AuthPageInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const supabase = supabaseBrowserClient;
  const [activeTab, setActiveTab] = useState("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [loading, setLoading] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const returnTo = searchParams.get("returnTo") || "/app";
  const unlock = searchParams.get("unlock");

  // Check for email confirmation session on mount and listen for auth changes
  useEffect(() => {
    let mounted = true;

    const checkSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session && mounted) {
        router.replace("/app");
      }
    };

    checkSession();

    // Listen for auth state changes (handles email confirmation)
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if ((event === "SIGNED_IN" || event === "TOKEN_REFRESHED") && session && mounted) {
        router.replace("/app");
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [router]);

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
                    {authError && (
                      <div className="glass-card p-4 rounded-[1.5rem] border border-red-500/20 bg-red-500/5 flex items-center gap-3">
                        <AlertCircle className="w-5 h-5 text-red-500 shrink-0" />
                        <p className="text-sm font-black text-red-500 uppercase tracking-tight">Invalid email or password</p>
                      </div>
                    )}
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Email or Username</Label>
                        <div className="relative group">
                          <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20 group-focus-within:text-primary transition-colors" />
                          <Input 
                            value={email}
                            onChange={(e) => {
                              setEmail(e.target.value);
                              setAuthError(null);
                            }}
                            placeholder="email or username" 
                            className="h-14 pl-12 bg-white/5 border-white/10 rounded-none focus:border-primary focus:ring-1 focus:ring-primary/20 transition-all font-bold uppercase text-xs" 
                          />
                        </div>
                      </div>
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <Label className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">Password</Label>
                        <Link href="/auth/forgot-password" className="text-[9px] font-black uppercase tracking-widest text-primary hover:text-primary/80 transition-colors">Forgot Password?</Link>
                      </div>
                      <div className="relative group">
                        <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20 group-focus-within:text-primary transition-colors" />
                        <Input 
                          type="password"
                          value={password}
                          onChange={(e) => {
                            setPassword(e.target.value);
                            setAuthError(null);
                          }}
                          placeholder="••••••••" 
                          className="h-14 pl-12 bg-white/5 border-white/10 rounded-none focus:border-primary focus:ring-1 focus:ring-primary/20 transition-all font-bold text-xs" 
                        />
                      </div>
                    </div>
                  </div>

                  <Button 
                    onClick={async () => {
                      setAuthError(null);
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
                          setAuthError("Invalid email or password");
                        } else {
                          setAuthError(null);
                          const redirectUrl = unlock ? `${returnTo}?unlock=${unlock}` : returnTo;
                          router.push(redirectUrl);
                        }
                      } catch (err: any) {
                        setAuthError("Invalid email or password");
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
                    {emailSent ? (
                      <div className="glass-card p-8 rounded-[2rem] border border-green-500/20 bg-green-500/5 text-center space-y-4">
                        <CheckCircle2 className="w-12 h-12 text-green-500 mx-auto" />
                        <div className="space-y-2">
                          <h3 className="text-xl font-black text-white uppercase tracking-tight">Check Your Email</h3>
                          <p className="text-sm text-white/60 font-bold uppercase tracking-wide">
                            We've sent a confirmation link to <span className="text-white">{email}</span>
                          </p>
                          <p className="text-xs text-white/40 font-bold uppercase tracking-widest mt-4 leading-relaxed">
                            Click the link in your email to activate your account and start unlocking elite picks.
                          </p>
                        </div>
                        <Button
                          onClick={() => {
                            setEmailSent(false);
                            setEmail("");
                            setPassword("");
                            setUsername("");
                            setAuthError(null);
                          }}
                          variant="outline"
                          className="mt-4 border-white/10 hover:bg-white/5 text-white font-black uppercase text-xs tracking-widest"
                        >
                          Back to Sign Up
                        </Button>
                      </div>
                    ) : (
                      <>
                        {authError && (
                          <div className="glass-card p-4 rounded-[1.5rem] border border-red-500/20 bg-red-500/5 flex items-center gap-3">
                            <AlertCircle className="w-5 h-5 text-red-500 shrink-0" />
                            <p className="text-sm font-black text-red-500 uppercase tracking-tight">{authError}</p>
                          </div>
                        )}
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

                        const { data, error } = await supabase.auth.signUp({
                          email,
                          password,
                          options: {
                            data: {
                              username: normalizedUsername,
                            },
                          },
                        });

                        if (error) {
                          setAuthError(error.message);
                          setEmailSent(false);
                        } else if (!error && data.user) {
                          // User creation is handled by database trigger
                          // No manual user creation needed - trigger handles it automatically
                          
                          // Check if email confirmation is required
                          if (data.user.email_confirmed_at) {
                            // Email already confirmed, redirect
                            const redirectUrl = unlock ? `${returnTo}?unlock=${unlock}` : returnTo;
                            router.push(redirectUrl);
                          } else {
                            // Email confirmation required
                            setEmailSent(true);
                            setAuthError(null);
                          }
                        }
                      } catch (err: any) {
                        setAuthError(err.message || "Failed to create account");
                        setEmailSent(false);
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
                      </>
                    )}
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
                      const redirectUrl = unlock ? `${returnTo}?unlock=${unlock}` : returnTo;
                      const { error } = await supabase.auth.signInWithOAuth({
                        provider: "google",
                        options: {
                          redirectTo: typeof window !== "undefined" ? `${window.location.origin}${redirectUrl}` : redirectUrl,
                        },
                      });
                      if (error) {
                        setAuthError(error.message);
                        setLoading(false);
                      }
                    } catch (err: any) {
                      setAuthError(err.message || "Failed to sign in with Google");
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
                      const redirectUrl = unlock ? `${returnTo}?unlock=${unlock}` : returnTo;
                      const { error } = await supabase.auth.signInWithOAuth({
                        provider: "discord",
                        options: {
                          redirectTo: typeof window !== "undefined" ? `${window.location.origin}${redirectUrl}` : redirectUrl,
                        },
                      });
                      if (error) {
                        setAuthError(error.message);
                        setLoading(false);
                      }
                    } catch (err: any) {
                      setAuthError(err.message || "Failed to sign in with Discord");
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


