import { useEffect, useRef, useState } from "react";

const KONAMI = [
  "ArrowUp", "ArrowUp",
  "ArrowDown", "ArrowDown",
  "ArrowLeft", "ArrowRight",
  "ArrowLeft", "ArrowRight",
  "b", "a",
];

const DISMISS_MS = 6000;

export function useKonamiCode(onTrigger?: () => void): { triggered: boolean; step: number } {
  const [index, setIndex] = useState(0);
  const [triggered, setTriggered] = useState(false);
  const onTriggerRef = useRef(onTrigger);
  const dismissTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    onTriggerRef.current = onTrigger;
  });

  useEffect(() => () => clearTimeout(dismissTimerRef.current), []);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === KONAMI[index]) {
        if (e.key.startsWith("Arrow")) e.preventDefault();
        const next = index + 1;
        if (next === KONAMI.length) {
          setTriggered(true);
          setIndex(0);
          onTriggerRef.current?.();
          clearTimeout(dismissTimerRef.current);
          dismissTimerRef.current = setTimeout(() => setTriggered(false), DISMISS_MS);
        } else {
          setIndex(next);
        }
      } else {
        setIndex(0);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [index]);

  return { triggered, step: index };
}
