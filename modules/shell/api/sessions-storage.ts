import type { UIMessage } from "ai";
import type { ChatSession } from "@/modules/shell/types";

const STORAGE_KEY = "ai-sdk-cua-sessions";
const MSG_PREFIX = "ai-sdk-cua-msg-";

export function genId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function loadSessions(): ChatSession[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as ChatSession[]) : [];
  } catch {
    return [];
  }
}

export function saveSessions(sessions: ChatSession[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
}

export function loadMessages(sessionId: string): UIMessage[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(MSG_PREFIX + sessionId);
    return raw ? (JSON.parse(raw) as UIMessage[]) : [];
  } catch {
    return [];
  }
}

export function saveMessages(sessionId: string, messages: UIMessage[]) {
  const stripped = messages.map((msg) => ({
    ...msg,
    parts: msg.parts?.map((part) => {
      if (
        part.type === "tool-invocation" &&
        "result" in part.toolInvocation &&
        part.toolInvocation.result &&
        typeof part.toolInvocation.result === "object" &&
        "type" in (part.toolInvocation.result as Record<string, unknown>) &&
        (part.toolInvocation.result as Record<string, unknown>).type === "image"
      ) {
        return {
          ...part,
          toolInvocation: {
            ...part.toolInvocation,
            result: { type: "text", text: "[Screenshot captured]" },
          },
        };
      }
      return part;
    }),
  }));
  try {
    localStorage.setItem(MSG_PREFIX + sessionId, JSON.stringify(stripped));
  } catch {
    console.warn("localStorage full, unable to save messages");
  }
}

export function deleteSessionMessages(sessionId: string) {
  localStorage.removeItem(MSG_PREFIX + sessionId);
}
