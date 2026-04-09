import { useRef, useMemo } from "react";
import { useShellStore } from "@/modules/shell/store/useShellStore";
import type {
  AgentEvent,
  EventCounts,
  AgentStatus,
  EventStatus,
  EventType,
} from "@/modules/shell/types";

interface EventTiming {
  startTime: number;
  endTime?: number;
}

type ToolArgs = Record<string, unknown>;

function buildEventFromTool(
  toolName: string,
  args: ToolArgs,
  state: string,
  result: unknown,
): Omit<AgentEvent, "id" | "toolCallId" | "timestamp" | "status" | "duration"> | null {
  if (toolName === "computer") {
    const action = args.action as string;
    switch (action) {
      case "screenshot": {
        const img =
          state === "result" &&
          result &&
          typeof result === "object" &&
          "type" in (result as Record<string, unknown>) &&
          (result as Record<string, unknown>).type === "image"
            ? ((result as Record<string, unknown>).data as string)
            : undefined;
        return { type: "screenshot", payload: { imageData: img } };
      }
      case "left_click":
      case "right_click":
      case "double_click":
        return {
          type: action as "left_click" | "right_click" | "double_click",
          payload: { coordinate: (args.coordinate as [number, number]) ?? [0, 0] },
        };
      case "mouse_move":
        return {
          type: "mouse_move",
          payload: { coordinate: (args.coordinate as [number, number]) ?? [0, 0] },
        };
      case "type":
        return { type: "type", payload: { text: (args.text as string) ?? "" } };
      case "key":
        return { type: "key", payload: { key: (args.text as string) ?? "" } };
      case "wait":
        return {
          type: "wait",
          payload: { seconds: (args.duration as number) ?? 0 },
        };
      case "scroll":
        return {
          type: "scroll",
          payload: {
            direction: (args.scroll_direction as string) ?? "",
            amount: (args.scroll_amount as number) ?? 0,
          },
        };
      case "left_click_drag":
        return {
          type: "left_click_drag",
          payload: {
            startCoordinate: (args.start_coordinate as [number, number]) ?? [0, 0],
            endCoordinate: (args.coordinate as [number, number]) ?? [0, 0],
          },
        };
      default:
        return null;
    }
  }

  if (toolName === "bash") {
    return {
      type: "bash",
      payload: {
        command: (args.command as string) ?? "",
        output: typeof result === "string" ? result : undefined,
      },
    };
  }

  return null;
}

export function useEventStore() {
  const messages = useShellStore((s) => s.messages);
  const chatStatus = useShellStore((s) => s.chatStatus);
  const timingsRef = useRef<Map<string, EventTiming>>(new Map());

  const events = useMemo(() => {
    const result: AgentEvent[] = [];

    for (const message of messages) {
      if (!message.parts) continue;
      for (const part of message.parts) {
        if (part.type !== "tool-invocation") continue;

        const { toolCallId, toolName, state, args } = part.toolInvocation;
        const toolResult =
          "result" in part.toolInvocation ? part.toolInvocation.result : undefined;

        if (!timingsRef.current.has(toolCallId)) {
          timingsRef.current.set(toolCallId, { startTime: Date.now() });
        }
        const timing = timingsRef.current.get(toolCallId)!;
        if (state === "result" && !timing.endTime) {
          timing.endTime = Date.now();
        }

        const status: EventStatus = state === "result" ? "complete" : "pending";
        const duration = timing.endTime
          ? timing.endTime - timing.startTime
          : null;

        const extracted = buildEventFromTool(
          toolName,
          args as ToolArgs,
          state,
          toolResult,
        );
        if (!extracted) continue;

        result.push({
          ...extracted,
          id: toolCallId,
          toolCallId,
          timestamp: timing.startTime,
          status,
          duration,
        } as AgentEvent);
      }
    }

    return result;
  }, [messages]);

  const counts = useMemo((): EventCounts => {
    const byType: Partial<Record<EventType, number>> = {};
    const byStatus: Partial<Record<EventStatus, number>> = {};

    for (const event of events) {
      byType[event.type] = (byType[event.type] ?? 0) + 1;
      byStatus[event.status] = (byStatus[event.status] ?? 0) + 1;
    }

    return { total: events.length, byType, byStatus };
  }, [events]);

  const agentStatus: AgentStatus = useMemo(() => {
    if (chatStatus === "ready") return "idle";
    if (events.some((e) => e.status === "pending")) return "executing";
    return "thinking";
  }, [chatStatus, events]);

  return { events, counts, agentStatus };
}
