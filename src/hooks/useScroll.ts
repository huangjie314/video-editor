import { useRef } from "react";

export function useScroll() {
  const scrollRef = useRef<HTMLElement>(null);

  function scrollBottom() {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }

  function scrollTop() {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }
  }

  return {
    scrollRef,
    scrollBottom,
    scrollTop,
  };
}
