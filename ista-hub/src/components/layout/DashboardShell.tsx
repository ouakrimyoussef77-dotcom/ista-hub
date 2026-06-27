"use client";

import * as React from "react";
import Sidebar from "./Sidebar";
import Navbar from "./Navbar";
import dynamic from "next/dynamic";

const AssistantModal = dynamic(() => import("@/components/ai/AssistantModal"), { ssr: false });

export default function DashboardShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-dvh w-screen overflow-hidden bg-background text-foreground">
      <Sidebar />
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        <Navbar />
        <main className="relative flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 xl:p-10" aria-label="Tableau de bord">
          <div
            className="absolute inset-0 pointer-events-none opacity-[0.015] dark:opacity-[0.03]"
            style={{
              backgroundImage: "radial-gradient(circle, currentColor 1px, transparent 1px)",
              backgroundSize: "24px 24px",
            }}
          />
          <div className="relative mx-auto w-full max-w-[1440px] animate-fade-in-up">
            {children}
          </div>
        </main>
      </div>
      <AssistantModal />
    </div>
  );
}
