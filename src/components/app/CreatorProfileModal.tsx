"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TrendingUp, BarChart3, Shield, Check } from "lucide-react";
import { followCreator, unfollowCreator } from "@/app/actions/followCreator";
import { useAuth } from "@/providers/AuthProvider";

interface Creator {
  name: string;
  avatar: string;
  level: string;
  winRate: string;
  last10: string[];
  followers: string;
  totalParlays: number;
  isFollowing?: boolean;
  userId?: string;
  isVerified?: boolean;
}

interface CreatorProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  creator: Creator | null;
  onViewProfile?: () => void;
}

export function CreatorProfileModal({ isOpen, onClose, creator, onViewProfile }: CreatorProfileModalProps) {
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  const [isFollowing, setIsFollowing] = useState(creator?.isFollowing ?? false);
  const [followersCount, setFollowersCount] = useState(parseInt(creator?.followers || "0"));
  const [isLoading, setIsLoading] = useState(false);

  // Update state when creator changes
  useEffect(() => {
    if (creator) {
      setIsFollowing(creator.isFollowing ?? false);
      setFollowersCount(parseInt(creator.followers || "0"));
    }
  }, [creator]);

  if (!creator) return null;

  const handleFollowClick = async () => {
    if (!isAuthenticated) {
      router.push("/auth");
      return;
    }

    if (!creator.userId) return;

    setIsLoading(true);
    const action = isFollowing ? unfollowCreator : followCreator;
    const result = await action(creator.userId);

    if (result.success) {
      setIsFollowing(!isFollowing);
      setFollowersCount((prev) => (isFollowing ? prev - 1 : prev + 1));
    }

    setIsLoading(false);
  };

  const handleViewFullProfile = () => {
    if (onViewProfile) {
      onViewProfile();
    }
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md bg-black border border-white/10 rounded-none p-0 overflow-hidden">
        <div className="flex flex-col">
          <div className="h-1 w-full bg-primary" />
          <div className="p-6">
            <DialogHeader className="mb-6">
              <div className="flex items-center gap-4">
                <div className="relative">
                  <Avatar className="w-16 h-16 rounded-none border border-white/20">
                    <AvatarImage src={typeof creator.avatar === 'string' && creator.avatar.startsWith('http') ? creator.avatar : undefined} />
                    <AvatarFallback className="bg-white/5 text-xl font-black rounded-none">
                      {typeof creator.avatar === 'string' && !creator.avatar.startsWith('http') ? creator.avatar : creator.name.substring(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                </div>
                  <div className="text-left">
                      <div className="flex items-center gap-2 mb-1">
                          <DialogTitle className="text-2xl font-black uppercase tracking-tight text-white">
                            {creator.name}
                          </DialogTitle>
                          {creator.isVerified && (
                            <div className="w-5 h-5 bg-primary rounded-full flex items-center justify-center">
                              <Check className="w-3 h-3 text-white stroke-[3]" />
                            </div>
                          )}
                        </div>
                      <div className="flex items-center gap-3">
                        <span className="text-sm font-black text-white/60 uppercase">
                          {followersCount.toLocaleString()} Followers
                        </span>
                      </div>
                  </div>
              </div>
            </DialogHeader>

              {/* Stats Grid */}
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="bg-white/5 border border-white/5 p-4">
                  <p className="text-[10px] font-black text-white uppercase tracking-widest mb-1">
                    OVERALL WINRATE
                  </p>
                  <div className="flex items-baseline gap-2">
                  <span
                    className={`text-2xl font-black ${
                      (() => {
                        const rate = parseInt(creator.winRate.replace("%", "")) || 0;
                        return rate >= 65 ? "text-green-500" : rate > 55 ? "text-yellow-500" : "text-white";
                      })()
                    }`}
                  >
                    {creator.winRate}
                  </span>
                  <TrendingUp className="w-4 h-4 text-muted-foreground/40" />
                </div>
                </div>
                <div className="bg-white/5 border border-white/5 p-4">
                  <p className="text-[10px] font-black text-white uppercase tracking-widest mb-1">
                    TOTAL POSTED PARLAYS
                  </p>
                  <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-black text-white">{creator.totalParlays}</span>
                  <BarChart3 className="w-4 h-4 text-muted-foreground/40" />
                </div>
              </div>
            </div>

              {/* Performance History */}
            <div className="mb-8">
              <div className="flex items-center justify-between mb-3">
                <p className="text-[10px] font-black text-white uppercase tracking-widest">
                  Last 10 Performance
                </p>
              </div>
              <div className="flex gap-1.5">
                {creator.last10.map((res, i) => (
                  <div
                    key={i}
                    className={`w-full h-8 flex items-center justify-center text-[10px] font-black border ${
                      res === "W"
                        ? "bg-green-500/10 border-green-500/30 text-green-500"
                        : "bg-red-500/10 border-red-500/30 text-red-500"
                    }`}
                  >
                    {res}
                  </div>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="grid grid-cols-2 gap-3 pt-6 border-t border-white/5">
              <Button
                variant="outline"
                className="rounded-none border-white/10 h-11 text-[10px] font-black uppercase tracking-widest hover:bg-white/5"
                onClick={handleFollowClick}
                disabled={isLoading}
              >
                {isFollowing ? "Unfollow" : "Follow Creator"}
              </Button>
              <Button 
                className="rounded-none bg-primary text-black h-11 text-[10px] font-black uppercase tracking-widest hover:bg-primary/90 glow-orange"
                onClick={handleViewFullProfile}
              >
                View Full Profile
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
