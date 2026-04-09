"use client";

import { ChevronDown, ChevronUp, Activity } from "lucide-react";
import { cn } from "@/lib/utils";
import { useShellStore } from "@/modules/shell/store/useShellStore";
import { useEventStore } from "@/modules/debug-panel/hooks/useEventStore";
import type { AgentStatus } from "@/modules/shell/types";

const STATUS_COLORS: Record<AgentStatus, string> = {
  idle: "bg-zinc-400",
  thinking: "bg-amber-400 animate-pulse",
  executing: "bg-blue-500 animate-pulse",
};

function formatDuration(ms: number | null): string {
  if (ms === null) return "...";
  if (ms < 1000) return `${ms}ms`;
  return `${(ms / 1000).toFixed(1)}s`;
}

function formatTime(ts: number): string {
  return new Date(ts).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

export function DebugPanel() {
  const debugOpen = useShellStore((s) => s.debugOpen);
  const toggleDebug = useShellStore((s) => s.toggleDebug);
  const { events, counts, agentStatus } = useEventStore();

  return (
    <div className="border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 shrink-0">
      <button
        onClick={toggleDebug}
        className="w-full flex items-center justify-between px-4 py-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors text-sm"
      >
        <div className="flex items-center gap-2">
          <Activity className="w-3.5 h-3.5 text-zinc-500" />
          <span className="font-medium text-zinc-600 dark:text-zinc-400">
            Debug
          </span>
          {counts.total > 0 && (
            <span className="bg-zinc-200 dark:bg-zinc-700 text-zinc-600 dark:text-zinc-300 text-xs px-1.5 py-0.5 rounded-full">
              {counts.total}
            </span>
          )}
          <div className="flex items-center gap-1 ml-2">
            <div className={cn("w-2 h-2 rounded-full", STATUS_COLORS[agentStatus])} />
            <span className="text-xs text-zinc-400 capitalize">{agentStatus}</span>
          </div>
        </div>
        {debugOpen ? (
          <ChevronDown className="w-4 h-4 text-zinc-400" />
        ) : (
          <ChevronUp className="w-4 h-4 text-zinc-400" />
        )}
      </button>

      {debugOpen && (
        <div className="px-4 pb-3 space-y-3 max-h-52 overflow-y-auto">
          {counts.total > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {Object.entries(counts.byType).map(([type, count]) => (
                <span
                  key={type}
                  className="bg-zinc-200 dark:bg-zinc-700 text-zinc-600 dark:text-zinc-300 text-xs px-2 py-0.5 rounded-full"
                >
                  {type}: {count}
                </span>
              ))}
            </div>
          )}

          {events.length > 0 ? (
            <div className="space-y-1">
              {events.map((event) => (
                <div
                  key={event.id}
                  className="flex items-center gap-2 text-xs py-1 px-2 rounded hover:bg-zinc-100 dark:hover:bg-zinc-800"
                >
                  <div
                    className={cn(
                      "w-1.5 h-1.5 rounded-full shrink-0",
                      event.status === "complete"
                        ? "bg-green-500"
                        : event.status === "error"
                          ? "bg-red-500"
                          : "bg-amber-400 animate-pulse",
                    )}
                  />
                  <span className="text-zinc-400 font-mono shrink-0">
                    {formatTime(event.timestamp)}
                  </span>
                  <span className="font-medium text-zinc-600 dark:text-zinc-300 truncate">
                    {event.type}
                  </span>
                  <span className="text-zinc-400 ml-auto shrink-0">
                    {formatDuration(event.duration)}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-xs text-zinc-400 text-center py-2">
              No events yet
            </div>
          )}
        </div>
      )}
    </div>
  );
}
