import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useTypingSequence } from "./use-typing-sequence";

function Probe({ onTrigger }: { onTrigger?: () => void }) {
  const on = useTypingSequence("congb812", onTrigger);
  return (
    <div>
      <input aria-label="field" />
      <output data-testid="state">{on ? "on" : "off"}</output>
    </div>
  );
}

const type = (text: string, target: Element | Window = window) => {
  for (const key of text) fireEvent.keyDown(target, { key });
};

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe("useTypingSequence", () => {
  it("fires the callback and turns on for 6 s", () => {
    const onTrigger = vi.fn();
    render(<Probe onTrigger={onTrigger} />);
    type("congb812");
    expect(onTrigger).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId("state").textContent).toBe("on");
    act(() => void vi.advanceTimersByTime(6001));
    expect(screen.getByTestId("state").textContent).toBe("off");
  });

  it("ignores case, and a wrong key in the middle resets the match", () => {
    const onTrigger = vi.fn();
    render(<Probe onTrigger={onTrigger} />);
    type("CONGBx812");
    expect(onTrigger).not.toHaveBeenCalled();
    type("CONGB812");
    expect(onTrigger).toHaveBeenCalledTimes(1);
  });

  it("can fire again after it was triggered", () => {
    const onTrigger = vi.fn();
    render(<Probe onTrigger={onTrigger} />);
    type("congb812");
    type("congb812");
    expect(onTrigger).toHaveBeenCalledTimes(2);
  });

  it("never fires for keys typed into form fields or with modifiers", () => {
    const onTrigger = vi.fn();
    render(<Probe onTrigger={onTrigger} />);
    type("congb812", screen.getByLabelText("field"));
    for (const key of "congb812") fireEvent.keyDown(window, { key, ctrlKey: true });
    expect(onTrigger).not.toHaveBeenCalled();
  });
});
