/** Sayro tray icon: clean acoustic waveform mark matching src-tauri/resources/tray_*.png. */
type TrayIconState = "idle" | "recording" | "transcribing";

const TrayIcon = ({
  state,
  size,
}: {
  state: TrayIconState;
  size: number | string;
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    <rect x="9" y="26" width="6.5" height="12" rx="3.25" fill="currentColor" />
    <rect x="19" y="18" width="6.5" height="28" rx="3.25" fill="currentColor" />
    <rect x="29" y="11" width="6.5" height="42" rx="3.25" fill="currentColor" />
    <rect x="39" y="18" width="6.5" height="28" rx="3.25" fill="currentColor" />
    <rect x="49" y="26" width="6.5" height="12" rx="3.25" fill="currentColor" />
    {state === "recording" && <circle cx="51" cy="51" r="10" fill="#f4212e" />}
    {state === "transcribing" && (
      <circle cx="51" cy="51" r="10" fill="#1c9cf0" />
    )}
  </svg>
);

export default TrayIcon;
