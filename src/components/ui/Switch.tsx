import React, { useEffect, useRef, useState } from "react";
import { animate, motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

// Heavy, deliberate thumb — matches `beui-switch.tsx` (high mass, no wobble).
const THUMB_SPRING = {
  type: "spring",
  stiffness: 800,
  damping: 80,
  mass: 4,
} as const;

// Track = 40px × 22px with 2px padding => 18px thumb, 18px travel, 23px press stretch.
const TRACK_PAD = 2;
const THUMB_SIZE = 18;
const THUMB_STRETCH = 5;
const TRAVEL = 40 - TRACK_PAD * 2 - THUMB_SIZE; // 18px

interface SwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  /** Names the switch for assistive tech when no visible label points at it. */
  ariaLabel?: string;
  /** The id of a visible label that names the switch. */
  ariaLabelledBy?: string;
}

/** Shared on/off switch with weighted beui-switch spring physics across Sayro. */
export const Switch: React.FC<SwitchProps> = ({
  checked,
  onChange,
  disabled = false,
  ariaLabel,
  ariaLabelledBy,
}) => {
  const trackRef = useRef<HTMLButtonElement>(null);
  const thumbRef = useRef<HTMLSpanElement>(null);
  const reduce = useReducedMotion();
  const [isPressed, setIsPressed] = useState(false);
  const [isPointer, setIsPointer] = useState(false);
  const [isRtl, setIsRtl] = useState(false);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    setIsRtl(getComputedStyle(el).direction === "rtl");
  }, []);

  const dir = isRtl ? -1 : 1;
  const squish = !disabled && isPointer && isPressed && !reduce;
  const restX = checked ? TRAVEL * dir : 0;
  const thumbWidth = squish ? THUMB_SIZE + THUMB_STRETCH : THUMB_SIZE;
  const targetX = squish
    ? checked
      ? (TRAVEL - THUMB_STRETCH) * dir
      : 0
    : restX;

  // Disabled shake feedback anchored at the thumb's actual current x position.
  useEffect(() => {
    if (!thumbRef.current || reduce || !disabled || !isPressed) return;
    const controls = animate(
      thumbRef.current,
      { x: [restX, restX - 2, restX + 2, restX - 1, restX] },
      { delay: 0.12, duration: 0.45, ease: "easeInOut" },
    );
    return () => controls.stop();
  }, [disabled, isPressed, reduce, restX]);

  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center",
        disabled ? "cursor-not-allowed" : "cursor-pointer",
      )}
      onPointerDown={(e) => {
        setIsPressed(true);
        setIsPointer(e.pointerType === "mouse" || e.pointerType === "touch" || e.pointerType === "pen");
      }}
      onPointerUp={() => setIsPressed(false)}
      onPointerLeave={() => setIsPressed(false)}
      onPointerCancel={() => setIsPressed(false)}
    >
      <button
        ref={trackRef}
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledBy}
        disabled={disabled}
        data-state={checked ? "checked" : "unchecked"}
        onClick={() => {
          if (!disabled) onChange(!checked);
        }}
        className={cn(
          "relative inline-flex h-[22px] w-[40px] shrink-0 items-center rounded-full p-[2px] outline-none transition-colors duration-200",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-logo-primary focus-visible:ring-offset-1 focus-visible:ring-offset-background",
          "disabled:cursor-not-allowed disabled:opacity-45",
          checked
            ? "bg-background-ui"
            : "bg-surface-highest ring-1 ring-inset ring-line",
        )}
      >
        <motion.span
          ref={thumbRef}
          initial={false}
          animate={{
            x: targetX,
            width: thumbWidth,
            scaleY: squish ? 0.92 : 1,
          }}
          transition={reduce ? { duration: 0 } : THUMB_SPRING}
          className="pointer-events-none block h-[18px] rounded-full bg-white shadow-[0_1px_3px_rgba(0,0,0,0.28)]"
          style={{ willChange: "transform, width" }}
        />
      </button>
    </span>
  );
};
