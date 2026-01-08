// src/app/app/AppPageClient.tsx
"use client";

import { useState } from "react";
import { AppHeader } from "@/components/app/AppHeader";
import { AppFeed } from "@/components/app/AppFeed";
import { SportFilter } from "@/components/app/SportFilter";
import { FeedTabs } from "@/components/app/FeedTabs";
import { motion } from "framer-motion";

export default function AppPageClient() {
  const [activeTab, setActiveTab] = useState("top");
  const [activeSport, setActiveSport] = useState("all");

  return (
    <main className="min-h-screen hero-gradient text-white selection:bg-primary/20 pb-20">
      <AppHeader />

      <div className="container mx-auto px-4 max-w-2xl">
        <div className="sticky top-[64px] z-30 bg-black/40 backdrop-blur-xl pt-4 space-y-0 border-b border-white/5">
          <FeedTabs activeTab={activeTab} setActiveTab={setActiveTab} />
          <div className="py-4">
            <SportFilter
              activeSport={activeSport}
              setActiveSport={setActiveSport}
            />
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-8"
        >
          <AppFeed activeTab={activeTab} activeSport={activeSport} />
        </motion.div>
      </div>
    </main>
  );
}
