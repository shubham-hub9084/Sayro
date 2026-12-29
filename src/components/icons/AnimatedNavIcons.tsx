import React from "react";

export interface AnimatedIconProps {
  width?: number | string;
  height?: number | string;
  size?: number | string;
  strokeWidth?: number;
  className?: string;
}

/**
 * Exact Lucide 24×24 outline paths sourced from 21st.dev/inspiration/icons (ISC license),
 * paired with lightweight CSS hover/active micro-interactions (zero extra dependencies).
 */
const baseProps = (props: AnimatedIconProps) => {
  const s = props.size ?? props.width ?? 16;
  return {
    width: s,
    height: props.height ?? s,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: props.strokeWidth ?? 1.9,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true as const,
    className: `anim-icon ${props.className ?? ""}`,
  };
};

/** General — Lucide `sliders-horizontal` (handles glide across tracks on hover). */
export const SlidersAnimatedIcon: React.FC<AnimatedIconProps> = (props) => (
  <svg {...baseProps(props)}>
    <path d="M10 5H3" />
    <path d="M21 5h-7" />
    <path d="M12 19H3" />
    <path d="M21 19h-5" />
    <path d="M21 12h-9" />
    <path d="M8 12H3" />
    <path className="ai-knob-1" d="M14 3v4" />
    <path className="ai-knob-2" d="M8 10v4" />
    <path className="ai-knob-3" d="M16 17v4" />
  </svg>
);

/** History — Lucide `history` (arc sweeps back & clock hand ticks on hover). */
export const HistoryAnimatedIcon: React.FC<AnimatedIconProps> = (props) => (
  <svg {...baseProps(props)}>
    <g className="ai-history-ring">
      <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
      <path d="M3 3v5h5" />
    </g>
    <path className="ai-history-hand" d="M12 7v5l4 2" />
  </svg>
);

/** Models — Lucide `cpu` 12-pin variant (neural core pulses on hover). */
export const CpuAnimatedIcon: React.FC<AnimatedIconProps> = (props) => (
  <svg {...baseProps(props)}>
    <rect x="4" y="4" width="16" height="16" rx="2" />
    <rect className="ai-cpu-core" x="8" y="8" width="8" height="8" rx="1" />
    <path d="M12 2v2" />
    <path d="M17 2v2" />
    <path d="M7 2v2" />
    <path d="M20 7h2" />
    <path d="M20 12h2" />
    <path d="M20 17h2" />
    <path d="M17 20v2" />
    <path d="M12 20v2" />
    <path d="M7 20v2" />
    <path d="M2 17h2" />
    <path d="M2 12h2" />
    <path d="M2 7h2" />
  </svg>
);

/** Advanced — Lucide `settings` (precision gear rotates smoothly on hover). */
export const CogAnimatedIcon: React.FC<AnimatedIconProps> = (props) => (
  <svg {...baseProps(props)}>
    <g className="ai-cog-spin">
      <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" />
      <circle cx="12" cy="12" r="3" />
    </g>
  </svg>
);

/** Post Process — Lucide `sparkles` curved 21st.dev path (twinkles on hover). */
export const SparklesAnimatedIcon: React.FC<AnimatedIconProps> = (props) => (
  <svg {...baseProps(props)}>
    <path
      className="ai-sparkle-main"
      d="M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z"
    />
    <path className="ai-sparkle-sub" d="M20 2v4M22 4h-4" />
    <circle className="ai-sparkle-dot" cx="4" cy="20" r="2" />
  </svg>
);

/** Help & Tutorials — Lucide `book-open` (pages subtly open on hover). */
export const BookOpenAnimatedIcon: React.FC<AnimatedIconProps> = (props) => (
  <svg {...baseProps(props)}>
    <path d="M12 7v14" />
    <path
      className="ai-book-right"
      d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"
    />
  </svg>
);

/** About — Lucide `info` (info mark gently lifts on hover). */
export const InfoAnimatedIcon: React.FC<AnimatedIconProps> = (props) => (
  <svg {...baseProps(props)}>
    <circle cx="12" cy="12" r="10" />
    <g className="ai-info-mark">
      <path d="M12 16v-4" />
      <path d="M12 8h.01" />
    </g>
  </svg>
);

/** Debug — Lucide `flask-conical` (tilts gently on hover). */
export const FlaskAnimatedIcon: React.FC<AnimatedIconProps> = (props) => (
  <svg {...baseProps(props)}>
    <g className="ai-flask-tilt">
      <path d="M9.5 3h5M10 3v5.5L4.8 18.2A2 2 0 0 0 6.6 21h10.8a2 2 0 0 0 1.8-2.8L14 8.5V3" />
      <line x1="7" y1="15.5" x2="17" y2="15.5" />
    </g>
  </svg>
);

/** Sun theme icon — Lucide `sun` (rotates 45° on hover). */
export const SunAnimatedIcon: React.FC<AnimatedIconProps> = (props) => (
  <svg {...baseProps(props)}>
    <g className="ai-sun-spin">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2" />
      <path d="m19.07 4.93-1.41 1.41" />
      <path d="M20 12h2" />
      <path d="m17.66 17.66 1.41 1.41" />
      <path d="M12 20v2" />
      <path d="m6.34 17.66-1.41 1.41" />
      <path d="M2 12h2" />
      <path d="m4.93 4.93 1.41 1.41" />
    </g>
  </svg>
);

/** Moon theme icon — Lucide `moon` (soft twilight tilt on hover). */
export const MoonAnimatedIcon: React.FC<AnimatedIconProps> = (props) => (
  <svg {...baseProps(props)}>
    <path
      className="ai-moon-tilt"
      d="M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401"
    />
  </svg>
);
