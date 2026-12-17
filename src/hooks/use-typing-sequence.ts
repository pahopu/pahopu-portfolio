import { useEffect, useRef, useState } from "react";

const DISMISS_MS = 6000;

const isEditable = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  (target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName));

/** True for 6 s after `sequence` is typed. Keys typed into form fields never count. */
export function useTypingSequence(sequence: string, onTrigger?: () => void): boolean {
  const [triggered, setTriggered] = useState(false);
  const onTriggerRef = useRef(onTrigger);

  useEffect(() => {
    onTriggerRef.current = onTrigger;
  });

  useEffect(() => {
    let buffer = "";
    let dismissTimer: ReturnType<typeof setTimeout> | undefined;

    const handler = (e: KeyboardEvent) => {
      if (e.key.length !== 1 || e.ctrlKey || e.metaKey || e.altKey || isEditable(e.target)) return;
      buffer = (buffer + e.key.toLowerCase()).slice(-sequence.length);
      if (buffer !== sequence) return;
      buffer = "";
      setTriggered(true);
      onTriggerRef.current?.();
      clearTimeout(dismissTimer);
      dismissTimer = setTimeout(() => setTriggered(false), DISMISS_MS);
    };

    window.addEventListener("keydown", handler);
    return () => {
      window.removeEventListener("keydown", handler);
      clearTimeout(dismissTimer);
    };
  }, [sequence]);

  return triggered;
}
