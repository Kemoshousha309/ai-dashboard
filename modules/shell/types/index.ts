export type EventStatus = "pending" | "complete" | "error";
export type AgentStatus = "idle" | "thinking" | "executing";
export type ChatStatus = "error" | "submitted" | "streaming" | "ready";

interface BaseEvent {
  id: string;
  toolCallId: string;
  timestamp: number;
  status: EventStatus;
  duration: number | null;
}

export interface ScreenshotEvent extends BaseEvent {
  type: "screenshot";
  payload: { imageData?: string };
}

export interface ClickEvent extends BaseEvent {
  type: "left_click" | "right_click" | "double_click";
  payload: { coordinate: [number, number] };
}

export interface MouseMoveEvent extends BaseEvent {
  type: "mouse_move";
  payload: { coordinate: [number, number] };
}

export interface TypeEvent extends BaseEvent {
  type: "type";
  payload: { text: string };
}

export interface KeyEvent extends BaseEvent {
  type: "key";
  payload: { key: string };
}

export interface WaitEvent extends BaseEvent {
  type: "wait";
  payload: { seconds: number };
}

export interface ScrollEvent extends BaseEvent {
  type: "scroll";
  payload: { direction: string; amount: number };
}

export interface DragEvent extends BaseEvent {
  type: "left_click_drag";
  payload: {
    startCoordinate: [number, number];
    endCoordinate: [number, number];
  };
}

export interface BashEvent extends BaseEvent {
  type: "bash";
  payload: { command: string; output?: string };
}

export type AgentEvent =
  | ScreenshotEvent
  | ClickEvent
  | MouseMoveEvent
  | TypeEvent
  | KeyEvent
  | WaitEvent
  | ScrollEvent
  | DragEvent
  | BashEvent;

export type EventType = AgentEvent["type"];

export interface EventCounts {
  total: number;
  byType: Partial<Record<EventType, number>>;
  byStatus: Partial<Record<EventStatus, number>>;
}

export interface ChatSession {
  id: string;
  name: string;
  createdAt: number;
  updatedAt: number;
}

export interface ToolCallInfo {
  toolCallId: string;
  toolName: string;
  state: string;
  args: Record<string, unknown>;
  result?: unknown;
}
