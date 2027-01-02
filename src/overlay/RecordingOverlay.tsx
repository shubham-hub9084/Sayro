import { listen } from "@tauri-apps/api/event";
import React, {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { useTranslation } from "react-i18next";
import "./RecordingOverlay.css";
import { commands, events } from "@/bindings";
import type {
  Notice,
  StreamPhase,
  StreamPhaseEvent,
  StreamTextEvent,
  StreamWorkKind,
} from "@/bindings";
import { NoticeBadgeIcon } from "@/components/icons/NoticeBadgeIcon";
import i18n, { syncLanguageFromSettings } from "@/i18n";
import {
  OVERLAY_PREFS_EVENT,
  PILL_ACCENT_GLOW,
  PILL_ACCENT_HEX,
  PILL_PRESETS,
  readOverlayPrefs,
  type OverlayPrefs,
} from "@/lib/utils/overlayPrefs";
import { syncThemeFromSettings } from "@/lib/utils/theme";
import { noticeDisplay } from "@/lib/notices";
import type { ModelStateEvent } from "@/lib/types/events";
import { getLanguageDirection } from "@/lib/utils/rtl";

type OverlayState =
  | "recording"
  | "streaming"
  | "transcribing"
  | "processing"
  | "notice"
  | "live_notice";

const isNoticeState = (state: OverlayState) =>
  state === "notice" || state === "live_notice";

// Number of reactive bars in the waveform (mic levels arrive as 16 FFT buckets).
const WAVE_BARS = 9;

// Map all 16 speech FFT buckets onto 9 symmetric center-weighted bars so core
// vocal energy pumps through the center and harmonics ripple outward.
const BAR_BUCKETS: readonly (readonly number[])[] = [
  [12, 13, 14, 15],
  [8, 9, 10, 11],
  [4, 5, 6],
  [1, 2, 3],
  [0, 1, 2, 3],
  [2, 3, 4],
  [5, 6, 7],
  [8, 9, 10, 11],
  [12, 13, 14, 15],
];

// Slight outer taper gives a natural vocal-envelope silhouette while keeping
// every bar genuinely reactive to its own frequency band.
const BAR_GAIN = [0.78, 0.9, 1.0, 1.12, 1.22, 1.12, 1.0, 0.9, 0.78] as const;

const NOISE_FLOOR = 0.035;

// Only call out a model load in the Live preview once it has run this long.
const SLOW_MODEL_LOAD_MS = 2000;

// Synced with `hide_recording_overlay` in `src-tauri/src/overlay.rs` (480ms)
// so the full liquid merge-back closing animation finishes before hiding.
const OVERLAY_FADE_MS = 480;

// 13px padding on each side, the 16px badge and its 7px gap.
const NOTICE_PILL_CHROME = 49;

const RecordingOverlay: React.FC = () => {
  const { t } = useTranslation();
  const gooId = `sayro-pill-goo-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const [gooActive, setGooActive] = useState(false);
  const gooTimerRef = useRef<ReturnType<typeof setTimeout>>();

  const [isVisible, setIsVisible] = useState(false);
  const [state, setState] = useState<OverlayState>("recording");
  const [prefs, setPrefs] = useState<OverlayPrefs>(() => readOverlayPrefs());
  const [captureReady, setCaptureReady] = useState(false);
  const [modelLoading, setModelLoading] = useState(false);
  const [modelLoadSlow, setModelLoadSlow] = useState(false);
  const modelLoadTimerRef = useRef<ReturnType<typeof setTimeout>>();
  const [loadNoticeShown, setLoadNoticeShown] = useState(false);
  const [levels, setLevels] = useState<number[]>(Array(WAVE_BARS).fill(0));
  const [streamText, setStreamText] = useState<StreamTextEvent>({
    committed: "",
    tentative: "",
  });
  const [phase, setPhase] = useState<StreamPhase>("listening");
  const [workKind, setWorkKind] = useState<StreamWorkKind>("transcribing");
  const [session, setSession] = useState(0);
  const [position, setPosition] = useState<"top" | "bottom">("bottom");
  const [overflowing, setOverflowing] = useState(false);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [noticeWidth, setNoticeWidth] = useState<number>();
  const noticeProbeRef = useRef<HTMLSpanElement>(null);
  const fadeTimerRef = useRef<ReturnType<typeof setTimeout>>();
  const showSeqRef = useRef(0);

  const smoothedLevelsRef = useRef<number[]>(Array(WAVE_BARS).fill(0));
  const capRef = useRef<HTMLDivElement>(null);
  const pinnedRef = useRef(true);
  const direction = getLanguageDirection(i18n.language);

  useEffect(() => {
    const setupEventListeners = async () => {
      const unlistenNotice = await listen<Notice>("overlay-notice", (event) => {
        clearTimeout(fadeTimerRef.current);
        setNotice(event.payload);
      });

      const unlistenPrefs = await listen<OverlayPrefs>(
        OVERLAY_PREFS_EVENT,
        (event) => {
          setPrefs(event.payload);
        },
      );

      const unlistenShow = await listen("show-overlay", async (event) => {
        const seq = ++showSeqRef.current;
        setPrefs(readOverlayPrefs());
        const overlayState = event.payload as OverlayState;
        clearTimeout(fadeTimerRef.current);
        if (!isNoticeState(overlayState)) setNotice(null);
        if (overlayState === "recording" || overlayState === "streaming") {
          setCaptureReady(false);
          smoothedLevelsRef.current = Array(WAVE_BARS).fill(0);
          setLevels(Array(WAVE_BARS).fill(0));
          setStreamText({ committed: "", tentative: "" });
        }

        await Promise.all([
          syncLanguageFromSettings(),
          syncThemeFromSettings(),
        ]);
        if (seq !== showSeqRef.current) return;
        try {
          const settings = await commands.getAppSettings();
          if (seq !== showSeqRef.current) return;
          if (settings.status === "ok") {
            setPosition(
              settings.data.overlay_position === "top" ? "top" : "bottom",
            );
          }
        } catch {
          // Keep the previous/default placement if settings can't be read.
        }
        if (seq !== showSeqRef.current) return;
        setState(overlayState);
        if (overlayState === "streaming") {
          setPhase("listening");
          setWorkKind("transcribing");
          setLoadNoticeShown(false);
          setSession((s) => s + 1);
        }
        setIsVisible(true);
      });

      const unlistenHide = await listen("hide-overlay", () => {
        showSeqRef.current += 1;
        setIsVisible(false);
        setCaptureReady(false);
        clearTimeout(fadeTimerRef.current);
        fadeTimerRef.current = setTimeout(() => {
          setNotice(null);
          setStreamText({ committed: "", tentative: "" });
        }, OVERLAY_FADE_MS);
      });

      const unlistenReady = await listen("recording-ready", () => {
        setCaptureReady(true);
      });

      const unlistenLevel = await listen<number[]>("mic-level", (event) => {
        const raw = event.payload as number[];
        const nextBars = BAR_BUCKETS.map((indices, barIdx) => {
          let sum = 0;
          for (let j = 0; j < indices.length; j++) {
            sum += raw[indices[j]] || 0;
          }
          const avg = sum / indices.length;
          // Gate quiet background noise so silent pauses rest cleanly.
          const gated =
            avg <= NOISE_FLOOR ? 0 : (avg - NOISE_FLOOR) / (1 - NOISE_FLOOR);
          const target = Math.min(1, gated * BAR_GAIN[barIdx]);
          const prev = smoothedLevelsRef.current[barIdx] || 0;
          // Fast attack snaps to each spoken syllable; smooth decay settles naturally.
          const smoothed =
            target > prev
              ? prev * 0.18 + target * 0.82
              : prev * 0.52 + target * 0.48;
          return smoothed < 0.008 ? 0 : smoothed;
        });
        smoothedLevelsRef.current = nextBars;
        setLevels(nextBars);
      });

      const unlistenStream = await events.streamTextEvent.listen((event) => {
        setStreamText(event.payload);
      });

      const unlistenPhase = await events.streamPhaseEvent.listen((event) => {
        const payload: StreamPhaseEvent = event.payload;
        setPhase(payload.phase);
        if (payload.kind) setWorkKind(payload.kind);
      });

      const unlistenModel = await listen<ModelStateEvent>(
        "model-state-changed",
        (event) => {
          const type = event.payload.event_type;
          if (type === "loading_started") {
            clearTimeout(modelLoadTimerRef.current);
            setModelLoading(true);
            setModelLoadSlow(false);
            modelLoadTimerRef.current = setTimeout(
              () => setModelLoadSlow(true),
              SLOW_MODEL_LOAD_MS,
            );
          } else if (
            type === "loading_completed" ||
            type === "loading_failed"
          ) {
            clearTimeout(modelLoadTimerRef.current);
            setModelLoading(false);
            setModelLoadSlow(false);
          }
        },
      );

      return () => {
        unlistenNotice();
        unlistenPrefs();
        unlistenShow();
        unlistenHide();
        unlistenReady();
        unlistenLevel();
        unlistenStream();
        unlistenPhase();
        unlistenModel();
        clearTimeout(modelLoadTimerRef.current);
        clearTimeout(fadeTimerRef.current);
      };
    };

    let cancelled = false;
    let cleanup: (() => void) | undefined;

    setupEventListeners().then((fn) => {
      if (cancelled) {
        fn();
      } else {
        cleanup = fn;
      }
    });

    return () => {
      cancelled = true;
      cleanup?.();
      clearTimeout(modelLoadTimerRef.current);
      clearTimeout(fadeTimerRef.current);
    };
  }, []);

  // Stick to the newest line while pinned to bottom.
  useLayoutEffect(() => {
    const el = capRef.current;
    if (!el) return;
    setOverflowing(el.scrollHeight > el.clientHeight + 1);
    if (pinnedRef.current) el.scrollTop = el.scrollHeight;
  }, [streamText]);

  useEffect(() => {
    if (modelLoadSlow && state === "streaming") setLoadNoticeShown(true);
  }, [modelLoadSlow, state, session]);

  useEffect(() => {
    pinnedRef.current = true;
    setOverflowing(false);
  }, [session]);

  const shownNotice = notice && isNoticeState(state) ? notice : null;
  const noticeTitle = shownNotice
    ? t(noticeDisplay(shownNotice.code).title)
    : "";

  // Activate SVG metaball goo filter ONLY while splitting/merging/morphing,
  // then turn it off at rest so pill silhouettes and edges are razor-sharp.
  useEffect(() => {
    setGooActive(true);
    clearTimeout(gooTimerRef.current);
    gooTimerRef.current = setTimeout(() => setGooActive(false), 540);
    return () => clearTimeout(gooTimerRef.current);
  }, [state, phase, isVisible, session, shownNotice?.code]);

  useLayoutEffect(() => {
    const probe = noticeProbeRef.current;
    if (!probe) return;
    setNoticeWidth(
      Math.ceil(probe.getBoundingClientRect().width) + NOTICE_PILL_CHROME,
    );
  }, [noticeTitle, isVisible]);

  if (!isVisible && !shownNotice) return null;

  const handleStreamScroll = () => {
    const el = capRef.current;
    if (!el) return;
    pinnedRef.current = el.scrollHeight - el.scrollTop - el.clientHeight <= 16;
  };

  // Smoothed 0–1 voice level drives the emerald breathing ring around the dot.
  const voiceLevel = captureReady
    ? Math.min(
        1,
        (levels.reduce((sum, v) => sum + v, 0) / Math.max(1, levels.length)) *
          2.4,
      )
    : 0;

  const gooDefs = (
    <svg aria-hidden="true" width="0" height="0" className="ov-goo-defs">
      <defs>
        <filter
          id={gooId}
          x="-22%"
          y="-70%"
          width="144%"
          height="240%"
          colorInterpolationFilters="sRGB"
        >
          <feGaussianBlur in="SourceGraphic" stdDeviation="4.5" result="blur" />
          <feColorMatrix
            in="blur"
            mode="matrix"
            values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -10"
          />
        </filter>
      </defs>
    </svg>
  );

  const transcribingLabel = modelLoading
    ? t("overlay.loadingModel")
    : t("overlay.transcribing");

  // ---- Shared building blocks ----
  const preset = PILL_PRESETS[prefs.preset];
  const isAuto = prefs.preset === "auto";
  const accentColor = PILL_ACCENT_HEX[prefs.accent];
  const glowColor = PILL_ACCENT_GLOW[prefs.accent];
  const glowAlpha =
    prefs.voiceGlow && captureReady ? 0.14 + voiceLevel * 0.48 : 0;

  const stageClass = [
    "ov-stage",
    position,
    `size-${prefs.size}`,
    `shape-${prefs.shape}`,
    `motion-${prefs.motion}`,
    preset.blur ? "is-glass" : "",
    prefs.voiceGlow ? "has-glow" : "",
  ]
    .filter(Boolean)
    .join(" ");

  const accentStyle = {
    "--dl-status-success": accentColor,
    "--s-accent": accentColor,
    "--ov-glow-color": glowColor,
    "--ov-glow-opacity": glowAlpha.toFixed(2),
    "--ov-pill-opacity": String(prefs.opacity / 100),
    ...(!isAuto
      ? {
          "--dl-bg-surface": preset.surface,
          "--dl-ink-primary": preset.ink,
          "--s-surface": preset.surface,
          "--s-text": preset.ink,
          "--s-muted": preset.muted,
          "--dl-rim": preset.rim,
          "--s-wave-grad": `linear-gradient(180deg, ${preset.ink} 0%, ${preset.muted} 100%)`,
        }
      : {}),
  } as React.CSSProperties;

  const dotBars = [
    levels[1],
    levels[2],
    levels[3],
    levels[4],
    levels[5],
    levels[6],
    levels[7],
  ];

  const midL = ((levels[1] ?? 0) + (levels[2] ?? 0)) / 2;
  const midC = ((levels[3] ?? 0) + (levels[4] ?? 0) + (levels[5] ?? 0)) / 3;
  const midR = ((levels[6] ?? 0) + (levels[7] ?? 0)) / 2;

  const waveform =
    prefs.waveform === "pulse" ? (
      <div className={`spulse ${captureReady ? "ready" : "arming"}`}>
        <span
          className="spulse-ring"
          style={
            captureReady
              ? {
                  transform: `scale(${(0.85 + voiceLevel * 1.15).toFixed(2)})`,
                  opacity: (0.28 + voiceLevel * 0.55).toFixed(2),
                }
              : undefined
          }
        />
        <span
          className="spulse-core"
          style={
            captureReady
              ? {
                  transform: `scaleX(${(0.75 + voiceLevel * 1.3).toFixed(2)})`,
                }
              : undefined
          }
        />
      </div>
    ) : prefs.waveform === "wave" ? (
      <div className={`sribbon ${captureReady ? "ready" : "arming"}`}>
        <svg
          width="50"
          height="18"
          viewBox="0 0 50 18"
          fill="none"
          aria-hidden="true"
        >
          <path
            d={`M2 9 Q10 ${(9 - midL * 7.5).toFixed(1)} 18 9 T32 ${(9 - midC * 8).toFixed(1)} T48 9`}
            stroke="var(--dl-status-success)"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <path
            d={`M2 9 Q10 ${(9 + midR * 6).toFixed(1)} 18 9 T32 ${(9 + midC * 6.5).toFixed(1)} T48 9`}
            stroke="var(--dl-ink-primary)"
            strokeWidth="1.4"
            strokeLinecap="round"
            opacity="0.45"
          />
        </svg>
      </div>
    ) : prefs.waveform === "dots" ? (
      <div className={`swave swave-dots ${captureReady ? "ready" : "arming"}`}>
        {dotBars.map((v, i) => (
          <i
            key={i}
            style={{
              height: `${Math.max(3.5, Math.min(13, 3.5 + Math.pow(v, 0.58) * 9.5)).toFixed(1)}px`,
              opacity: captureReady ? (0.38 + v * 0.62).toFixed(2) : undefined,
            }}
          />
        ))}
      </div>
    ) : (
      <div className={`swave ${captureReady ? "ready" : "arming"}`}>
        {levels.map((v, i) => (
          <i
            key={i}
            style={{
              height: `${Math.max(3, Math.min(16, 3 + Math.pow(v, 0.55) * 13)).toFixed(1)}px`,
              opacity: captureReady ? (0.42 + v * 0.58).toFixed(2) : undefined,
            }}
          />
        ))}
      </div>
    );

  // Detached circular satellite cancel button (matches the reference video's
  // satellite pill splitting off via a liquid metaball neck on open & merging
  // back smoothly on close!).
  const renderSatellite = (showSatellite: boolean) => (
    <button
      type="button"
      className={`ov-sat-btn ${showSatellite && isVisible ? "split" : "merged"}`}
      aria-label={t("tray.cancel")}
      aria-hidden={!showSatellite || !isVisible}
      disabled={!showSatellite || !isVisible}
      tabIndex={!showSatellite || !isVisible ? -1 : undefined}
      onClick={() => commands.cancelOperation()}
    >
      <span className="ov-sat-glyph">
        <svg viewBox="0 0 20 20" aria-hidden="true" fill="none">
          <path
            d="M15 5L5 15M5 5L15 15"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
    </button>
  );

  // dot + breathing ring (left) | centered waveform (center) | balance spacer (right)
  const listeningRow = () => (
    <div className="sbase">
      <div className="sbase-l">
        {prefs.showStatusDot && (
          <span
            className={`sdot-halo ${captureReady ? "ready" : "arming"}`}
            style={
              captureReady
                ? {
                    transform: `scale(${(1 + voiceLevel * 0.28).toFixed(3)})`,
                  }
                : undefined
            }
          >
            <span className={`sdot ${captureReady ? "ready" : "arming"}`} />
          </span>
        )}
      </div>
      {waveform}
      <div className="sbase-r" />
    </div>
  );

  // spinner ring (left) | centered label (center) | balancing spacer (right)
  const workingRow = (label: string) => (
    <div className="sbase">
      <div className="sbase-l">
        <span className="sspinner" aria-hidden="true">
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            className="block overflow-visible"
          >
            <circle
              cx="12"
              cy="12"
              r="9.5"
              stroke="currentColor"
              strokeWidth="3"
              opacity="0.22"
            />
            <circle
              cx="12"
              cy="12"
              r="9.5"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              strokeDasharray={2 * Math.PI * 9.5}
              strokeDashoffset={2 * Math.PI * 9.5 * 0.72}
              transform="rotate(-90 12 12)"
            />
          </svg>
        </span>
      </div>
      <span className="swork-label">{label}</span>
      <div className="sbase-r" />
    </div>
  );

  const noticeRow = (
    <div className="sbase snotice">
      <NoticeBadgeIcon className="nglyph" />
      <span className="nlabel">{noticeTitle}</span>
    </div>
  );
  const noticeProbe = shownNotice && (
    <span ref={noticeProbeRef} className="nlabel nprobe" aria-hidden="true">
      {noticeTitle}
    </span>
  );
  const noticeClass = shownNotice ? `cnotice level-${shownNotice.level}` : "";
  const dismissNotice = shownNotice
    ? () => commands.dismissOverlayNotice()
    : undefined;

  // ---- Live overlay: main pill sculpts open + satellite circle splits right ----
  const liveNotice = state === "live_notice" ? shownNotice : null;
  if (state === "streaming" || liveNotice) {
    const hasText =
      streamText.committed.length > 0 || streamText.tentative.length > 0;
    const working = !liveNotice && phase === "working";
    const noticeText =
      liveNotice && !hasText
        ? (noticeDisplay(liveNotice.code).explanation?.(t) ?? liveNotice.detail)
        : null;
    const loadingNotice = !liveNotice && modelLoadSlow && !working && !hasText;
    const open = liveNotice
      ? hasText || !!noticeText
      : hasText || loadingNotice || (loadNoticeShown && !working);
    const collapsed = working && !hasText;
    const showSatellite = !liveNotice && prefs.showCancel;

    return (
      <div dir={direction} className={stageClass} style={accentStyle}>
        {gooDefs}
        {noticeProbe}
        <div
          key={session}
          data-state={gooActive ? "moving" : "rest"}
          className={`ov-island ${isVisible ? "show" : "leaving"} ${
            showSatellite ? "has-sat" : "no-sat"
          }`}
        >
          {/* Outer drop-shadow wrapper keeps shadow steady while goo toggles on/off */}
          <div className="ov-shadow-wrap">
            <div
              aria-hidden="true"
              className="ov-goo-bodies"
              style={gooActive ? { filter: `url(#${gooId})` } : undefined}
            >
              <div
                className={`ov-body-main ${open ? "open" : ""} ${
                  collapsed ? "working" : ""
                } ${noticeClass}`}
                style={liveNotice && !open ? { width: noticeWidth } : undefined}
              />
              {showSatellite && (
                <div
                  className={`ov-body-sat ${isVisible ? "split" : "merged"}`}
                />
              )}
            </div>
          </div>

          {/* Crisp foreground content layer (never blurred by the goo filter) */}
          <div className="ov-fg">
            <div
              className={`scard ${open ? "open" : ""} ${
                collapsed ? "working" : ""
              } ${isVisible ? "show" : "leaving"} ${noticeClass}`}
              style={liveNotice && !open ? { width: noticeWidth } : undefined}
              onClick={dismissNotice}
            >
              <div className="stext">
                <div className="stext-clip">
                  <div
                    className={`stext-cap ${overflowing ? "overflowing" : ""}`}
                    ref={capRef}
                    onScroll={handleStreamScroll}
                  >
                    <p>
                      {loadingNotice && (
                        <span className="sloading">
                          {t("overlay.loadingModel")}
                        </span>
                      )}
                      {noticeText && (
                        <span className="ndetail">{noticeText}</span>
                      )}
                      <span className="committed">
                        {streamText.committed ? streamText.committed + " " : ""}
                      </span>
                      <span className="tentative">{streamText.tentative}</span>
                      {!working && !loadingNotice && !liveNotice && (
                        <span className="scaret" />
                      )}
                    </p>
                  </div>
                </div>
              </div>
              {liveNotice
                ? noticeRow
                : working
                  ? workingRow(
                      workKind === "polishing"
                        ? t("overlay.processing")
                        : transcribingLabel,
                    )
                  : listeningRow()}
            </div>

            {showSatellite && renderSatellite(showSatellite)}
          </div>
        </div>
      </div>
    );
  }

  // ---- Minimal overlay: crisp compact pill + liquid detached cancel circle ----
  const working = state === "transcribing" || state === "processing";
  const workLabel =
    state === "processing" ? t("overlay.processing") : transcribingLabel;
  const showSatellite = !shownNotice && prefs.showCancel;

  return (
    <div dir={direction} className={stageClass} style={accentStyle}>
      {gooDefs}
      {noticeProbe}
      <div
        data-state={gooActive ? "moving" : "rest"}
        className={`ov-island ov-fade ${isVisible ? "show" : "leaving"} ${
          showSatellite ? "has-sat" : "no-sat"
        }`}
      >
        <div className="ov-shadow-wrap">
          <div
            aria-hidden="true"
            className="ov-goo-bodies"
            style={gooActive ? { filter: `url(#${gooId})` } : undefined}
          >
            <div
              className={`ov-body-main compact ${
                working && isVisible ? "cworking" : ""
              } ${noticeClass}`}
              style={shownNotice ? { width: noticeWidth } : undefined}
            />
            {showSatellite && (
              <div
                className={`ov-body-sat ${isVisible ? "split" : "merged"}`}
              />
            )}
          </div>
        </div>

        <div className="ov-fg">
          <div
            className={`scard compact ${
              working && isVisible ? "cworking" : ""
            } ${isVisible ? "show" : "leaving"} ${noticeClass}`}
            style={shownNotice ? { width: noticeWidth } : undefined}
            onClick={dismissNotice}
          >
            {shownNotice
              ? noticeRow
              : working
                ? workingRow(workLabel)
                : listeningRow()}
          </div>

          {showSatellite && renderSatellite(showSatellite)}
        </div>
      </div>
    </div>
  );
};

export default RecordingOverlay;
