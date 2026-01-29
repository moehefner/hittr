"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { 
  Settings, 
  User, 
  Mail, 
  Calendar, 
  Bell, 
  CreditCard, 
  LogOut, 
  Trash2, 
  ExternalLink,
  ChevronRight,
  AlertTriangle
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { startStripeOnboarding } from "@/app/actions/startStripeOnboarding";
import { requestCreatorWithdrawal } from "@/app/actions/requestCreatorWithdrawal";
import { getStripeLoginLink } from "@/app/actions/getStripeLoginLink";
import { useAuth } from "@/providers/AuthProvider";
import { getCreatorSubscription, CreatorSubscriptionInfo } from "@/app/actions/getCreatorSubscription";
import { createCustomerPortalSession } from "@/app/actions/createCustomerPortalSession";
import { cancelCreatorSubscription } from "@/app/actions/cancelCreatorSubscription";
import { createCreatorCheckout } from "@/app/actions/createCreatorCheckout";

interface SettingsTabProps {
  isCreator: boolean;
  user?: {
    id?: string;
    email?: string;
    username?: string;
    created_at?: string;
  };
  creatorPayoutStatus?: {
    stripeAccountId: string | null;
    payoutsEnabled: boolean;
  };
  creatorBalance?: {
    availableBalanceCents: number;
    pendingBalanceCents: number;
    isCooldownActive: boolean;
  } | null;
}

