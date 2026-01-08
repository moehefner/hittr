export const dynamic = "force-dynamic";

import React from "react";
import { OutcomeModalWrapper } from "@/components/app/OutcomeModalWrapper";

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      {children}
      <OutcomeModalWrapper />
    </>
  );
}
