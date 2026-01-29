"use client";

import { motion } from "framer-motion";

interface FeedTabsProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export function FeedTabs({ activeTab, setActiveTab }: FeedTabsProps) {
  const tabs = [
    { id: "trending", label: "Trending" },
    { id: "unlocked", label: "Top Free" },
    { id: "creators", label: "Top Creators" },
  ];

  return (
    <div className="flex items-center justify-between border-b border-white/10">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => setActiveTab(tab.id)}
          className={`relative flex-1 py-4 text-[10px] font-black uppercase tracking-[0.15em] transition-all text-center ${
            activeTab === tab.id ? "text-white" : "text-muted-foreground/60 hover:text-white"
          }`}
        >
          {tab.label}
          {activeTab === tab.id && (
            <motion.div
              layoutId="activeTab"
              className="absolute bottom-[-1px] left-0 right-0 h-[2px] bg-primary z-10"
              transition={{ type: "spring", bounce: 0, duration: 0.4 }}
            />
          )}
        </button>
      ))}
    </div>
  );
}
