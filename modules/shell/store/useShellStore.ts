import { create } from "zustand";
import type { UIMessage } from "ai";
import type { ChatSession, ChatStatus, ToolCallInfo } from "@/modules/shell/types";
import {
  genId,
  loadSessions,
  saveSessions,
  loadMessages,
  saveMessages,
  deleteSessionMessages,
} from "@/modules/shell/api/sessions-storage";
import { getDesktopURL } from "@/modules/shell/lib/sandbox/utils";

interface DesktopSlice {
  sandboxId: string | null;
  streamUrl: string | null;
  isInitializing: boolean;
  initDesktop: () => Promise<void>;
  refreshDesktop: () => Promise<void>;
}

interface SessionSlice {
  sessions: ChatSession[];
  activeSessionId: string | null;
  sidebarOpen: boolean;
  mobileSidebarOpen: boolean;
  loadSessions: () => void;
  createSession: (name?: string) => void;
  switchSession: (id: string) => void;
  deleteSession: (id: string) => void;
  renameSession: (id: string, name: string) => void;
  persistMessages: (sessionId: string, messages: UIMessage[]) => void;
  getSessionMessages: (sessionId: string) => UIMessage[];
  setSidebarOpen: (open: boolean) => void;
  setMobileSidebarOpen: (open: boolean) => void;
}

interface UISlice {
  selectedToolCall: ToolCallInfo | null;
  debugOpen: boolean;
  mobileVncOpen: boolean;
  setSelectedToolCall: (tc: ToolCallInfo | null) => void;
  toggleSelectedToolCall: (tc: ToolCallInfo) => void;
  toggleDebug: () => void;
  setMobileVncOpen: (open: boolean) => void;
}

interface ChatSlice {
  messages: UIMessage[];
  chatStatus: ChatStatus;
  input: string;
  setMessages: (msgs: UIMessage[] | ((prev: UIMessage[]) => UIMessage[])) => void;
  setChatStatus: (status: ChatStatus) => void;
  setInput: (input: string) => void;
}

export type ShellStore = DesktopSlice & SessionSlice & UISlice & ChatSlice;

export const useShellStore = create<ShellStore>()((set, get) => ({
  // ── Desktop slice ──
  sandboxId: null,
  streamUrl: null,
  isInitializing: true,

  initDesktop: async () => {
    try {
      set({ isInitializing: true });
      const { streamUrl, id } = await getDesktopURL();
      set({ streamUrl, sandboxId: id });
    } catch (err) {
      console.error("Failed to initialize desktop:", err);
    } finally {
      set({ isInitializing: false });
    }
  },

  refreshDesktop: async () => {
    const { sandboxId } = get();
    try {
      set({ isInitializing: true });
      const { streamUrl: url, id } = await getDesktopURL(sandboxId || undefined);
      set({ streamUrl: url, sandboxId: id });
    } catch (err) {
      console.error("Failed to refresh desktop:", err);
    } finally {
      set({ isInitializing: false });
    }
  },

  // ── Session slice ──
  sessions: [],
  activeSessionId: null,
  sidebarOpen: false,
  mobileSidebarOpen: false,

  loadSessions: () => {
    const loaded = loadSessions();
    const first: ChatSession = {
      id: genId(),
      name: "New Session",
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    if (loaded.length > 0) {
      set({ sessions: [first, ...loaded], activeSessionId: first.id });
    } else {
      saveSessions([first]);
      set({ sessions: [first], activeSessionId: first.id });
    }
  },

  createSession: (name?: string) => {
    const { sessions } = get();
    const session: ChatSession = {
      id: genId(),
      name: name ?? `Session ${sessions.length + 1}`,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    const updated = [session, ...sessions];
    saveSessions(updated);
    set({ sessions: updated, activeSessionId: session.id });
  },

  switchSession: (id: string) => {
    set({ activeSessionId: id });
  },

  deleteSession: (id: string) => {
    const { sessions, activeSessionId } = get();
    const updated = sessions.filter((s) => s.id !== id);
    saveSessions(updated);
    deleteSessionMessages(id);

    if (activeSessionId === id) {
      if (updated.length > 0) {
        set({ sessions: updated, activeSessionId: updated[0].id });
      } else {
        const fresh: ChatSession = {
          id: genId(),
          name: "Session 1",
          createdAt: Date.now(),
          updatedAt: Date.now(),
        };
        saveSessions([fresh]);
        set({ sessions: [fresh], activeSessionId: fresh.id });
      }
    } else {
      set({ sessions: updated });
    }
  },

  renameSession: (id: string, name: string) => {
    const { sessions } = get();
    const updated = sessions.map((s) =>
      s.id === id ? { ...s, name, updatedAt: Date.now() } : s,
    );
    saveSessions(updated);
    set({ sessions: updated });
  },

  persistMessages: (sessionId: string, messages: UIMessage[]) => {
    saveMessages(sessionId, messages);
    const { sessions } = get();
    const updated = sessions.map((s) =>
      s.id === sessionId ? { ...s, updatedAt: Date.now() } : s,
    );
    saveSessions(updated);
    set({ sessions: updated });
  },

  getSessionMessages: (sessionId: string) => loadMessages(sessionId),

  setSidebarOpen: (open: boolean) => set({ sidebarOpen: open }),
  setMobileSidebarOpen: (open: boolean) => set({ mobileSidebarOpen: open }),

  // ── UI slice ──
  selectedToolCall: null,
  debugOpen: false,
  mobileVncOpen: false,

  setSelectedToolCall: (tc: ToolCallInfo | null) => set({ selectedToolCall: tc }),
  toggleSelectedToolCall: (tc: ToolCallInfo) => {
    const { selectedToolCall } = get();
    set({
      selectedToolCall:
        selectedToolCall?.toolCallId === tc.toolCallId ? null : tc,
    });
  },
  toggleDebug: () => set((s) => ({ debugOpen: !s.debugOpen })),
  setMobileVncOpen: (open: boolean) => set({ mobileVncOpen: open }),

  // ── Chat slice ──
  messages: [],
  chatStatus: "ready",
  input: "",

  setMessages: (msgs) => {
    if (typeof msgs === "function") {
      set((state) => ({ messages: msgs(state.messages) }));
    } else {
      set({ messages: msgs });
    }
  },
  setChatStatus: (status: ChatStatus) => set({ chatStatus: status }),
  setInput: (input: string) => set({ input }),
}));
