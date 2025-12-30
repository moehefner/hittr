"use client";

import { motion } from "framer-motion";

interface FeedTabsProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export function FeedTabs({ activeTab, setActiveTab }: FeedTabsProps) {
  const tabs = [
    { id: "top", label: "Top Today" },
    { id: "community", label: "Community" },
    { id: "trusted", label: "Trusted" },
  ];

  return (
    <div className="flex items-center gap-0 border-b border-white/10 overflow-x-auto no-scrollbar">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => setActiveTab(tab.id)}
            className={`relative px-8 py-4 text-[10px] font-black uppercase tracking-[0.2em] transition-all whitespace-nowrap ${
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
