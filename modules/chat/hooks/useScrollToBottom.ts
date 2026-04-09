import { useEffect, useRef, useState, useCallback } from "react";

export function useScrollToBottom(): [
  (el: HTMLDivElement | null) => void,
  (el: HTMLDivElement | null) => void,
  boolean,
] {
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  const [end, setEnd] = useState<HTMLDivElement | null>(null);
  const [isAtBottom, setIsAtBottom] = useState(true);
  const shouldAutoScroll = useRef(true);
  const skipUntil = useRef(0);

  const containerRef = useCallback(
    (el: HTMLDivElement | null) => setContainer(el),
    [],
  );
  const endRef = useCallback(
    (el: HTMLDivElement | null) => setEnd(el),
    [],
  );

  useEffect(() => {
    if (!container) return;

    const handleScroll = () => {
      if (Date.now() < skipUntil.current) return;

      const threshold = 60;
      const atBottom =
        container.scrollHeight - container.scrollTop - container.clientHeight <
        threshold;

      setIsAtBottom(atBottom);
      shouldAutoScroll.current = atBottom;
    };

    container.addEventListener("scroll", handleScroll, { passive: true });
    return () => container.removeEventListener("scroll", handleScroll);
  }, [container]);

  useEffect(() => {
    if (!container || !end) return;

    const observer = new MutationObserver(() => {
      if (shouldAutoScroll.current) {
        skipUntil.current = Date.now() + 150;
        end.scrollIntoView({ behavior: "instant", block: "end" });
      }
    });

    observer.observe(container, {
      childList: true,
      subtree: true,
      attributes: true,
      characterData: true,
    });

    return () => observer.disconnect();
  }, [container, end]);

  return [containerRef, endRef, isAtBottom];
}
