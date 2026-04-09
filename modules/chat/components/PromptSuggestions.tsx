"use client";

import { ArrowUpRight } from "lucide-react";
import { Button } from "@/ui/button";
import { useMockChat } from "@/modules/chat/hooks/useMockChat";
import { useShellStore } from "@/modules/shell/store/useShellStore";

const suggestions = [
  {
    text: "Get the latest Vercel blog post",
    prompt: "Go to vercel.com/blog and get the latest post",
  },
  {
    text: "Create a new text file",
    prompt: "Open a text editor and create a new file called notes.txt and write 'we are so back!'",
  },
  {
    text: "Get the latest rauchg tweet",
    prompt: "Go to twitter.com/rauchg and get the latest tweet",
  },
];

export function PromptSuggestions() {
  const isInitializing = useShellStore((s) => s.isInitializing);
  const { append } = useMockChat();

  return (
    <div className="flex flex-wrap items-center gap-3 px-4">
      {suggestions.map((suggestion, index) => (
        <Button
          key={index}
          variant="pill"
          size="pill"
          onClick={() => append({ role: "user", content: suggestion.prompt })}
          disabled={isInitializing}
        >
          <span>
            <span className="text-black text-sm">
              {suggestion.text.toLowerCase()}
            </span>
          </span>
          <ArrowUpRight className="ml-1 h-2 w-2 sm:h-3 sm:w-3 text-zinc-500 group-hover:opacity-70" />
        </Button>
      ))}
    </div>
  );
}
