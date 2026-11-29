"use client";

import { type RefObject, useEffect, useRef, useState } from "react";

/**
 * useInView — dispara uma vez quando o elemento entra na viewport.
 * Usa IntersectionObserver nativo (zero deps além do React).
 *
 * @param margin  rootMargin (default "-80px") — ativa um pouco antes do borda
 * @returns [ref, isVisible]
 */
export function useInView<T extends Element = HTMLElement>(
  margin = "-80px"
): [RefObject<T | null>, boolean] {
  const ref = useRef<T | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect(); // one-shot
        }
      },
      { rootMargin: margin }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [margin]);

  return [ref, visible];
}
