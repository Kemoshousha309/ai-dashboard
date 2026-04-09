"use client";

import { X, Terminal, Camera, MousePointer, Keyboard } from "lucide-react";
import { cn } from "@/lib/utils";
import { useShellStore } from "@/modules/shell/store/useShellStore";

function getActionIcon(toolName: string, args: Record<string, unknown>) {
  if (toolName === "bash") return Terminal;
  const action = args.action as string | undefined;
  switch (action) {
    case "screenshot":
      return Camera;
    case "type":
    case "key":
      return Keyboard;
    default:
      return MousePointer;
  }
}

function getActionLabel(toolName: string, args: Record<string, unknown>) {
  if (toolName === "bash") return "Bash Command";
  return `Computer: ${(args.action as string) ?? "action"}`;
}

export function ToolDetailPanel() {
  const toolCall = useShellStore((s) => s.selectedToolCall);
  const setSelectedToolCall = useShellStore((s) => s.setSelectedToolCall);

  if (!toolCall) return null;

  const Icon = getActionIcon(toolCall.toolName, toolCall.args);
  const label = getActionLabel(toolCall.toolName, toolCall.args);
  const isComplete = toolCall.state === "result";
  const result = toolCall.result as Record<string, unknown> | string | undefined;

  const isImage =
    result &&
    typeof result === "object" &&
    "type" in result &&
    result.type === "image";

  const resultText =
    typeof result === "string"
      ? result
      : result &&
          typeof result === "object" &&
          "type" in result &&
          result.type === "text"
        ? (result as { text: string }).text
        : null;

  return (
    <div className="absolute bottom-0 left-0 right-0 z-20 bg-white dark:bg-zinc-900 border-t border-zinc-200 dark:border-zinc-700 shadow-2xl flex flex-col max-h-[45%] animate-in slide-in-from-bottom-4 duration-200">
      <div className="flex items-center justify-between px-4 py-3 border-b border-zinc-100 dark:border-zinc-800 shrink-0">
        <div className="flex items-center gap-2">
          <Icon className="w-4 h-4 text-zinc-500" />
          <span className="font-medium text-sm">{label}</span>
          <span
            className={cn(
              "text-xs px-1.5 py-0.5 rounded-full",
              isComplete
                ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                : "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400",
            )}
          >
            {isComplete ? "Complete" : "Running"}
          </span>
        </div>
        <button
          onClick={() => setSelectedToolCall(null)}
          className="p-1 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        <div>
          <h4 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">
            Parameters
          </h4>
          <div className="bg-zinc-50 dark:bg-zinc-800 rounded-md p-3 text-xs font-mono overflow-x-auto">
            {toolCall.toolName === "bash" ? (
              <pre className="whitespace-pre-wrap break-all">
                $ {(toolCall.args.command as string) ?? ""}
              </pre>
            ) : (
              <pre className="whitespace-pre-wrap break-all">
                {JSON.stringify(toolCall.args, null, 2)}
              </pre>
            )}
          </div>
        </div>

        {isComplete && (
          <div>
            <h4 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">
              Result
            </h4>
            {isImage ? (
              <div className="rounded-md overflow-hidden border border-zinc-200 dark:border-zinc-700">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`data:image/png;base64,${(result as { data: string }).data}`}
                  alt="Screenshot"
                  className="w-full"
                />
              </div>
            ) : resultText ? (
              <div className="bg-zinc-50 dark:bg-zinc-800 rounded-md p-3 text-xs font-mono max-h-48 overflow-y-auto">
                <pre className="whitespace-pre-wrap break-all">{resultText}</pre>
              </div>
            ) : (
              <div className="text-xs text-zinc-400 italic">No output</div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
