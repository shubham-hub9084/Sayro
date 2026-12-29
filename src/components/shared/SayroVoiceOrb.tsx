import React from "react";

export type SayroVoiceOrbMode = "ambient" | "listen" | "celebrate" | "subtle";

interface SayroVoiceOrbProps {
  /** Outer diameter in px. */
  size?: number;
  /** Controls pulse speed and energy. */
  mode?: SayroVoiceOrbMode;
  className?: string;
}

/**
 * Sayro's signature acoustic voice-wave orb emblem.
 * Pure CSS transform/opacity animations using theme tokens — sharp at every DPI.
 */
export const SayroVoiceOrb: React.FC<SayroVoiceOrbProps> = ({
  size = 56,
  mode = "ambient",
  className = "",
}) => (
  <span
    aria-hidden="true"
    data-mode={mode}
    className={`sayro-orb ${className}`}
    style={{ "--orb-size": `${size}px` } as React.CSSProperties}
  >
    <span className="sayro-orb-halo" />
    <span className="sayro-orb-ring" />
    <span className="sayro-orb-ring sayro-orb-ring--delay" />
    <span className="sayro-orb-core">
      <i className="sayro-orb-bar" />
      <i className="sayro-orb-bar" />
      <i className="sayro-orb-bar" />
      <i className="sayro-orb-bar" />
      <i className="sayro-orb-bar" />
    </span>
  </span>
);
