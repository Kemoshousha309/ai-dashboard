"use client";

import type { Message } from "ai";
import { AnimatePresence, motion } from "motion/react";
import { memo } from "react";
import equal from "fast-deep-equal";
import { Streamdown } from "streamdown";

import { cn } from "@/lib/utils";
import { ABORTED } from "@/modules/shell/lib/utils";
import type { ToolCallInfo } from "@/modules/shell/types";
import {
  Camera,
  CheckCircle,
  CircleSlash,
  Clock,
  Keyboard,
  KeyRound,
  Loader2,
  MousePointer,
  MousePointerClick,
  ScrollText,
  StopCircle,
  Terminal,
} from "lucide-react";

const PurePreviewMessage = ({
  message,
  isLatestMessage,
  status,
  onSelectToolCall,
  selectedToolCallId,
}: {
  message: Message;
  isLoading: boolean;
  status: "error" | "submitted" | "streaming" | "ready";
  isLatestMessage: boolean;
  onSelectToolCall?: (info: ToolCallInfo) => void;
  selectedToolCallId?: string | null;
}) => {
  return (
    <AnimatePresence key={message.id}>
      <motion.div
        className="w-full mx-auto px-4 group/message"
        initial={{ y: 5, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        key={`message-${message.id}`}
        data-role={message.role}
      >
        <div
          className={cn(
            "flex gap-4 w-full group-data-[role=user]/message:ml-auto group-data-[role=user]/message:max-w-2xl",
            "group-data-[role=user]/message:w-fit",
          )}
        >
          <div className="flex flex-col w-full">
            {message.parts?.map((part, i) => {
              switch (part.type) {
                case "text":
                  return (
                    <motion.div
                      initial={{ y: 5, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      key={`message-${message.id}-part-${i}`}
                      className="flex flex-row gap-2 items-start w-full pb-4"
                    >
                      <div
                        className={cn("flex flex-col gap-4", {
                          "bg-secondary text-secondary-foreground px-3 py-2 rounded-xl":
                            message.role === "user",
                        })}
                      >
                        <Streamdown>{part.text}</Streamdown>
                      </div>
                    </motion.div>
                  );
                case "tool-invocation": {
                  const { toolName, toolCallId, state, args } =
                    part.toolInvocation;
                  const toolResult =
                    "result" in part.toolInvocation
                      ? part.toolInvocation.result
                      : undefined;

                  const isSelected = selectedToolCallId === toolCallId;

                  const handleClick = () => {
                    onSelectToolCall?.({
                      toolCallId,
                      toolName,
                      state,
                      args: args as Record<string, unknown>,
                      result: toolResult,
                    });
                  };

                  if (toolName === "computer") {
                    const {
                      action,
                      coordinate,
                      text,
                      duration,
                      scroll_amount,
                      scroll_direction,
                    } = args as Record<string, unknown>;
                    let actionLabel = "";
                    let actionDetail = "";
                    let ActionIcon: React.ComponentType<{ className?: string }> | null =
                      null;

                    switch (action) {
                      case "screenshot":
                        actionLabel = "Taking screenshot";
                        ActionIcon = Camera;
                        break;
                      case "left_click":
                        actionLabel = "Left clicking";
                        actionDetail = coordinate
                          ? `at (${(coordinate as number[])[0]}, ${(coordinate as number[])[1]})`
                          : "";
                        ActionIcon = MousePointer;
                        break;
                      case "right_click":
                        actionLabel = "Right clicking";
                        actionDetail = coordinate
                          ? `at (${(coordinate as number[])[0]}, ${(coordinate as number[])[1]})`
                          : "";
                        ActionIcon = MousePointerClick;
                        break;
                      case "double_click":
                        actionLabel = "Double clicking";
                        actionDetail = coordinate
                          ? `at (${(coordinate as number[])[0]}, ${(coordinate as number[])[1]})`
                          : "";
                        ActionIcon = MousePointerClick;
                        break;
                      case "mouse_move":
                        actionLabel = "Moving mouse";
                        actionDetail = coordinate
                          ? `to (${(coordinate as number[])[0]}, ${(coordinate as number[])[1]})`
                          : "";
                        ActionIcon = MousePointer;
                        break;
                      case "type":
                        actionLabel = "Typing";
                        actionDetail = text ? `"${text}"` : "";
                        ActionIcon = Keyboard;
                        break;
                      case "key":
                        actionLabel = "Pressing key";
                        actionDetail = text ? `"${text}"` : "";
                        ActionIcon = KeyRound;
                        break;
                      case "wait":
                        actionLabel = "Waiting";
                        actionDetail = duration ? `${duration} seconds` : "";
                        ActionIcon = Clock;
                        break;
                      case "scroll":
                        actionLabel = "Scrolling";
                        actionDetail =
                          scroll_direction && scroll_amount
                            ? `${scroll_direction} by ${scroll_amount}`
                            : "";
                        ActionIcon = ScrollText;
                        break;
                      default:
                        actionLabel = action as string;
                        ActionIcon = MousePointer;
                        break;
                    }

                    return (
                      <motion.div
                        initial={{ y: 5, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        key={`message-${message.id}-part-${i}`}
                        onClick={handleClick}
                        className={cn(
                          "flex flex-col gap-2 p-2 mb-3 text-sm bg-zinc-50 dark:bg-zinc-900 rounded-md border border-zinc-200 dark:border-zinc-800 cursor-pointer transition-all",
                          "hover:border-blue-300 dark:hover:border-blue-600 hover:shadow-sm",
                          isSelected &&
                            "border-blue-500 dark:border-blue-500 ring-1 ring-blue-500/20",
                        )}
                      >
                        <div className="flex-1 flex items-center justify-center">
                          <div className="flex items-center justify-center w-8 h-8 bg-zinc-50 dark:bg-zinc-800 rounded-full">
                            {ActionIcon && (
                              <ActionIcon className="w-4 h-4" />
                            )}
                          </div>
                          <div className="flex-1">
                            <div className="font-medium font-mono flex items-baseline gap-2">
                              {actionLabel}
                              {actionDetail && (
                                <span className="text-xs text-zinc-500 dark:text-zinc-400 font-normal">
                                  {actionDetail}
                                </span>
                              )}
                            </div>
                          </div>
                          <div className="w-5 h-5 flex items-center justify-center">
                            {state === "call" ? (
                              isLatestMessage && status !== "ready" ? (
                                <Loader2 className="animate-spin h-4 w-4 text-zinc-500" />
                              ) : (
                                <StopCircle className="h-4 w-4 text-red-500" />
                              )
                            ) : state === "result" ? (
                              toolResult === ABORTED ? (
                                <CircleSlash
                                  size={14}
                                  className="text-amber-600"
                                />
                              ) : (
                                <CheckCircle
                                  size={14}
                                  className="text-green-600"
                                />
                              )
                            ) : null}
                          </div>
                        </div>
                        {state === "result" ? (
                          toolResult &&
                          typeof toolResult === "object" &&
                          "type" in (toolResult as Record<string, unknown>) &&
                          (toolResult as Record<string, unknown>).type ===
                            "image" && (
                            <div className="p-2">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={`data:image/png;base64,${(toolResult as { data: string }).data}`}
                                alt="Screenshot"
                                className="w-full aspect-[1024/768] rounded-sm"
                              />
                            </div>
                          )
                        ) : action === "screenshot" ? (
                          <div className="w-full aspect-[1024/768] rounded-sm bg-zinc-200 dark:bg-zinc-800 animate-pulse" />
                        ) : null}
                      </motion.div>
                    );
                  }

                  if (toolName === "bash") {
                    const { command } = args as { command: string };

                    return (
                      <motion.div
                        initial={{ y: 5, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        key={`message-${message.id}-part-${i}`}
                        onClick={handleClick}
                        className={cn(
                          "flex flex-col gap-2 p-2 mb-3 text-sm bg-zinc-50 dark:bg-zinc-900 rounded-md border border-zinc-200 dark:border-zinc-800 cursor-pointer transition-all",
                          "hover:border-blue-300 dark:hover:border-blue-600 hover:shadow-sm",
                          isSelected &&
                            "border-blue-500 dark:border-blue-500 ring-1 ring-blue-500/20",
                        )}
                      >
                        <div className="flex items-center gap-2">
                          <div className="flex items-center justify-center w-8 h-8 bg-zinc-50 dark:bg-zinc-800 rounded-full">
                            <Terminal className="w-4 h-4" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="font-medium flex items-baseline gap-2">
                              Running command
                              <span className="text-xs text-zinc-500 dark:text-zinc-400 font-normal truncate">
                                {command.length > 60
                                  ? command.slice(0, 60) + "..."
                                  : command}
                              </span>
                            </div>
                          </div>
                          <div className="w-5 h-5 flex items-center justify-center shrink-0">
                            {state === "call" ? (
                              isLatestMessage && status !== "ready" ? (
                                <Loader2 className="animate-spin h-4 w-4 text-zinc-500" />
                              ) : (
                                <StopCircle className="h-4 w-4 text-red-500" />
                              )
                            ) : state === "result" ? (
                              toolResult === ABORTED ? (
                                <CircleSlash
                                  size={14}
                                  className="text-amber-600"
                                />
                              ) : (
                                <CheckCircle
                                  size={14}
                                  className="text-green-600"
                                />
                              )
                            ) : null}
                          </div>
                        </div>
                        {state === "result" &&
                          typeof toolResult === "string" &&
                          toolResult !== ABORTED &&
                          toolResult.length > 0 && (
                            <div className="bg-zinc-100 dark:bg-zinc-800 rounded p-2 text-xs font-mono text-zinc-600 dark:text-zinc-400 max-h-20 overflow-hidden">
                              <pre className="whitespace-pre-wrap break-all">
                                {toolResult.length > 200
                                  ? toolResult.slice(0, 200) + "..."
                                  : toolResult}
                              </pre>
                            </div>
                          )}
                      </motion.div>
                    );
                  }

                  return (
                    <div
                      key={toolCallId}
                      onClick={handleClick}
                      className="cursor-pointer"
                    >
                      <h3>
                        {toolName}: {state}
                      </h3>
                      <pre>{JSON.stringify(args, null, 2)}</pre>
                    </div>
                  );
                }
                default:
                  return null;
              }
            })}
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};

export const PreviewMessage = memo(
  PurePreviewMessage,
  (prevProps, nextProps) => {
    if (prevProps.status !== nextProps.status) return false;
    if (prevProps.selectedToolCallId !== nextProps.selectedToolCallId)
      return false;
    if (prevProps.message.annotations !== nextProps.message.annotations)
      return false;
    if (!equal(prevProps.message.parts, nextProps.message.parts)) return false;
    return true;
  },
);
