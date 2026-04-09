"use client";

import { Plus, Trash2, MessageSquare, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useShellStore } from "@/modules/shell/store/useShellStore";

function relativeTime(ts: number): string {
  const diff = Date.now() - ts;
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export function SessionSidebar() {
  const sessions = useShellStore((s) => s.sessions);
  const activeSessionId = useShellStore((s) => s.activeSessionId);
  const createSession = useShellStore((s) => s.createSession);
  const switchSession = useShellStore((s) => s.switchSession);
  const deleteSession = useShellStore((s) => s.deleteSession);
  const setSidebarOpen = useShellStore((s) => s.setSidebarOpen);
  const setMobileSidebarOpen = useShellStore((s) => s.setMobileSidebarOpen);

  const handleNewSession = () => {
    createSession();
    useShellStore.getState().setMessages([]);
  };

  const handleSwitch = (id: string) => {
    const { activeSessionId: currentId, messages, persistMessages, getSessionMessages } =
      useShellStore.getState();
    if (currentId && messages.length > 0) {
      persistMessages(currentId, messages);
    }
    switchSession(id);
    const restored = getSessionMessages(id);
    useShellStore.getState().setMessages(restored);
    useShellStore.getState().setSelectedToolCall(null);
  };

  const handleClose = () => {
    setSidebarOpen(false);
    setMobileSidebarOpen(false);
  };

  return (
    <div className="flex flex-col h-full w-64 border-r border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900 shrink-0">
      <div className="flex items-center justify-between p-3 border-b border-zinc-200 dark:border-zinc-800">
        <span className="font-semibold text-sm text-zinc-700 dark:text-zinc-300">
          Sessions
        </span>
        <button
          onClick={handleClose}
          className="p-1 hover:bg-zinc-200 dark:hover:bg-zinc-700 rounded transition-colors"
        >
          <X className="w-4 h-4 text-zinc-500" />
        </button>
      </div>

      <div className="p-2">
        <button
          onClick={handleNewSession}
          className="flex items-center gap-2 w-full px-3 py-2 text-sm font-medium rounded-md bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 hover:bg-zinc-800 dark:hover:bg-zinc-200 transition-colors"
        >
          <Plus className="w-4 h-4" />
          New Chat
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-2 space-y-0.5">
        {sessions.map((session) => (
          <div
            key={session.id}
            className={cn(
              "group flex items-center gap-2 px-3 py-2.5 rounded-md cursor-pointer text-sm transition-colors",
              session.id === activeSessionId
                ? "bg-zinc-200 dark:bg-zinc-700 text-zinc-900 dark:text-zinc-100"
                : "text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800",
            )}
            onClick={() => handleSwitch(session.id)}
          >
            <MessageSquare className="w-4 h-4 shrink-0 opacity-60" />
            <div className="flex-1 min-w-0">
              <div className="truncate">{session.name}</div>
              <div className="text-xs text-zinc-400 dark:text-zinc-500">
                {relativeTime(session.updatedAt)}
              </div>
            </div>
            <button
              onClick={(e) => {
                e.stopPropagation();
                deleteSession(session.id);
              }}
              className="opacity-0 group-hover:opacity-100 p-1 hover:bg-zinc-300 dark:hover:bg-zinc-600 rounded transition-all"
            >
              <Trash2 className="w-3.5 h-3.5 text-zinc-400 hover:text-red-500" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
