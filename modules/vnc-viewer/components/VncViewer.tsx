"use client";

import { memo } from "react";
import { Button } from "@/ui/button";
import { useShellStore } from "@/modules/shell/store/useShellStore";

const PureVncViewer = () => {
  const streamUrl = useShellStore((s) => s.streamUrl);
  const isInitializing = useShellStore((s) => s.isInitializing);
  const refreshDesktop = useShellStore((s) => s.refreshDesktop);

  if (!streamUrl) {
    return (
      <div className="flex items-center justify-center h-full bg-zinc-900 text-white">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 rounded-full border-2 border-zinc-500 border-t-white animate-spin" />
          <span className="text-sm text-zinc-400">
            {isInitializing ? "Initializing desktop..." : "Loading stream..."}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full bg-black">
      <iframe
        src={streamUrl}
        className="w-full h-full"
        style={{ transformOrigin: "center", width: "100%", height: "100%" }}
        allow="autoplay"
      />
      <Button
        onClick={refreshDesktop}
        className="absolute top-2 right-2 bg-black/50 hover:bg-black/70 text-white px-3 py-1 rounded text-sm z-10"
        disabled={isInitializing}
      >
        {isInitializing ? "Creating desktop..." : "New desktop"}
      </Button>
    </div>
  );
};

export const VncViewer = memo(PureVncViewer);
