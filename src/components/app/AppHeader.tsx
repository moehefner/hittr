"use client";

import { Search, Bell, LogOut, User, Plus } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useState, useEffect } from "react";
import { useAuth } from "@/providers/AuthProvider";
import { getCreatorStatus } from "@/app/actions/getCreatorStatus";

export function AppHeader() {
  const { user, isAuthenticated } = useAuth();
  const [isCreator, setIsCreator] = useState<boolean | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const checkCreatorStatus = async () => {
      if (!isAuthenticated || !user) {
        setIsCreator(false);
        setIsLoading(false);
        return;
      }

      try {
        const status = await getCreatorStatus();
        setIsCreator(status.isCreator);
      } catch (error) {
        console.error("Error checking creator status:", error);
        setIsCreator(false);
      } finally {
        setIsLoading(false);
      }
    };

    checkCreatorStatus();
  }, [user, isAuthenticated]);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-white/10 bg-background/95 backdrop-blur-md">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between gap-6">
        <Link href="/" className="text-xl font-black tracking-tighter text-white shrink-0 flex items-center gap-1">
          HITTR<span className="text-primary">.</span>
        </Link>
        
        <div className="flex-grow max-w-lg relative hidden sm:block">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground/60" />
          <Input 
            placeholder="SEARCH TERMINAL..." 
            className="pl-11 bg-white/5 border-white/10 focus:border-primary/50 transition-all rounded-none h-11 text-[10px] font-black uppercase tracking-widest placeholder:text-muted-foreground/30"
          />
        </div>

        <div className="flex items-center gap-4">
            {!isLoading && isAuthenticated && (
              <>
                {isCreator ? (
                  <Link href="/post">
                    <Button className="h-10 px-6 bg-primary text-black font-black uppercase text-[10px] tracking-[0.2em] rounded-none hover:bg-primary/90 flex items-center gap-2">
                      <Plus className="w-3.5 h-3.5 stroke-[4]" /> Post
                    </Button>
                  </Link>
                ) : (
                  <Link href="/creator/subscribe">
                    <Button className="h-10 px-6 bg-primary/10 text-primary border border-primary/20 font-black uppercase text-[10px] tracking-[0.2em] rounded-none hover:bg-primary/20 flex items-center gap-2">
                      Become Creator
                    </Button>
                  </Link>
                )}
              </>
            )}
          
            <button className="p-2 text-muted-foreground hover:text-white transition-colors relative border border-white/10 bg-white/5 hover:bg-white/10">
              <Bell className="w-4 h-4" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-primary rounded-none border border-background" />
            </button>
            
            {isAuthenticated ? (
              <div className="flex items-center gap-4">
                <Link href="/account" className="flex items-center gap-3 pl-2 group">
                  <Avatar className="w-9 h-9 border border-white/20 rounded-none cursor-pointer group-hover:border-primary transition-all">
                    <AvatarImage src="" />
                    <AvatarFallback className="bg-white/5 text-[10px] font-black rounded-none">
                      {user?.email?.charAt(0).toUpperCase() || "U"}
                    </AvatarFallback>
                  </Avatar>
                </Link>
              </div>
            ) : (
              <Link href="/auth">
                <Button className="h-10 px-6 bg-primary text-black font-black uppercase text-[10px] tracking-[0.2em] rounded-none hover:bg-primary/90">
                  Sign In
                </Button>
              </Link>
            )}
          </div>
      </div>
      
      {/* Mobile Search - Visible only on small screens */}
      <div className="px-4 pb-3 sm:hidden">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground/60" />
          <Input 
            placeholder="SEARCH..." 
            className="pl-10 bg-white/5 border-white/10 rounded-none h-9 text-[10px] font-black uppercase tracking-widest"
          />
        </div>
      </div>
    </header>
  );
}
