"use client";

import { useState, useEffect } from "react";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription 
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Zap, X, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { createDepositIntent } from "@/app/actions/createDepositIntent";
import { loadStripe } from "@stripe/stripe-js";
import {
  Elements,
  PaymentElement,
  useStripe,
  useElements,
} from "@stripe/react-stripe-js";

// Initialize Stripe
const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!);

function CheckoutForm({
  clientSecret,
  onSuccess,
  onError,
}: {
  clientSecret: string;
  onSuccess: () => void;
  onError: (error: string) => void;
}) {
  const stripe = useStripe();
  const elements = useElements();
  const [processing, setProcessing] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    setProcessing(true);

    try {
      const { error, paymentIntent } = await stripe.confirmPayment({
        elements,
        confirmParams: {
          return_url: `${window.location.origin}/account`,
        },
        redirect: "if_required",
      });

      if (error) {
        onError(error.message || "Payment failed");
      } else if (paymentIntent && paymentIntent.status === "succeeded") {
        onSuccess();
      }
    } catch (err: any) {
      onError(err.message || "An error occurred");
    } finally {
      setProcessing(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <PaymentElement />
      <Button 
        type="submit" 
        disabled={!stripe || processing} 
        className="w-full h-16 bg-primary hover:bg-primary/90 disabled:bg-zinc-800 disabled:text-zinc-500 text-black font-black uppercase text-sm tracking-[0.2em] rounded-2xl shadow-xl shadow-primary/20 transition-all hover:scale-[1.02] active:scale-[0.98]"
      >
        {processing ? (
          <div className="flex items-center gap-2">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Processing...</span>
          </div>
        ) : (
          "Confirm Payment"
        )}
      </Button>
    </form>
  );
}

interface AddBalanceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export function AddBalanceModal({ isOpen, onClose, onSuccess }: AddBalanceModalProps) {
  const [amount, setAmount] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const suggestedAmounts = ["10", "25", "50", "100"];

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/[^0-9.]/g, "");
    setAmount(value);
  };

  const selectSuggested = (val: string) => {
    setAmount(val);
  };

  const isValidAmount = parseFloat(amount) >= 10;

  useEffect(() => {
    if (!isOpen) {
      // Reset state when modal closes
      setClientSecret(null);
      setError(null);
      setAmount("");
      return;
    }
  }, [isOpen]);

  const handleCreateDeposit = async () => {
    if (!isValidAmount) return;

    setLoading(true);
    setError(null);

    try {
      const amountCents = Math.round(parseFloat(amount) * 100);
      const result = await createDepositIntent(amountCents);

      if (!result.clientSecret) {
        throw new Error("Failed to create deposit session");
      }

      setClientSecret(result.clientSecret);
    } catch (err: any) {
      setError(err.message || "Failed to create deposit");
    } finally {
      setLoading(false);
    }
  };

  const handlePaymentSuccess = () => {
    if (onSuccess) {
      onSuccess();
    }
    setTimeout(() => {
      onClose();
      setClientSecret(null);
      // Reload page to refresh balance (updated via webhook)
      window.location.reload();
    }, 1500);
  };

  const handlePaymentError = (errorMessage: string) => {
    setError(errorMessage);
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
        <DialogContent className="sm:max-w-[440px] bg-zinc-950 border-white/5 p-0 overflow-hidden rounded-[2.5rem] shadow-[0_0_50px_rgba(0,0,0,0.5)]">
          <div className="relative p-8 sm:p-10">
            <DialogHeader className="mb-8 flex flex-col items-center justify-center text-center sm:text-center">
              <div className="text-2xl font-black tracking-tighter text-white mb-6 flex items-center justify-center gap-1 w-full">
                HITTR<span className="text-primary">.</span>
              </div>
              <DialogTitle className="text-3xl font-black uppercase tracking-tighter text-white w-full text-center">
                Add Balance
              </DialogTitle>
              <DialogDescription className="text-zinc-500 text-sm font-medium leading-relaxed w-full text-center">
                Add funds to your wallet to unlock picks instantly.
              </DialogDescription>
            </DialogHeader>

            {error && (
              <div className="mb-4 p-3 bg-destructive/10 text-destructive rounded-md text-sm">
                {error}
              </div>
            )}

            {!clientSecret ? (
              <div className="space-y-8">
                {/* Amount Input */}
                <div className="space-y-4">
                  <div className="relative group">
                    <div className="absolute left-6 top-1/2 -translate-y-1/2 text-2xl font-black text-zinc-600 group-focus-within:text-primary transition-colors">
                      $
                    </div>
                      <Input
                        type="text"
                        placeholder="Enter amount"
                        value={amount}
                        onChange={handleAmountChange}
                        disabled={loading}
                        className="h-16 pl-12 pr-6 bg-white/5 border-white/10 rounded-2xl text-xl font-black text-white placeholder:text-zinc-700 focus:border-primary/50 focus:ring-primary/20 transition-all"
                      />
                  </div>
                  <p className="text-[10px] font-black text-zinc-600 uppercase tracking-widest text-center">
                    Minimum deposit: $10
                  </p>
                </div>

                {/* Suggested Amounts */}
                <div className="grid grid-cols-4 gap-3">
                  {suggestedAmounts.map((val) => (
                    <button
                      key={val}
                      onClick={() => selectSuggested(val)}
                      disabled={loading}
                      className={cn(
                        "h-12 rounded-xl text-[10px] font-black uppercase tracking-widest border transition-all",
                        amount === val
                          ? "bg-primary border-primary text-black shadow-[0_0_20px_rgba(255,102,0,0.3)]"
                          : "bg-white/5 border-white/5 text-zinc-500 hover:bg-white/10 hover:text-white"
                      )}
                    >
                      ${val}
                    </button>
                  ))}
                </div>

                {/* Primary CTA */}
                <div className="space-y-4">
                  <Button
                    onClick={handleCreateDeposit}
                    disabled={!isValidAmount || loading}
                    className="w-full h-16 bg-primary hover:bg-primary/90 disabled:bg-zinc-800 disabled:text-zinc-500 text-black font-black uppercase text-sm tracking-[0.2em] rounded-2xl shadow-xl shadow-primary/20 transition-all hover:scale-[1.02] active:scale-[0.98]"
                  >
                    {loading ? (
                      <div className="flex items-center gap-2">
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Processing...</span>
                      </div>
                    ) : (
                      "Add Balance"
                    )}
                  </Button>
                  <p className="text-center text-[9px] font-black text-zinc-600 uppercase tracking-widest leading-relaxed">
                    Wallet balance can be used on unlocks.<br />
                    Balance is non-withdrawable.
                  </p>
                </div>
              </div>
            ) : (
              <Elements
                stripe={stripePromise}
                options={{
                  clientSecret,
                  appearance: {
                    theme: "stripe",
                  },
                }}
              >
                <CheckoutForm
                  clientSecret={clientSecret}
                  onSuccess={handlePaymentSuccess}
                  onError={handlePaymentError}
                />
              </Elements>
            )}
          </div>
        </DialogContent>
    </Dialog>
  );
}
