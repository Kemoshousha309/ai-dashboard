"use client";

import { useRef, useCallback } from "react";
import type { UIMessage } from "ai";
import { useShellStore } from "@/modules/shell/store/useShellStore";

interface ScenarioTextStep {
  type: "text";
  text: string;
  delay?: number;
}

interface ScenarioToolStep {
  type: "tool";
  toolName: string;
  args: Record<string, unknown>;
  result: unknown;
  callDelay?: number;
  resultDelay?: number;
}

type ScenarioStep = ScenarioTextStep | ScenarioToolStep;

let idCounter = 0;
function genId() {
  return `mock-${Date.now()}-${++idCounter}`;
}

function wait(ms: number) {
  return new Promise<void>((r) => setTimeout(r, ms));
}

function generateScreenshot(): string {
  if (typeof document === "undefined") return "";
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 768;
  const ctx = c.getContext("2d")!;

  ctx.fillStyle = "#2d2d2d";
  ctx.fillRect(0, 0, 1024, 768);

  ctx.fillStyle = "#3a3a3a";
  ctx.fillRect(0, 0, 1024, 36);

  ctx.fillStyle = "#555";
  ctx.font = "13px sans-serif";
  ctx.fillText("Activities", 20, 24);
  ctx.fillText(
    new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    480,
    24,
  );

  ctx.fillStyle = "#1a1a2e";
  ctx.fillRect(0, 36, 1024, 732);

  ctx.fillStyle = "#222240";
  ctx.fillRect(30, 60, 964, 680);
  ctx.strokeStyle = "#444";
  ctx.strokeRect(30, 60, 964, 680);

  ctx.fillStyle = "#2a2a48";
  ctx.fillRect(30, 60, 964, 32);
  ctx.fillStyle = "#aaa";
  ctx.font = "12px monospace";
  ctx.fillText("user@sandbox:~", 50, 82);

  const lines = [
    "$ echo 'Hello World'",
    "Hello World",
    "$ ls -la",
    "total 32",
    "drwxr-xr-x  5 user user 4096 Apr  8 10:24 .",
    "drwxr-xr-x  3 root root 4096 Apr  8 09:00 ..",
    "-rw-r--r--  1 user user  220 Apr  8 09:00 .bash_logout",
    "-rw-r--r--  1 user user 3526 Apr  8 09:00 .bashrc",
    "drwxr-xr-x  2 user user 4096 Apr  8 10:24 Desktop",
    "-rw-r--r--  1 user user   18 Apr  8 10:24 notes.txt",
    "$ █",
  ];
  ctx.fillStyle = "#0f0";
  ctx.font = "13px monospace";
  lines.forEach((line, i) => {
    if (line.startsWith("$")) ctx.fillStyle = "#0f0";
    else ctx.fillStyle = "#ccc";
    ctx.fillText(line, 50, 118 + i * 20);
  });

  ctx.fillStyle = "#333";
  ctx.fillRect(0, 740, 1024, 28);
  ctx.fillStyle = "#888";
  ctx.font = "11px sans-serif";
  ctx.fillText("Terminal  |  Files  |  Chrome", 20, 758);

  return c.toDataURL("image/png").split(",")[1];
}

function updateLastAssistant(
  prev: UIMessage[],
  updater: (msg: UIMessage) => UIMessage,
): UIMessage[] {
  const msgs = [...prev];
  for (let i = msgs.length - 1; i >= 0; i--) {
    if (msgs[i].role === "assistant") {
      msgs[i] = updater(msgs[i]);
      break;
    }
  }
  return msgs;
}

