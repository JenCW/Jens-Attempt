"use client";

import dynamic from "next/dynamic";

const LiveRates = dynamic(() => import("@/app/components/LiveRates"), {
  ssr: false,
  loading: () => <div className="h-48 flex items-center justify-center text-zinc-400">Loading rates...</div>,
});

export default LiveRates;
