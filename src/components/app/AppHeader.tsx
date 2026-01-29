"use client";

import { Search, Bell, LogOut, User, Plus, ChevronDown, Sparkles, Info, FileText, Shield, Check, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import Link from "next/link";
import { useState, useEffect, useRef } from "react";
import { useAuth } from "@/providers/AuthProvider";
import { getCreatorStatus } from "@/app/actions/getCreatorStatus";
import { getNotifications } from "@/app/actions/getNotifications";
import { markNotificationRead } from "@/app/actions/markNotificationRead";
import { searchCreators, type CreatorSearchResult } from "@/app/actions/searchCreators";
import { formatDistanceToNow } from "date-fns";
import { useRouter } from "next/navigation";
import { HeaderDropdown } from "./HeaderDropdown";
import { supabaseBrowserClient } from "@/lib/supabase/client";
import { useCreatorModal } from "@/contexts/CreatorModalContext";

interface Notification {
  id: string;
  type: string;
  title: string;
  body: string | null;
  is_read: boolean;
  created_at: string;
}

export function AppHeader({ balance }: { balance?: number }) {
  const router = useRouter();
  const { user, isAuthenticated } = useAuth();
  
  // Get creator modal context (will throw if not in provider, but we're always in provider)
  const { openCreatorModal } = useCreatorModal();
  
  const [isCreator, setIsCreator] = useState<boolean | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  
  // Search state
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<CreatorSearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const searchWrapperRef = useRef<HTMLDivElement>(null);

  // Search debouncing - fixed to not depend on isSearchOpen/isSearching
  useEffect(() => {
    // Clear any existing timeout
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    // Only run search when input is focused
    if (!isSearchFocused) {
      return;
    }

    // Show default creators when input is focused and empty
    if (searchQuery.trim().length === 0) {
      setIsSearching(true);
      setIsSearchOpen(true);
      
      searchTimeoutRef.current = setTimeout(async () => {
        try {
          const results = await searchCreators("");
          setSearchResults(results);
        } catch (error) {
          setSearchResults([]);
        } finally {
          setIsSearching(false);
        }
      }, 100);
      return;
    }

    // Require at least 2 characters for filtered search
    if (searchQuery.trim().length < 2) {
      setSearchResults([]);
      setIsSearching(false);
      return;
    }

    setIsSearching(true);
    setIsSearchOpen(true);

    searchTimeoutRef.current = setTimeout(async () => {
      try {
        const results = await searchCreators(searchQuery);
        setSearchResults(results);
      } catch (error) {
        setSearchResults([]);
      } finally {
        setIsSearching(false);
      }
    }, 300);

    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, [searchQuery, isSearchFocused]);

  // Close search dropdown on outside click - using click instead of mousedown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      // Check if click is on a search result button - if so, don't close
      const target = event.target as HTMLElement;
      if (target.closest('button[data-search-result]')) {
        return;
      }

      if (searchWrapperRef.current && !searchWrapperRef.current.contains(target)) {
        setIsSearchOpen(false);
        setIsSearchFocused(false);
      }
    };

    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, []);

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
        setIsCreator(false);
      } finally {
        setIsLoading(false);
      }
    };

    checkCreatorStatus();
  }, [user, isAuthenticated]);

  useEffect(() => {
    const fetchNotifications = async () => {
      if (!isAuthenticated || !user) {
        setNotifications([]);
        setUnreadCount(0);
        return;
      }

      try {
        const data = await getNotifications();
        setNotifications(data.notifications);
        setUnreadCount(data.unreadCount);
      } catch (error) {
        console.error("Error fetching notifications:", error);
      }
    };

    fetchNotifications();

    // Refresh notifications every 30 seconds
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, [isAuthenticated, user, isNotificationsOpen]);

  const handleNotificationClick = async (notification: Notification) => {
    if (!notification.is_read) {
      try {
        await markNotificationRead(notification.id);
        setNotifications((prev) =>
          prev.map((n) =>
            n.id === notification.id ? { ...n, is_read: true } : n
          )
        );
        setUnreadCount((prev) => Math.max(0, prev - 1));
      } catch (error) {
        // Silent fail - mark as read is non-critical
      }
    }
  };

  const handleCreatorClick = async (username: string) => {
    // Open creator profile modal
    await openCreatorModal(username);
  };

  const handleLogout = async () => {
    await supabaseBrowserClient.auth.signOut();
    window.location.href = "/auth";
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-white/5 bg-black/60 backdrop-blur-xl" ref={searchWrapperRef}>
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        {/* Left Side: Logo & Socials */}
        <div className="flex items-center gap-4 flex-1">
          <Link href="/" className="text-2xl font-black tracking-tighter text-white shrink-0 flex items-center gap-1">
            HITTR<span className="text-primary">.</span>
          </Link>
          <a href="https://discord.com" target="_blank" rel="noopener noreferrer" className="text-white/60 hover:text-white transition-colors">
            <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
              <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z"/>
            </svg>
          </a>
          <a href="https://x.com" target="_blank" rel="noopener noreferrer" className="text-white/60 hover:text-white transition-colors">
            <svg className="w-6 h-6" viewBox="0 0 24 24" fill="currentColor">
              <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
            </svg>
          </a>
        </div>

        {/* Center: Search Bar */}
        <div className="hidden sm:flex items-center justify-center flex-1">
          <div className="relative w-full max-w-md group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20 group-focus-within:text-primary transition-colors pointer-events-none z-10" />
            <Input 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => {
                setIsSearchFocused(true);
                setIsSearchOpen(true);
              }}
              onBlur={() => {
                // Delay to allow click on results
                setTimeout(() => {
                  setIsSearchFocused(false);
                }, 200);
              }}
              placeholder="SEARCH CREATORS...." 
              className="w-full pl-10 bg-white/[0.03] border-white/5 focus:border-primary/50 transition-all rounded-full h-9 text-[10px] font-bold uppercase tracking-widest placeholder:text-white/20"
            />
            
            {/* Search Results Dropdown */}
            {isSearchOpen && (
              <div className="absolute top-full left-0 right-0 mt-2 bg-zinc-950 border border-white/10 rounded-2xl shadow-2xl overflow-hidden z-50 max-h-[400px] overflow-y-auto">
                {isSearching ? (
                  <div className="p-6 flex items-center justify-center">
                    <Loader2 className="w-5 h-5 animate-spin text-primary" />
                  </div>
                ) : searchQuery.trim().length >= 2 && searchResults.length === 0 ? (
                  <div className="p-4 text-center">
                    <p className="text-sm text-white/40 font-black uppercase tracking-widest">No creators found</p>
                  </div>
                ) : searchResults.length > 0 ? (
                  <div className="py-2">
                    {searchResults.map((creator) => {
                      const avatarInitials = creator.username.substring(0, 2).toUpperCase();
                      return (
                        <button
                          key={creator.id}
                          data-search-result
                          onClick={async (e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            if (creator.username) {
                              await handleCreatorClick(creator.username);
                            }
                            setIsSearchOpen(false);
                            setSearchQuery("");
                            setSearchResults([]);
                          }}
                          className="w-full flex items-center gap-3 px-4 py-3 hover:bg-white/5 transition-colors cursor-pointer group text-left"
                        >
                          <Avatar className="w-10 h-10 rounded-none border border-white/10 bg-zinc-900">
                            <AvatarImage src={creator.avatar_url || undefined} />
                            <AvatarFallback className="bg-zinc-900 text-sm font-black uppercase tracking-tighter text-white/80">
                              {avatarInitials}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-black text-white uppercase tracking-tight group-hover:text-primary transition-colors truncate">
                                {creator.username}
                              </span>
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                ) : searchQuery.trim().length >= 2 ? (
                  <div className="p-6 text-center">
                    <p className="text-sm text-white/40 font-black uppercase tracking-widest">No creators found</p>
                  </div>
                ) : null}
              </div>
            )}
          </div>
        </div>

        {/* Right Side: Actions */}
        <div className="flex items-center justify-end gap-3 flex-1">
            {isAuthenticated ? (
              <>
                <HeaderDropdown balance={balance} />
                <Popover open={isNotificationsOpen} onOpenChange={setIsNotificationsOpen}>
                  <PopoverTrigger asChild>
                    <button className="p-2 text-white/40 hover:text-white transition-colors relative">
                      <Bell className="w-4 h-4" />
                      {unreadCount > 0 && (
                        <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-primary rounded-full" />
                      )}
                    </button>
                  </PopoverTrigger>
                  <PopoverContent 
                    className="w-80 sm:w-96 bg-zinc-950 border-white/10 p-0 rounded-none"
                    align="center"
                  >
                    <div className="p-4 border-b border-white/10">
                      <h3 className="text-sm font-black uppercase tracking-widest text-white">Notifications</h3>
                    </div>
                    <div className="max-h-[400px] overflow-y-auto">
                      {notifications.length === 0 ? (
                        <div className="p-12 text-center">
                          <Bell className="w-8 h-8 text-white/20 mx-auto mb-3" />
                          <p className="text-sm text-white/40 font-black uppercase tracking-widest">No notifications yet</p>
                          <p className="text-xs text-white/20 font-bold uppercase tracking-widest mt-2">You'll see updates here</p>
                        </div>
                      ) : (
                        <div className="divide-y divide-white/5">
                          {notifications.map((notification) => (
                            <button
                              key={notification.id}
                              onClick={() => handleNotificationClick(notification)}
                              className={`w-full p-4 text-left hover:bg-white/5 transition-colors ${
                                !notification.is_read ? "bg-primary/5 border-l-2 border-l-primary" : ""
                              }`}
                            >
                              <div className="flex items-start justify-between gap-3">
                                <div className="flex-1 min-w-0">
                                  <p className={`text-xs font-black uppercase tracking-widest mb-1.5 ${
                                    !notification.is_read ? "text-white" : "text-white/60"
                                  }`}>
                                    {notification.title}
                                  </p>
                                  {notification.body && (
                                    <p className="text-[10px] text-white/50 font-bold uppercase tracking-widest leading-relaxed mb-2">
                                      {notification.body}
                                    </p>
                                  )}
                                  <p className="text-[9px] text-white/30 font-black uppercase tracking-widest">
                                    {formatDistanceToNow(new Date(notification.created_at), { addSuffix: true })}
                                  </p>
                                </div>
                                {!notification.is_read && (
                                  <div className="w-2 h-2 bg-primary rounded-full shrink-0 mt-1.5 animate-pulse" />
                                )}
                              </div>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </PopoverContent>
                </Popover>
                {!isLoading && isCreator && (
                  <Link href="/post">
                    <Button className="h-9 px-5 bg-primary text-black font-black uppercase text-[10px] tracking-widest rounded-full hover:bg-primary/90 flex items-center gap-2">
                      <Plus className="w-3.5 h-3.5 stroke-[4]" /> Post
                    </Button>
                  </Link>
                )}
              </>
            ) : (
              <>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button className="h-9 px-5 bg-white/10 text-primary font-black uppercase text-[10px] tracking-widest rounded-full hover:bg-white/20 flex items-center gap-2">
                      Info <ChevronDown className="w-3.5 h-3.5" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent 
                    align="end" 
                    sideOffset={12}
                    className="w-72 bg-[#0A0A0A] border-white/10 rounded-xl p-2 shadow-2xl animate-in fade-in zoom-in-95 duration-200"
                  >
                    <div className="space-y-1">
                      <DropdownMenuItem asChild>
                        <Link href="/creatorinfo" className="flex items-center gap-3 px-3 py-3 text-[10px] font-black uppercase tracking-widest text-white/70 hover:text-white hover:bg-white/5 cursor-pointer rounded-lg transition-colors border-none focus:bg-white/5 focus:text-white outline-none">
                          <Sparkles className="w-4 h-4" />
                          Become a Creator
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
                          Terms
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild>
                        <Link href="/privacy" className="flex items-center gap-3 px-3 py-3 text-[10px] font-black uppercase tracking-widest text-white/70 hover:text-white hover:bg-white/5 cursor-pointer rounded-lg transition-colors border-none focus:bg-white/5 focus:text-white outline-none">
                          <Shield className="w-4 h-4" />
                          Privacy
                        </Link>
                      </DropdownMenuItem>
                    </div>
                  </DropdownMenuContent>
                </DropdownMenu>
                <Link href="/auth">
                  <Button className="h-9 px-5 bg-primary text-black font-black uppercase text-[10px] tracking-widest rounded-full hover:bg-primary/90">
                    Sign Up/In
                  </Button>
                </Link>
              </>
            )}
          </div>
      </div>
      
      {/* Mobile Search - Visible only on small screens */}
      <div className="px-4 pb-3 sm:hidden">
        <div className="relative group">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20 group-focus-within:text-primary transition-colors pointer-events-none z-10" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onFocus={() => {
              setIsSearchFocused(true);
              setIsSearchOpen(true);
            }}
            onBlur={() => {
              // Delay to allow click on results
              setTimeout(() => {
                setIsSearchFocused(false);
              }, 200);
            }}
            placeholder="SEARCH CREATORS...."
            className="pl-10 bg-white/5 border-white/10 rounded-none h-9 text-[10px] font-black uppercase tracking-widest placeholder:text-white/20"
          />
          
          {/* Mobile Search Results Dropdown */}
          {isSearchOpen && (
            <div className="absolute top-full left-0 right-0 mt-2 bg-zinc-950 border border-white/10 rounded-2xl shadow-2xl overflow-hidden z-50 max-h-[400px] overflow-y-auto">
              {isSearching ? (
                <div className="p-6 flex items-center justify-center">
                  <Loader2 className="w-5 h-5 animate-spin text-primary" />
                </div>
              ) : searchResults.length > 0 ? (
                <div className="py-2">
                  {searchResults.map((creator) => {
                    const avatarInitials = creator.username.substring(0, 2).toUpperCase();
                    return (
                      <button
                        key={creator.id}
                        data-search-result
                        onClick={async (e) => {
                          e.preventDefault();
                          await handleCreatorClick(creator.username);
                          setIsSearchOpen(false);
                          setSearchQuery("");
                          setSearchResults([]);
                        }}
                        className="w-full flex items-center gap-3 px-4 py-3 hover:bg-white/5 transition-colors cursor-pointer group text-left"
                      >
                        <Avatar className="w-10 h-10 rounded-none border border-white/10 bg-zinc-900">
                          <AvatarImage src={creator.avatar_url || undefined} />
                          <AvatarFallback className="bg-zinc-900 text-sm font-black uppercase tracking-tighter text-white/80">
                            {avatarInitials}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-black text-white uppercase tracking-tight group-hover:text-primary transition-colors truncate">
                                {creator.username}
                              </span>
                            </div>
                          </div>
                        </button>
                    );
                  })}
                </div>
              ) : searchQuery.trim().length >= 2 ? (
                <div className="p-6 text-center">
                  <p className="text-sm text-white/40 font-black uppercase tracking-widest">No creators found</p>
                </div>
              ) : null}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