function getScenarioSteps(userText: string): ScenarioStep[] {
  const lower = userText.toLowerCase();
  const img = generateScreenshot();

  if (lower.includes("blog") || lower.includes("vercel")) {
    return [
      { type: "text", text: "I'll navigate to the Vercel blog for you. Let me take a screenshot first to see the current state." },
      { type: "tool", toolName: "computer", args: { action: "screenshot" }, result: { type: "image", data: img }, resultDelay: 1400 },
      { type: "text", text: "I can see Chrome is open. Let me click the address bar and navigate to the blog." },
      { type: "tool", toolName: "computer", args: { action: "left_click", coordinate: [512, 52] }, result: { type: "text", text: "Left clicked at 512, 52" }, resultDelay: 700 },
      { type: "tool", toolName: "computer", args: { action: "type", text: "https://vercel.com/blog" }, result: { type: "text", text: "Typed: https://vercel.com/blog" }, resultDelay: 1000 },
      { type: "tool", toolName: "computer", args: { action: "key", text: "Return" }, result: { type: "text", text: "Pressed key: Return" }, resultDelay: 500 },
      { type: "tool", toolName: "computer", args: { action: "wait", duration: 3 }, result: { type: "text", text: "Waited for 2 seconds" }, resultDelay: 2000 },
      { type: "tool", toolName: "computer", args: { action: "screenshot" }, result: { type: "image", data: img }, resultDelay: 1200 },
      { type: "text", text: 'The Vercel blog has loaded. I can see the latest posts. The most recent post is **"Introducing AI SDK 5.0"** published today.' },
    ];
  }

  if (lower.includes("file") || lower.includes("create") || lower.includes("note")) {
    return [
      { type: "text", text: "I'll create that file for you using the bash tool." },
      { type: "tool", toolName: "bash", args: { command: "echo 'we are so back!' > ~/notes.txt && cat ~/notes.txt" }, result: "we are so back!", resultDelay: 1200 },
      { type: "text", text: "The file has been created. Let me verify it exists and check the details." },
      { type: "tool", toolName: "bash", args: { command: "ls -la ~/notes.txt && wc -c ~/notes.txt" }, result: "-rw-r--r-- 1 user user 18 Apr  8 10:24 /home/user/notes.txt\n18 /home/user/notes.txt", resultDelay: 800 },
      { type: "tool", toolName: "computer", args: { action: "screenshot" }, result: { type: "image", data: img }, resultDelay: 1200 },
      { type: "text", text: "Done! I've created `notes.txt` in the home directory with the content **'we are so back!'**. The file is 18 bytes." },
    ];
  }

  if (lower.includes("tweet") || lower.includes("twitter")) {
    return [
      { type: "text", text: "I'll open Twitter/X and find the latest tweet for you." },
      { type: "tool", toolName: "computer", args: { action: "screenshot" }, result: { type: "image", data: img }, resultDelay: 1000 },
      { type: "tool", toolName: "computer", args: { action: "left_click", coordinate: [512, 52] }, result: { type: "text", text: "Left clicked at 512, 52" }, resultDelay: 600 },
      { type: "tool", toolName: "computer", args: { action: "type", text: "https://twitter.com/rauchg" }, result: { type: "text", text: "Typed: https://twitter.com/rauchg" }, resultDelay: 900 },
      { type: "tool", toolName: "computer", args: { action: "key", text: "Return" }, result: { type: "text", text: "Pressed key: Return" }, resultDelay: 500 },
      { type: "tool", toolName: "computer", args: { action: "wait", duration: 3 }, result: { type: "text", text: "Waited for 2 seconds" }, resultDelay: 2500 },
      { type: "tool", toolName: "computer", args: { action: "screenshot" }, result: { type: "image", data: img }, resultDelay: 1500 },
      { type: "tool", toolName: "computer", args: { action: "scroll", scroll_direction: "down", scroll_amount: 3 }, result: { type: "text", text: "Scrolled down by 3" }, resultDelay: 800 },
      { type: "tool", toolName: "computer", args: { action: "screenshot" }, result: { type: "image", data: img }, resultDelay: 1200 },
      { type: "text", text: 'I can see the profile page. The latest tweet from @rauchg says:\n\n> "Ship it." — 2h ago' },
    ];
  }

  return [
    { type: "text", text: "Let me help you with that. First, I'll take a screenshot to see the current state of the desktop." },
    { type: "tool", toolName: "computer", args: { action: "screenshot" }, result: { type: "image", data: img }, resultDelay: 1500 },
    { type: "text", text: "I can see the desktop with a terminal open. Let me gather some system information." },
    { type: "tool", toolName: "bash", args: { command: "uname -a && echo '---' && date && echo '---' && whoami" }, result: "Linux sandbox 5.15.0-1 #1 SMP x86_64 GNU/Linux\n---\nTue Apr  8 10:30:00 UTC 2026\n---\nuser", resultDelay: 1000 },
    { type: "tool", toolName: "computer", args: { action: "left_click", coordinate: [300, 400] }, result: { type: "text", text: "Left clicked at 300, 400" }, resultDelay: 800 },
    { type: "tool", toolName: "computer", args: { action: "screenshot" }, result: { type: "image", data: img }, resultDelay: 1200 },
    { type: "text", text: "I've gathered the system info and interacted with the desktop. The sandbox is running **Linux 5.15** and the current user is **user**. Let me know if you need anything else!" },
  ];
}

