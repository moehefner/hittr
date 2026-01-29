// src/app/app/AppPageClient.tsx
"use client";

import { useState } from "react";
import Link from "next/link";
import { AppFeed } from "@/components/app/AppFeed";
import { SportFilter } from "@/components/app/SportFilter";
import { FeedTabs } from "@/components/app/FeedTabs";
import { motion } from "framer-motion";

export default function AppPageClient() {
  const [activeTab, setActiveTab] = useState("trending");
  const [activeSport, setActiveSport] = useState("all");

  return (
    <main className="min-h-screen hero-gradient text-white selection:bg-primary/20 pb-20">

      <div className="container mx-auto px-4 max-w-2xl">
        <div className="sticky top-[64px] z-30 bg-black/40 backdrop-blur-xl pt-4 space-y-0">
          <div className="flex items-center justify-center mb-4">
            <Link href="/" className="text-2xl font-black tracking-tighter text-white flex items-center gap-1">
              HITTR<span className="text-primary">.</span>
            </Link>
          </div>
          <FeedTabs activeTab={activeTab} setActiveTab={setActiveTab} />
          <SportFilter
            activeSport={activeSport}
            setActiveSport={setActiveSport}
          />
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
