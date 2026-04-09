"use client";

import { useShellStore } from "@/modules/shell/store/useShellStore";
import { PreviewMessage } from "./Message";
import { ChatInput } from "./ChatInput";
import { PromptSuggestions } from "./PromptSuggestions";
import { ProjectInfo } from "./ProjectInfo";
import { useScrollToBottom } from "@/modules/chat/hooks/useScrollToBottom";

export function ChatPanel() {
  const [containerRef, endRef] = useScrollToBottom();
  const messages = useShellStore((s) => s.messages);
  const chatStatus = useShellStore((s) => s.chatStatus);
  const selectedToolCallId = useShellStore((s) => s.selectedToolCall?.toolCallId ?? null);
  const toggleSelectedToolCall = useShellStore((s) => s.toggleSelectedToolCall);

  const isLoading = chatStatus !== "ready";

  return (
    <div className="flex flex-col flex-1 min-h-0">
      <div
        className="flex-1 space-y-6 py-4 overflow-y-auto px-4"
        ref={containerRef}
      >
        {messages.length === 0 ? <ProjectInfo /> : null}
        {messages.map((message, i) => (
          <PreviewMessage
            key={message.id}
            message={message}
            isLoading={isLoading}
            status={chatStatus}
            isLatestMessage={i === messages.length - 1}
            onSelectToolCall={toggleSelectedToolCall}
            selectedToolCallId={selectedToolCallId}
          />
        ))}
        <div ref={endRef} className="pb-2" />
      </div>

      {messages.length === 0 && <PromptSuggestions />}

      <div className="bg-white shrink-0">
        <ChatInput />
      </div>
    </div>
  );
}
