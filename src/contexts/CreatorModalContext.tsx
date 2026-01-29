"use client";

import { createContext, useContext, useState, ReactNode } from "react";
import { getCreatorPreview } from "@/app/actions/getCreatorPreview";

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

interface CreatorModalContextType {
  selectedCreator: Creator | null;
  selectedCreatorUsername: string | null;
  openCreatorModal: (username: string) => Promise<void>;
  closeCreatorModal: () => void;
}

const CreatorModalContext = createContext<CreatorModalContextType | undefined>(undefined);

export function CreatorModalProvider({ children }: { children: ReactNode }) {
  const [selectedCreator, setSelectedCreator] = useState<Creator | null>(null);
  const [selectedCreatorUsername, setSelectedCreatorUsername] = useState<string | null>(null);

  const openCreatorModal = async (username: string) => {
    // Clear previous creator data first
    setSelectedCreator(null);
    setSelectedCreatorUsername(username);

    // Fetch creator preview data BEFORE setting creator (ensures modal opens with data)
    try {
      const preview = await getCreatorPreview(username);
      if (preview) {
        // Map fields directly from getCreatorPreview - no fallback defaults
        setSelectedCreator({
          name: preview.username,
          avatar: preview.avatarUrl,
          level: "1",
          winRate: preview.winRateLifetime,
          last10: preview.last10Results,
          followers: preview.followersCount.toString(),
          totalParlays: preview.totalParlays,
          isFollowing: preview.isFollowing,
          userId: preview.userId,
          isVerified: preview.isVerified,
        });
      } else {
        // If creator not found, don't set creator (modal won't open)
        setSelectedCreator(null);
      }
    } catch (error) {
      console.error("Error fetching creator preview:", error);
      // On error, don't set creator (modal won't open)
      setSelectedCreator(null);
    }
  };

  const closeCreatorModal = () => {
    setSelectedCreator(null);
    setSelectedCreatorUsername(null);
  };

  return (
    <CreatorModalContext.Provider
      value={{
        selectedCreator,
        selectedCreatorUsername,
        openCreatorModal,
        closeCreatorModal,
      }}
    >
      {children}
    </CreatorModalContext.Provider>
  );
}

export function useCreatorModal() {
  const context = useContext(CreatorModalContext);
  if (!context) {
    throw new Error("useCreatorModal must be used within CreatorModalProvider");
  }
  return context;
}
