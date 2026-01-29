"use client";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  User, 
  Settings, 
  Info, 
  FileText, 
  Shield, 
  LifeBuoy, 
  LogOut, 
  ChevronDown,
  Sparkles
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { useAuth } from "@/providers/AuthProvider";
import { Button } from "@/components/ui/button";
import { AddBalanceModal } from "@/components/app/AddBalanceModal";
import { getCreatorStatus } from "@/app/actions/getCreatorStatus";

export function HeaderDropdown({ balance: serverBalance }: { balance?: number }) {
  const router = useRouter();
  const { user, isAuthenticated } = useAuth();
  const [isAddBalanceOpen, setIsAddBalanceOpen] = useState(false);
  const [isCreator, setIsCreator] = useState(false);

  useEffect(() => {
    const checkCreatorStatus = async () => {
      if (!isAuthenticated || !user) {
        setIsCreator(false);
        return;
      }

      try {
        const status = await getCreatorStatus();
        setIsCreator(status.isCreator);
      } catch (error) {
        setIsCreator(false);
      }
    };

    checkCreatorStatus();
  }, [user, isAuthenticated]);

  // Use server-authoritative balance if provided, otherwise 0
  // Client components must NEVER refetch or recompute balance
  const balance = serverBalance ?? 0;

  async function handleLogout() {
    const { supabaseBrowserClient } = await import("@/lib/supabase/client");
    await supabaseBrowserClient.auth.signOut();
    window.location.href = "/auth";
  }

  const avatarInitials = user?.email?.charAt(0).toUpperCase() || "U";

  return (
    <>
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button className="flex items-center gap-3 pl-2 group outline-none focus:ring-0">
          <div className="relative">
            <Avatar className="w-9 h-9 border border-white/20 rounded-none group-hover:border-primary transition-all">
              <AvatarImage src="" />
              <AvatarFallback className="bg-white/5 text-[10px] font-black rounded-none">{avatarInitials}</AvatarFallback>
            </Avatar>
            <div className="absolute -right-1 -bottom-1 bg-background border border-white/10 p-0.5 group-hover:border-primary transition-colors">
              <ChevronDown className="w-2.5 h-2.5 text-muted-foreground group-hover:text-primary" />
            </div>
          </div>
        </button>
      </DropdownMenuTrigger>
      
      <DropdownMenuContent 
        align="center" 
        sideOffset={12}
        className="w-72 bg-[#0A0A0A] border-white/10 rounded-xl p-2 shadow-2xl animate-in fade-in zoom-in-95 duration-200"
      >
        <div className="px-3 py-6 flex flex-col items-center justify-center">
            <p className="text-[10px] font-black text-white/40 uppercase tracking-[0.3em] mb-3">Balance</p>
            <div className="flex items-start gap-1">
              <span className="text-xl font-black text-primary mt-1">$</span>
              <span className="text-4xl font-black text-white tracking-tighter">{(balance).toFixed(2)}</span>
            </div>
            <Button 
              onClick={() => setIsAddBalanceOpen(true)}
              size="sm"
              className="h-8 px-4 bg-white/5 hover:bg-white/10 text-xs font-black uppercase tracking-wide rounded-full border border-white/10 transition-all mt-3"
            >
              <span className="text-primary">Add Balance</span>
            </Button>
          </div>
        
        <DropdownMenuSeparator className="bg-white/5 mx-0 my-2" />
        
        <div className="space-y-1">
          {!isCreator && (
            <DropdownMenuItem asChild>
              <Link href="/creatorinfo" className="flex items-center gap-3 px-3 py-3 text-[10px] font-black uppercase tracking-widest text-primary hover:text-primary/80 hover:bg-primary/5 cursor-pointer rounded-lg transition-colors border-none focus:bg-primary/5 focus:text-primary outline-none">
                <Sparkles className="w-4 h-4" />
                Become a Creator
              </Link>
            </DropdownMenuItem>
          )}
          <DropdownMenuItem asChild>
            <Link href="/account" className="flex items-center gap-3 px-3 py-3 text-[10px] font-black uppercase tracking-widest text-white/70 hover:text-white hover:bg-white/5 cursor-pointer rounded-lg transition-colors border-none focus:bg-white/5 focus:text-white outline-none">
              <User className="w-4 h-4" />
              Account
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link href="/account?tab=settings" className="flex items-center gap-3 px-3 py-3 text-[10px] font-black uppercase tracking-widest text-white/70 hover:text-white hover:bg-white/5 cursor-pointer rounded-lg transition-colors border-none focus:bg-white/5 focus:text-white outline-none">
              <Settings className="w-4 h-4" />
              Settings
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link href="/about" className="flex items-center gap-3 px-3 py-3 text-[10px] font-black uppercase tracking-widest text-white/70 hover:text-white hover:bg-white/5 cursor-pointer rounded-lg transition-colors border-none focus:bg-white/5 focus:text-white outline-none">
              <Info className="w-4 h-4" />
              About Hittr
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link href="/terms" className="flex items-center gap-3 px-3 py-3 text-[10px] font-black uppercase tracking-widest text-white/70 hover:text-white hover:bg-white/5 cursor-pointer rounded-lg transition-colors border-none focus:bg-white/5 focus:text-white outline-none">
              <FileText className="w-4 h-4" />
              Terms of Service
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <Link href="/privacy" className="flex items-center gap-3 px-3 py-3 text-[10px] font-black uppercase tracking-widest text-white/70 hover:text-white hover:bg-white/5 cursor-pointer rounded-lg transition-colors border-none focus:bg-white/5 focus:text-white outline-none">
              <Shield className="w-4 h-4" />
              Privacy Policy
            </Link>
          </DropdownMenuItem>
        </div>

        <DropdownMenuSeparator className="bg-white/5 mx-0 my-2" />

        <div className="space-y-1">
          <DropdownMenuItem asChild>
            <Link href="/support" className="flex items-center gap-3 px-3 py-3 text-[10px] font-black uppercase tracking-widest text-white/70 hover:text-white hover:bg-white/5 cursor-pointer rounded-lg transition-colors border-none focus:bg-white/5 focus:text-white outline-none">
              <LifeBuoy className="w-4 h-4" />
              Support
            </Link>
          </DropdownMenuItem>
          <DropdownMenuItem 
            onClick={handleLogout}
            className="flex items-center gap-3 px-3 py-3 text-[10px] font-black uppercase tracking-widest text-red-500/60 hover:text-red-500 hover:bg-red-500/5 cursor-pointer rounded-lg transition-colors border-none focus:bg-red-500/5 focus:text-red-500 outline-none"
          >
            <LogOut className="w-4 h-4" />
            Log out
          </DropdownMenuItem>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>

    <AddBalanceModal 
      isOpen={isAddBalanceOpen} 
      onClose={() => setIsAddBalanceOpen(false)} 
    />
    </>
  );
}