export function SettingsTab({ isCreator, user, creatorPayoutStatus, creatorBalance }: SettingsTabProps) {
  const router = useRouter();
  const { user: authUser } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [subscription, setSubscription] = useState<CreatorSubscriptionInfo | null>(null);
  const [loadingSubscription, setLoadingSubscription] = useState(true);
  const [cancelingSubscription, setCancelingSubscription] = useState(false);

  const displayEmail = user?.email || "Not available";
  const displayUsername = user?.username || "Not available";
  const displayCreatedAt = user?.created_at 
    ? new Date(user.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
    : "Not available";

  // Fetch subscription info on mount
  useEffect(() => {
    const fetchSubscription = async () => {
      setLoadingSubscription(true);
      setError(null);
      try {
        const result = await getCreatorSubscription();
        if (result.success) {
          // Always set subscription, even if null (will show User plan)
          setSubscription(result.subscription || {
            planName: "User",
            status: "inactive",
            priceCents: null,
            priceId: null,
            nextBillingDate: null,
            cancelAtPeriodEnd: false,
            stripeSubscriptionId: null,
            stripeCustomerId: null,
          });
        } else {
          // On error, default to User plan
          setSubscription({
            planName: "User",
            status: "inactive",
            priceCents: null,
            priceId: null,
            nextBillingDate: null,
            cancelAtPeriodEnd: false,
            stripeSubscriptionId: null,
            stripeCustomerId: null,
          });
          setError(result.error || "Failed to load subscription");
        }
      } catch (err) {
        // On exception, default to User plan
        setSubscription({
          planName: "User",
          status: "inactive",
          priceCents: null,
          priceId: null,
          nextBillingDate: null,
          cancelAtPeriodEnd: false,
          stripeSubscriptionId: null,
          stripeCustomerId: null,
        });
        setError("Failed to load subscription");
      } finally {
        setLoadingSubscription(false);
      }
    };
    fetchSubscription();
  }, []);

  // Determine payout status
  let payoutStatus = "Not connected";
  let payoutStatusColor = "bg-red-500/10 text-red-500 border-red-500/20";
  
  if (creatorPayoutStatus) {
    if (!creatorPayoutStatus.stripeAccountId) {
      payoutStatus = "Not connected";
      payoutStatusColor = "bg-red-500/10 text-red-500 border-red-500/20";
    } else if (!creatorPayoutStatus.payoutsEnabled) {
      payoutStatus = "Setup incomplete";
      payoutStatusColor = "bg-yellow-500/10 text-yellow-500 border-yellow-500/20";
    } else {
      payoutStatus = "Ready to receive payouts";
      payoutStatusColor = "bg-green-500/10 text-green-500 border-green-500/20";
    }
  }
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="w-full space-y-12 pb-20"
    >
      {/* Section 1: Account Information */}
        <section className="space-y-6">
          <div className="flex items-center gap-4 mb-2">
            <User className="w-5 h-5 text-primary" />
            <h3 className="text-xl font-black uppercase tracking-tighter">Account Information</h3>
          </div>
        
        <div className="glass-card rounded-[2.5rem] p-8 border border-white/5 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-2">
                <Label className="text-sm font-black text-white uppercase tracking-tight ml-1">Email Address</Label>
              <div className="h-14 px-6 bg-white/5 border border-white/5 rounded-2xl flex items-center text-zinc-400 font-medium">
                {displayEmail}
              </div>
            </div>
            <div className="space-y-2">
                <Label className="text-sm font-black text-white uppercase tracking-tight ml-1">Username</Label>
              <div className="h-14 px-6 bg-white/5 border border-white/5 rounded-2xl flex items-center text-zinc-400 font-medium">
                {displayUsername}
              </div>
            </div>
          </div>
          
            <div className="space-y-2">
              <Label className="text-sm font-black text-white uppercase tracking-tight ml-1">Account Created</Label>
            <div className="h-14 px-6 bg-white/5 border border-white/5 rounded-2xl flex items-center text-zinc-400 font-medium gap-3">
              <Calendar className="w-4 h-4 text-zinc-600" />
              {displayCreatedAt}
            </div>
          </div>
          
            <p className="text-[10px] font-bold text-primary uppercase tracking-wider px-2 text-center">
              These details are tied to your account and can't be changed.
            </p>
        </div>
      </section>

        {/* Section 2: Preferences */}
        <section className="space-y-6">
          <div className="flex items-center gap-4 mb-2">
            <Bell className="w-5 h-5 text-primary" />
            <h3 className="text-xl font-black uppercase tracking-tighter">Preferences</h3>
          </div>

        <div className="glass-card rounded-[2.5rem] p-8 border border-white/5 space-y-8">
          <div className="flex items-center justify-between group">
            <div className="space-y-1">
              <p className="text-sm font-black uppercase tracking-tight group-hover:text-primary transition-colors">Push Notifications</p>
              <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-wide">Get instant alerts on your device</p>
            </div>
            <Switch />
          </div>

          <div className="h-px bg-white/5 w-full" />

          <div className="flex items-center justify-between group">
            <div className="space-y-1">
              <p className="text-sm font-black uppercase tracking-tight group-hover:text-primary transition-colors">Email Notifications</p>
              <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-wide">Receive weekly summaries and win alerts</p>
            </div>
            <Switch />
          </div>

            <p className="text-[10px] font-black text-primary uppercase tracking-widest text-center">
              Manage how you receive notifications from Hittr.
            </p>
        </div>
      </section>

        {/* Section 3: Billing */}
        <section className="space-y-6">
          <div className="flex items-center gap-4 mb-2">
            <CreditCard className="w-5 h-5 text-primary" />
            <h3 className="text-xl font-black uppercase tracking-tighter">Billing</h3>
          </div>

          <div className="glass-card rounded-[2.5rem] p-8 border border-white/5 space-y-6">
            {loadingSubscription ? (
              <div className="text-center py-8">
                <p className="text-sm font-black text-white/60 uppercase tracking-tight">Loading billing information...</p>
              </div>
            ) : subscription ? (
              <>
                {subscription.planName === "User" ? (
                  // User is not a creator - show upgrade CTA
                  <div className="space-y-6 text-center">
                    <div className="space-y-2">
                      <p className="text-sm font-black text-white uppercase tracking-tight">Current Plan</p>
                      <p className="text-2xl font-black text-white uppercase tracking-tighter">User</p>
                    </div>
                    <Button
                      onClick={async () => {
                        setIsLoading(true);
                        setError(null);
                        try {
                          const { url } = await createCreatorCheckout();
                          if (url) {
                            window.location.href = url;
                          }
                        } catch (err: any) {
                          setError(err.message || "Failed to start checkout");
                          setIsLoading(false);
                        }
                      }}
                      disabled={isLoading}
                      className="w-full sm:w-auto h-14 px-8 bg-primary hover:bg-primary/90 text-black font-black uppercase text-[10px] tracking-widest rounded-2xl transition-all shadow-lg shadow-primary/10 disabled:opacity-50"
                    >
                      Upgrade to Creator
                    </Button>
                  </div>
                ) : (
                  // User is a creator - show subscription details
                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <div className="space-y-2">
                        <p className="text-sm font-black text-white uppercase tracking-tight">Current Plan</p>
                        <p className="text-2xl font-black text-white uppercase tracking-tighter">{subscription.planName}</p>
                      </div>
                      <Badge
                        className={cn(
                          "px-4 py-2 rounded-xl font-black text-[10px] uppercase tracking-widest",
                          subscription.status === "active"
                            ? "bg-green-500/10 text-green-500 border-green-500/20"
                            : subscription.status === "canceling"
                            ? "bg-yellow-500/10 text-yellow-500 border-yellow-500/20"
                            : "bg-red-500/10 text-red-500 border-red-500/20"
                        )}
                      >
                        {subscription.status === "active"
                          ? "Active"
                          : subscription.status === "canceling"
                          ? "Canceling"
                          : "Canceled"}
                      </Badge>
                    </div>

                    {subscription.priceCents && (
                      <div className="space-y-2">
                        <p className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">Monthly Price</p>
                        <p className="text-xl font-black text-white uppercase tracking-tight">
                          ${(subscription.priceCents / 100).toFixed(2)} / month
                        </p>
                      </div>
                    )}

                    {subscription.nextBillingDate && subscription.status !== "canceled" && (
                      <div className="flex items-center gap-2 text-sm font-bold text-zinc-500 uppercase tracking-wide">
                        <Calendar className="w-4 h-4" />
                        {subscription.cancelAtPeriodEnd
                          ? `Ends on ${new Date(subscription.nextBillingDate).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}`
                          : `Next billing: ${new Date(subscription.nextBillingDate).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}`}
                      </div>
                    )}

                    {subscription.cancelAtPeriodEnd && subscription.nextBillingDate && (
                      <div className="p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-2xl">
                        <p className="text-sm font-black text-yellow-500 uppercase tracking-tight">
                          Subscription will end on {new Date(subscription.nextBillingDate).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                        </p>
                      </div>
                    )}

                    <div className="flex flex-col sm:flex-row gap-4 pt-4 border-t border-white/5">
                      {subscription.stripeCustomerId && (
                        <Button
                          onClick={async () => {
                            setIsLoading(true);
                            setError(null);
                            try {
                              const result = await createCustomerPortalSession();
                              if (result.success && result.url) {
                                window.location.href = result.url;
                              } else {
                                setError(result.error || "Failed to open payment settings");
                                setIsLoading(false);
                              }
                            } catch (err: any) {
                              setError(err.message || "Failed to open payment settings");
                              setIsLoading(false);
                            }
                          }}
                          disabled={isLoading}
                          variant="outline"
                          className="flex-1 h-14 border-white/10 bg-white/5 hover:bg-white/10 text-white font-black uppercase text-[10px] tracking-widest rounded-2xl transition-all disabled:opacity-50"
                        >
                          Update Payment Method
                        </Button>
                      )}

                      {subscription.status === "active" && !subscription.cancelAtPeriodEnd && subscription.stripeSubscriptionId && (
                        <Button
                          onClick={async () => {
                            setCancelingSubscription(true);
                            setError(null);
                            setSuccess(null);
                            try {
                              await cancelCreatorSubscription(subscription.stripeSubscriptionId);
                              setSuccess("Subscription will end at the end of the current billing period.");
                              // Refresh subscription data
                              const refreshResult = await getCreatorSubscription();
                              if (refreshResult.success) {
                                setSubscription(refreshResult.subscription || subscription);
                              } else {
                                // Keep current subscription on refresh error
                                setSubscription(subscription);
                              }
                            } catch (err: any) {
                              setError(err.message || "Failed to cancel subscription");
                            } finally {
                              setCancelingSubscription(false);
                            }
                          }}
                          disabled={cancelingSubscription || isLoading}
                          variant="outline"
                          className="flex-1 h-14 border-white/10 bg-white/5 hover:bg-red-500/10 hover:border-red-500/20 hover:text-red-500 text-white font-black uppercase text-[10px] tracking-widest rounded-2xl transition-all disabled:opacity-50"
                        >
                          {cancelingSubscription ? "Canceling..." : "Cancel Creator Subscription"}
                        </Button>
                      )}
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="text-center py-8">
                <p className="text-sm font-black text-white/60 uppercase tracking-tight">Failed to load billing information</p>
              </div>
            )}

            {error && (
              <div className="mt-4 p-4 bg-red-500/10 border border-red-500/20 rounded-2xl">
                <p className="text-sm font-black text-red-500 uppercase tracking-tight">{error}</p>
              </div>
            )}

            {success && (
              <div className="mt-4 p-4 bg-green-500/10 border border-green-500/20 rounded-2xl">
                <p className="text-sm font-black text-green-500 uppercase tracking-tight">{success}</p>
              </div>
            )}
          </div>
        </section>

        {/* Section 4: Creator Settings (Conditional) */}
        {isCreator && (
          <section className="space-y-6">
            <div className="flex items-center gap-4 mb-2">
              <CreditCard className="w-5 h-5 text-primary" />
              <h3 className="text-xl font-black uppercase tracking-tighter">Creator Settings</h3>
            </div>

          <div className="glass-card rounded-[3rem] p-10 border border-white/5 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 blur-[80px] -mr-32 -mt-32 rounded-full" />
            
            <div className="relative z-10">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-8 mb-10">
                <div className="space-y-4 text-center sm:text-left">
                      <p className="text-sm font-black text-white uppercase tracking-tight">Stripe Payout Status</p>
                  <Badge className={`${payoutStatusColor} px-4 py-2 rounded-xl font-black text-[10px] uppercase tracking-widest`}>
                    {payoutStatus}
                  </Badge>
                </div>
                
                <div className="flex flex-wrap justify-center gap-4">
                  {!creatorPayoutStatus?.stripeAccountId ? (
                    <Button
                      onClick={async () => {
                        if (!authUser?.id) return;
                        setIsLoading(true);
                        setError(null);
                        try {
                          const url = await startStripeOnboarding(authUser.id);
                          window.location.href = url;
                        } catch (err) {
                          setError("Failed to start Stripe onboarding");
                          setIsLoading(false);
                        }
                      }}
                      disabled={isLoading}
                      className="h-14 px-8 bg-primary hover:bg-primary/90 text-black font-black uppercase text-[10px] tracking-widest rounded-2xl transition-all shadow-lg shadow-primary/10"
                    >
                      Connect Stripe
                    </Button>
                  ) : (
                    <>
                      <Button
                        onClick={async () => {
                          if (!creatorPayoutStatus.stripeAccountId) return;
                          setIsLoading(true);
                          setError(null);
                          try {
                            const { url } = await getStripeLoginLink(creatorPayoutStatus.stripeAccountId);
                            if (url) {
                              window.open(url, "_blank");
                            }
                          } catch (err: any) {
                            setError(err.message || "Failed to open Stripe dashboard");
                          } finally {
                            setIsLoading(false);
                          }
                        }}
                        variant="outline"
                        disabled={isLoading}
                        className="h-14 px-8 border-white/10 bg-white/5 hover:bg-white/10 text-white font-black uppercase text-[10px] tracking-widest rounded-2xl transition-all disabled:opacity-50"
                      >
                        Manage payouts <ExternalLink className="w-3 h-3 ml-2" />
                      </Button>
                      <Button
                        onClick={async () => {
                          if (!creatorBalance) return;
                          const availableBalance = creatorBalance.availableBalanceCents;
                          if (availableBalance < 2500) {
                            setError("Minimum withdrawal is $25.00");
                            return;
                          }
                          if (creatorBalance.isCooldownActive) {
                            setError("Withdrawal cooldown active. Please wait 48 hours between withdrawals.");
                            return;
                          }
                          setIsLoading(true);
                          setError(null);
                          setSuccess(null);
                          try {
                            await requestCreatorWithdrawal(availableBalance);
                            setSuccess(`Withdrawal request of $${(availableBalance / 100).toFixed(2)} submitted successfully`);
                            router.refresh();
                          } catch (err: any) {
                            const errorCode = err.message || "";
                            let errorMessage = "Failed to request withdrawal";
                            
                            if (errorCode === "UNAUTHORIZED") {
                              errorMessage = "You must be logged in to request a withdrawal";
                            } else if (errorCode === "STRIPE_NOT_CONNECTED") {
                              errorMessage = "Stripe Connect account not completed. Please complete your Stripe setup first.";
                            } else if (errorCode === "WITHDRAWAL_COOLDOWN_ACTIVE") {
                              errorMessage = "Withdrawal cooldown active. Please wait 48 hours between withdrawals.";
                            } else if (errorCode === "MIN_WITHDRAWAL_NOT_MET") {
                              errorMessage = "Minimum withdrawal amount is $25.00";
                            } else if (errorCode === "INSUFFICIENT_BALANCE") {
                              errorMessage = "Insufficient available balance for this withdrawal";
                            } else if (errorCode) {
                              errorMessage = errorCode;
                            }
                            
                            setError(errorMessage);
                          } finally {
                            setIsLoading(false);
                          }
                        }}
                        disabled={
                          isLoading ||
                          !creatorPayoutStatus?.stripeAccountId ||
                          !creatorBalance ||
                          creatorBalance.availableBalanceCents < 2500 ||
                          creatorBalance.isCooldownActive
                        }
                        className="h-14 px-8 bg-primary hover:bg-primary/90 text-black font-black uppercase text-[10px] tracking-widest rounded-2xl transition-all shadow-lg shadow-primary/10 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        Request withdrawal
                      </Button>
                    </>
                  )}
                </div>
              </div>

                  <p className="text-[10px] font-bold text-primary uppercase tracking-widest leading-relaxed text-center">
                    Creator earnings come from content unlocks only. Payouts are processed within 3-5 business days.
                  </p>

                  {error && (
                    <div className="mt-4 p-4 bg-red-500/10 border border-red-500/20 rounded-2xl">
                      <p className="text-sm font-black text-red-500 uppercase tracking-tight">{error}</p>
                    </div>
                  )}

                  {success && (
                    <div className="mt-4 p-4 bg-green-500/10 border border-green-500/20 rounded-2xl">
                      <p className="text-sm font-black text-green-500 uppercase tracking-tight">{success}</p>
                    </div>
                  )}
            </div>
          </div>
        </section>
      )}

      {/* Section 4: Danger Zone */}
      <section className="space-y-6">
        <div className="flex items-center gap-4 mb-2">
          <AlertTriangle className="w-5 h-5 text-red-500" />
          <h3 className="text-xl font-black uppercase tracking-tighter text-red-500">Danger Zone</h3>
        </div>

        <div className="rounded-[2.5rem] p-8 border border-red-500/20 bg-red-500/5 space-y-8">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="space-y-1 text-center sm:text-left">
              <p className="text-sm font-black uppercase tracking-tight text-white">Log Out</p>
              <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-wide">Securely end your current session</p>
            </div>
            <Button 
              onClick={async () => {
                const { supabaseBrowserClient } = await import("@/lib/supabase/client");
                await supabaseBrowserClient.auth.signOut();
                window.location.href = "/auth";
              }}
              variant="outline" 
              className="w-full sm:w-auto h-14 px-10 border-white/10 bg-transparent hover:bg-white/5 text-white font-black uppercase text-[10px] tracking-widest rounded-2xl transition-all"
            >
              <LogOut className="w-4 h-4 mr-2" /> Log Out
            </Button>
          </div>

          <div className="h-px bg-red-500/10 w-full" />

          <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="space-y-1 text-center sm:text-left">
              <p className="text-sm font-black uppercase tracking-tight text-red-500">Delete Account</p>
              <p className="text-[10px] font-bold text-zinc-600 uppercase tracking-wide">Permanently remove all your data from Hittr</p>
            </div>
            <Button variant="destructive" className="w-full sm:w-auto h-14 px-10 bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-black font-black uppercase text-[10px] tracking-widest rounded-2xl border border-red-500/20 transition-all">
              <Trash2 className="w-4 h-4 mr-2" /> Delete Account
            </Button>
          </div>

            <p className="text-[10px] font-black text-primary uppercase tracking-widest text-center italic">
              Deleting your account is permanent and cannot be undone.
            </p>
        </div>
      </section>
    </motion.div>
  );
}
