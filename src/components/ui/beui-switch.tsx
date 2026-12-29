"use client";

import { animate, motion, useReducedMotion } from "motion/react";
import { useEffect, useId, useRef, useState } from "react";
import { cn } from "@/lib/utils";

// Heavy, deliberate thumb — high mass keeps the travel weighty without wobble.
const THUMB_SPRING = {
  type: "spring",
  stiffness: 800,
  damping: 80,
  mass: 4,
} as const;

// Track = 48px × 28px with 4px padding => 20px thumb, 20px travel, 26px press stretch.
const TRACK_PAD = 4;
const THUMB_SIZE = 20;
const THUMB_STRETCH = 6;
const TRAVEL = 48 - TRACK_PAD * 2 - THUMB_SIZE; // 20px

export interface SwitchProps {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  disabled?: boolean;
  label?: string;
  className?: string;
}

export function Switch({
  checked,
  onCheckedChange,
  disabled,
  label,
  className,
}: SwitchProps) {
  const id = useId();
  const thumbRef = useRef<HTMLSpanElement>(null);
  const reduce = useReducedMotion();
  const [isPressed, setIsPressed] = useState(false);
  const [isPointer, setIsPointer] = useState(false);

  const squish = !disabled && isPointer && isPressed && !reduce;
  const restX = checked ? TRAVEL : 0;
  const thumbWidth = squish ? THUMB_SIZE + THUMB_STRETCH : THUMB_SIZE;
  const targetX = squish ? (checked ? TRAVEL - THUMB_STRETCH : 0) : restX;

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
      className={cn("inline-flex items-center gap-3", className)}
      onPointerDown={(e) => {
        setIsPressed(true);
        setIsPointer(
          e.pointerType === "mouse" ||
            e.pointerType === "touch" ||
            e.pointerType === "pen",
        );
      }}
      onPointerUp={() => setIsPressed(false)}
      onPointerLeave={() => setIsPressed(false)}
      onPointerCancel={() => setIsPressed(false)}
    >
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => !disabled && onCheckedChange(!checked)}
        data-state={checked ? "checked" : "unchecked"}
        className={cn(
          "relative inline-flex h-[28px] w-[48px] shrink-0 cursor-pointer items-center rounded-full p-[4px] outline-none transition-colors duration-200",
          "focus-visible:ring-2 focus-visible:ring-logo-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          "disabled:cursor-not-allowed disabled:opacity-50",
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
          className="pointer-events-none block h-[20px] rounded-full bg-white shadow-md"
        />
      </button>
      {label ? (
        <label htmlFor={id} className="cursor-pointer text-sm text-text">
          {label}
        </label>
      ) : null}
    </span>
  );
}
