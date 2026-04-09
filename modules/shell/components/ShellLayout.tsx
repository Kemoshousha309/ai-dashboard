"use client";

import { useEffect, useCallback } from "react";
import { toast } from "sonner";
import {
  ResizablePanelGroup,
  ResizablePanel,
  ResizableHandle,
} from "@/ui/resizable";
import { PanelLeftOpen, Monitor, Menu } from "lucide-react";
import { AISDKLogo } from "@/ui/icons";
import { useShellStore } from "@/modules/shell/store/useShellStore";
import { ChatPanel, DeployButton } from "@/modules/chat";
import { VncViewer } from "@/modules/vnc-viewer";
import { DebugPanel } from "@/modules/debug-panel";
import { ToolDetailPanel } from "@/modules/tool-details-panel";
import { SessionSidebar } from "./SessionSidebar";

export function ShellLayout() {
  const activeSessionId = useShellStore((s) => s.activeSessionId);
  const sidebarOpen = useShellStore((s) => s.sidebarOpen);
  const setSidebarOpen = useShellStore((s) => s.setSidebarOpen);
  const mobileVncOpen = useShellStore((s) => s.mobileVncOpen);
  const setMobileVncOpen = useShellStore((s) => s.setMobileVncOpen);
  const mobileSidebarOpen = useShellStore((s) => s.mobileSidebarOpen);
  const setMobileSidebarOpen = useShellStore((s) => s.setMobileSidebarOpen);
  const selectedToolCall = useShellStore((s) => s.selectedToolCall);
  const setSelectedToolCall = useShellStore((s) => s.setSelectedToolCall);

  const messages = useShellStore((s) => s.messages);
  const setMessages = useShellStore((s) => s.setMessages);
  const persistMessages = useShellStore((s) => s.persistMessages);
  const renameSession = useShellStore((s) => s.renameSession);
  const sessions = useShellStore((s) => s.sessions);
  const sandboxId = useShellStore((s) => s.sandboxId);

  // Initialize desktop
  useEffect(() => {
    useShellStore.getState().initDesktop().catch(() => {
      toast.error("Failed to initialize desktop");
    });
  }, []);

  // Initialize sessions
  useEffect(() => {
    useShellStore.getState().loadSessions();
  }, []);

  // Kill desktop on page close
  useEffect(() => {
    if (!sandboxId) return;
    const killDesktop = () => {
      if (!sandboxId) return;
      navigator.sendBeacon(
        `/api/kill-desktop?sandboxId=${encodeURIComponent(sandboxId)}`,
      );
    };
    const isIOS =
      /iPad|iPhone|iPod/.test(navigator.userAgent) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    const isSafari = /^((?!chrome|android).)*safari/i.test(
      navigator.userAgent,
    );

    if (isIOS || isSafari) {
      window.addEventListener("pagehide", killDesktop);
      return () => {
        window.removeEventListener("pagehide", killDesktop);
        killDesktop();
      };
    } else {
      window.addEventListener("beforeunload", killDesktop);
      return () => {
        window.removeEventListener("beforeunload", killDesktop);
        killDesktop();
      };
    }
  }, [sandboxId]);

  // Auto-save messages (debounced)
  useEffect(() => {
    if (!activeSessionId || messages.length === 0) return;
    const timeout = setTimeout(() => {
      persistMessages(activeSessionId, messages);
    }, 2000);
    return () => clearTimeout(timeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [messages, activeSessionId]);

  // Auto-name session from first user message
  useEffect(() => {
    if (!activeSessionId) return;
    const activeSession = sessions.find((s) => s.id === activeSessionId);
    if (
      activeSession &&
      messages.length >= 1 &&
      messages[0].role === "user" &&
      (activeSession.name.startsWith("Session ") || activeSession.name === "New Session")
    ) {
      const content = messages[0]?.content;
      if (content) {
        renameSession(
          activeSessionId,
          content.length > 40 ? content.slice(0, 40) + "..." : content,
        );
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [messages.length]);

  // Handle new session
  const handleNewSession = useCallback(() => {
    const { activeSessionId: currentId, messages: currentMessages } = useShellStore.getState();
    if (currentId && currentMessages.length > 0) {
      persistMessages(currentId, currentMessages);
    }
    useShellStore.getState().createSession();
    setMessages([]);
    setSelectedToolCall(null);
    useShellStore.getState().refreshDesktop();
  }, [persistMessages, setMessages, setSelectedToolCall]);

  if (!activeSessionId) {
    return (
      <div className="flex h-dvh items-center justify-center bg-white">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 rounded-full border-2 border-zinc-300 border-t-zinc-800 animate-spin" />
          <span className="text-sm text-zinc-500">Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-dvh relative">
      {/* Desktop Sidebar */}
      {sidebarOpen && (
        <div className="hidden md:block shrink-0">
          <SessionSidebar />
        </div>
      )}

      {/* Desktop Layout (md+) */}
      <div className="w-full hidden md:block flex-1">
        <ResizablePanelGroup direction="horizontal" className="h-full">
          <ResizablePanel
            defaultSize={40}
            minSize={25}
            className="flex flex-col border-r border-zinc-200"
          >
            {/* Chat header */}
            <div className="bg-white py-4 px-4 flex justify-between items-center border-b border-zinc-100">
              <div className="flex items-center gap-2">
                {!sidebarOpen && (
                  <button
                    onClick={() => setSidebarOpen(true)}
                    className="p-1.5 hover:bg-zinc-100 rounded-md transition-colors"
                    title="Open sessions"
                  >
                    <PanelLeftOpen size={18} className="text-zinc-500" />
                  </button>
                )}
                <AISDKLogo />
              </div>
              <DeployButton />
            </div>

            <ChatPanel />

            <DebugPanel />
          </ResizablePanel>

          <ResizableHandle withHandle />

          <ResizablePanel
            defaultSize={60}
            minSize={35}
            className="bg-black relative"
          >
            <VncViewer />
            <ToolDetailPanel />
          </ResizablePanel>
        </ResizablePanelGroup>
      </div>

      {/* Mobile Layout (<md) */}
      <div className="w-full md:hidden flex flex-col">
        <div className="bg-white py-3 px-4 flex items-center justify-between border-b border-zinc-100">
          <button
            onClick={() => setMobileSidebarOpen(true)}
            className="p-1.5 hover:bg-zinc-100 rounded-md transition-colors"
          >
            <Menu size={20} className="text-zinc-600" />
          </button>
          <AISDKLogo />
          <button
            onClick={() => setMobileVncOpen(true)}
            className="flex items-center gap-1.5 bg-zinc-900 text-white px-3 py-1.5 rounded-md text-xs font-medium hover:bg-zinc-800 transition-colors"
          >
            <Monitor size={14} />
            Desktop
          </button>
        </div>

        <ChatPanel />
      </div>

      {/* Mobile VNC Overlay */}
      {mobileVncOpen && (
        <div className="fixed inset-0 z-50 bg-black md:hidden">
          <VncViewer />
          <button
            onClick={() => setMobileVncOpen(false)}
            className="absolute top-3 left-3 bg-white/20 hover:bg-white/30 backdrop-blur-sm text-white px-3 py-1.5 rounded-md text-sm z-10 transition-colors"
          >
            Close
          </button>
        </div>
      )}

      {/* Mobile Sidebar Overlay */}
      {mobileSidebarOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
            onClick={() => setMobileSidebarOpen(false)}
          />
          <div className="absolute left-0 top-0 bottom-0 shadow-xl animate-in slide-in-from-left duration-200">
            <SessionSidebar />
          </div>
        </div>
      )}

      {/* Mobile Tool Detail (bottom sheet) */}
      {selectedToolCall && (
        <div className="fixed bottom-0 left-0 right-0 z-40 md:hidden">
          <div
            className="absolute inset-0 -top-screen bg-black/20"
            onClick={() => setSelectedToolCall(null)}
          />
          <div className="relative bg-white dark:bg-zinc-900 rounded-t-xl shadow-2xl max-h-[60vh] flex flex-col animate-in slide-in-from-bottom duration-200">
            <ToolDetailPanel />
          </div>
        </div>
      )}
    </div>
  );
}