export function useMockChat() {
  const abortRef = useRef(false);

  const { setMessages, setChatStatus, setInput } = useShellStore.getState();

  const runScenario = useCallback(async (userText: string) => {
    abortRef.current = false;
    setChatStatus("submitted");
    await wait(400);
    if (abortRef.current) { setChatStatus("ready"); return; }
    setChatStatus("streaming");

    const assistantId = genId();
    setMessages((prev) => [
      ...prev,
      { id: assistantId, role: "assistant" as const, content: "", parts: [] },
    ]);

    const steps = getScenarioSteps(userText);

    for (const step of steps) {
      if (abortRef.current) break;

      if (step.type === "text") {
        await wait(step.delay ?? 600);
        if (abortRef.current) break;
        setMessages((prev) =>
          updateLastAssistant(prev, (msg) => ({
            ...msg,
            content: msg.content + (msg.content ? "\n\n" : "") + step.text,
            parts: [...msg.parts, { type: "text" as const, text: step.text }],
          })),
        );
      } else {
        await wait(step.callDelay ?? 400);
        if (abortRef.current) break;

        const toolCallId = genId();
        setMessages((prev) =>
          updateLastAssistant(prev, (msg) => ({
            ...msg,
            parts: [
              ...msg.parts,
              {
                type: "tool-invocation" as const,
                toolInvocation: {
                  toolCallId,
                  toolName: step.toolName,
                  args: step.args,
                  state: "call" as const,
                },
              },
            ],
          })),
        );

        await wait(step.resultDelay ?? 1500);
        if (abortRef.current) break;

        setMessages((prev) =>
          updateLastAssistant(prev, (msg) => ({
            ...msg,
            parts: msg.parts.map((part) =>
              part.type === "tool-invocation" &&
              part.toolInvocation.toolCallId === toolCallId
                ? {
                    type: "tool-invocation" as const,
                    toolInvocation: {
                      toolCallId,
                      toolName: step.toolName,
                      args: step.args,
                      state: "result" as const,
                      result: step.result,
                    },
                  }
                : part,
            ),
          })),
        );
      }
    }

    if (!abortRef.current) {
      setChatStatus("ready");
    }
  }, [setChatStatus, setMessages]);

  const handleSubmit = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    const { input, chatStatus } = useShellStore.getState();
    if (!input.trim() || chatStatus !== "ready") return;

    const userMsg: UIMessage = {
      id: genId(),
      role: "user",
      content: input,
      parts: [{ type: "text", text: input }],
    };
    setMessages((prev) => [...prev, userMsg]);
    const text = input;
    setInput("");
    runScenario(text);
  }, [setMessages, setInput, runScenario]);

  const append = useCallback((msg: { role: string; content: string }) => {
    const userMsg: UIMessage = {
      id: genId(),
      role: msg.role as "user",
      content: msg.content,
      parts: [{ type: "text", text: msg.content }],
    };
    setMessages((prev) => [...prev, userMsg]);
    if (msg.role === "user") {
      runScenario(msg.content);
    }
  }, [setMessages, runScenario]);

  const stop = useCallback(() => {
    abortRef.current = true;
    setChatStatus("ready");

    const currentMessages = useShellStore.getState().messages;
    const lastMessage = currentMessages.at(-1);
    const lastPart = lastMessage?.parts.at(-1);
    if (
      lastMessage?.role === "assistant" &&
      lastPart?.type === "tool-invocation" &&
      lastPart.toolInvocation.state === "call"
    ) {
      setMessages((prev) => [
        ...prev.slice(0, -1),
        {
          ...lastMessage,
          parts: [
            ...lastMessage.parts.slice(0, -1),
            {
              ...lastPart,
              toolInvocation: {
                ...lastPart.toolInvocation,
                state: "result" as const,
                result: "User aborted",
              },
            },
          ],
        },
      ]);
    }
  }, [setChatStatus, setMessages]);

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setInput(e.target.value);
    },
    [setInput],
  );

  return { handleSubmit, handleInputChange, append, stop };
}
