/**
 * Sayro's self-contained speech model catalog, grading, and recommendation engine.
 * Replaces the external `@handy-computer/models` npm package by reading Sayro's
 * own bundled `src-tauri/src/catalog/catalog.json` directly.
 */
import bundled from "../../../src-tauri/src/catalog/catalog.json";

export const MODEL_ROLES = ["asr", "langid", "vad", "diarize", "turn"] as const;
export type ModelRole = (typeof MODEL_ROLES)[number];
export type TimestampGranularity = "segment" | "word" | "token";
export type LongFormStrategy = "chunked-unbounded" | "hard-cap" | "soft-window";

export interface StreamingPreset {
  readonly name: string;
  readonly leftMs: number | null;
  readonly chunkMs: number | null;
  readonly rightMs: number | null;
  readonly lookaheadMs: number | null;
  readonly default: boolean;
}

export interface ModelFile {
  readonly filename: string;
  readonly size: number;
  readonly sha256: string;
}

export interface CatalogModel {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  readonly repository: string;
  readonly revision: string;
  readonly previousRevisions: readonly string[];
  readonly license: string;
  readonly family: string;
  readonly parameters: string | null;
  readonly languages: readonly string[];
  readonly capabilities: {
    readonly streaming: boolean;
    readonly translate: boolean;
    readonly languageDetection: boolean;
    readonly timestamps: boolean;
    readonly diarize?: boolean;
  };
  readonly streaming?: {
    readonly mode: string | null;
    readonly presets: readonly StreamingPreset[];
  } | null;
  readonly translation?: {
    readonly targets: readonly string[] | null;
    readonly pairs: readonly (readonly [string, string])[] | null;
  } | null;
  readonly timestampGranularities?: readonly TimestampGranularity[];
  readonly maxSpeakers?: number | null;
  readonly maxAudioSeconds?: number | null;
  readonly longFormStrategy?: LongFormStrategy | null;
  readonly quant: string;
  readonly role: ModelRole;
  readonly curated: boolean;
  readonly minEngine?: string;
  readonly files: Readonly<Record<string, ModelFile>>;
}

export interface Methodology {
  readonly dictationSeconds: number;
  readonly speedTradeErrorShare: number;
  readonly errorOffsetPercent: number;
  readonly instantWaitSeconds: number;
  readonly worstLanguageWeight: number;
  readonly streamingErrorDiscount: number;
  readonly overallMaxWaitSeconds: number;
  readonly maxLanguageErrorPercent: number;
  readonly noteMinErrorPercent: number;
  readonly experimentalMaxErrorPercent: number;
  readonly fastCpuMaxWaitSeconds: number;
  readonly accurateMaxWaitSeconds: number;
}

export type MachineTier = "accelerated" | "cpu";

export interface AccuracyCell {
  readonly error: number;
  readonly ciLower?: number;
}

export interface ModelResults {
  readonly accuracy: Readonly<Record<string, AccuracyCell>>;
  readonly performance: Readonly<Partial<Record<MachineTier, number>>>;
}

export interface CatalogData {
  readonly schema: 2;
  readonly transcribeCpp: string;
  readonly methodology: Methodology;
  readonly benchmarks: unknown;
  readonly languageDetector: string;
  readonly englishPicks?: {
    readonly best: string;
    readonly fast: string;
    readonly accurate: string;
  };
  readonly models: readonly CatalogModel[];
  readonly results: Readonly<Record<string, ModelResults>>;
}

export type AccuracyLetter = "A" | "B" | "C" | "D" | "F";
export interface AccuracyGrade {
  letter: AccuracyLetter;
  label: string;
}

export type RecommendationRole = "best" | "fast" | "accurate";
export type RecommendationStatus =
  | "eligible"
  | "experimental"
  | "unsupported"
  | "unbenchmarked";

export interface ModelBenchmark {
  error: number;
  waitSeconds: number;
  usable: boolean;
  manual: boolean;
}

export interface ModelRecommendation {
  model: CatalogModel;
  roles: RecommendationRole[];
  status: RecommendationStatus;
  error?: number;
  waitSeconds?: number;
  withinFastWaitTarget?: boolean;
  worstLanguage?: string;
  worstError?: number;
  overFloor?: boolean;
  nearFloor?: boolean;
}

export interface LanguageModel {
  languages: readonly string[];
  capabilities: { readonly languageDetection: boolean };
}

export type DetectPolicy = { kind: "native" | "unsupported" };
export type AutoLanguagePolicy =
  | DetectPolicy
  | { kind: "detect"; languages: string[]; allowed: string[] };

export interface BestScoreInput {
  error: number;
  worstError: number;
  waitSeconds: number;
  streaming: boolean;
}

// --- Languages ---
const LANGUAGE_ALIASES: Record<string, string> = {
  tl: "fil",
  no: "nb",
  iw: "he",
  jw: "jv",
};

export function canonicalLanguage(language: string): string {
  return language.trim().toLowerCase().split("-", 1)[0] ?? "";
}

export function languageIdentity(language: string): string {
  const base = canonicalLanguage(language);
  return LANGUAGE_ALIASES[base] ?? base;
}

export function resolveModelLanguage(
  model: Pick<CatalogModel, "languages">,
  language: string,
): string | undefined {
  const trimmed = language.trim().toLowerCase();
  const exact = model.languages.find((code) => code.toLowerCase() === trimmed);
  return (
    exact ??
    model.languages.find(
      (code) => languageIdentity(code) === languageIdentity(language),
    )
  );
}

// --- Catalog helpers ---
const languageNames = new Intl.DisplayNames(["en"], { type: "language" });

export function displayLanguage(language: string): string {
  if (canonicalLanguage(language) === "zh") return "Mandarin (Chinese)";
  try {
    return languageNames.of(language) ?? language;
  } catch {
    return language;
  }
}

export function modelMatchesLanguage(
  model: Pick<CatalogModel, "languages">,
  language: string,
): boolean {
  return resolveModelLanguage(model, language) !== undefined;
}

function preferredLanguageMatchCount(
  model: CatalogModel,
  preferredLanguages: readonly string[],
): number {
  return [...new Set(preferredLanguages.map(languageIdentity))].filter(
    (language) => modelMatchesLanguage(model, language),
  ).length;
}

export function rankCatalogModels(
  models: readonly CatalogModel[],
  preferredLanguages: readonly string[] = [],
  isDownloaded: (model: CatalogModel) => boolean = () => false,
): CatalogModel[] {
  return [...models].sort(
    (left, right) =>
      preferredLanguageMatchCount(right, preferredLanguages) -
        preferredLanguageMatchCount(left, preferredLanguages) ||
      Number(isDownloaded(right)) - Number(isDownloaded(left)) ||
      left.name.localeCompare(right.name),
  );
}

export function modelFile(model: CatalogModel): ModelFile {
  const file = model.files[model.quant];
  if (!file) throw new Error(`${model.id} has no ${model.quant} file`);
  return file;
}

export function catalogModelSearchText(model: CatalogModel): string {
  return [model.id, model.name, model.family, model.parameters ?? ""]
    .join(" ")
    .toLowerCase();
}

export function formatBinarySize(bytes: number): string {
  if (bytes >= 1024 ** 3) {
    return `${(bytes / 1024 ** 3).toFixed(bytes >= 10 * 1024 ** 3 ? 0 : 1)} GiB`;
  }
  return `${Math.round(bytes / (1024 * 1024))} MiB`;
}

export function compareEngineVersions(left: string, right: string): number {
  const parse = (version: string) =>
    version
      .trim()
      .replace(/^v/, "")
      .split(/[.+-]/, 3)
      .map((part) => Number.parseInt(part, 10) || 0);
  const [a, b] = [parse(left), parse(right)];
  for (let index = 0; index < 3; index++) {
    const difference = (a[index] ?? 0) - (b[index] ?? 0);
    if (difference !== 0) return difference;
  }
  return 0;
}

export function modelsForEngine(
  models: readonly CatalogModel[],
  engineVersion: string,
): CatalogModel[] {
  return models.filter(
    (model) =>
      model.minEngine === undefined ||
      compareEngineVersions(model.minEngine, engineVersion) <= 0,
  );
}

// --- Language detection helpers ---
function buildDetectorCodes(detector: CatalogModel): Map<string, string> {
  return new Map(
    detector.languages.map((code) => [languageIdentity(code), code]),
  );
}

function getDetectorLanguageCode(
  codes: Map<string, string>,
  language: string,
): string | undefined {
  return codes.get(languageIdentity(language));
}

export function requiresLanguageDetector(model: LanguageModel): boolean {
  return (
    !model.capabilities.languageDetection &&
    new Set(model.languages.map(languageIdentity)).size > 1
  );
}

function compatiblePreferences(
  model: LanguageModel,
  preferred: readonly string[],
): string[] {
  const byIdentity = new Map<string, string>();
  for (const preference of preferred) {
    const language = resolveModelLanguage(model, preference);
    if (language !== undefined && !byIdentity.has(languageIdentity(language))) {
      byIdentity.set(languageIdentity(language), language);
    }
  }
  return [...byIdentity.values()];
}

function getUndetectablePreferences(
  codes: Map<string, string>,
  model: LanguageModel,
  preferred: readonly string[],
): string[] {
  if (!requiresLanguageDetector(model)) return [];
  return compatiblePreferences(model, preferred).filter(
    (language) => getDetectorLanguageCode(codes, language) === undefined,
  );
}

function resolveAutoLanguagePolicy(
  codes: Map<string, string>,
  model: LanguageModel,
  preferred: readonly string[],
): AutoLanguagePolicy {
  if (model.capabilities.languageDetection) return { kind: "native" };
  const languages = compatiblePreferences(model, preferred);
  const allowed = languages.map((language) =>
    getDetectorLanguageCode(codes, language),
  );
  if (languages.length < 2 || allowed.includes(undefined)) {
    return { kind: "unsupported" };
  }
  return { kind: "detect", languages, allowed: allowed as string[] };
}

// --- Grades & recommendations ---
const ACCURACY_CEILINGS = { A: 5, B: 10, C: 20, D: 30 } as const;
const SUB_GRADE_STEP = Math.cbrt(2);

export function accuracyGrade(errorPercent: number): AccuracyGrade {
  if (errorPercent >= ACCURACY_CEILINGS.D) return { letter: "F", label: "F" };
  if (errorPercent >= ACCURACY_CEILINGS.C) return { letter: "D", label: "D" };
  const letters: readonly [AccuracyLetter, number][] = [
    ["A", ACCURACY_CEILINGS.A],
    ["B", ACCURACY_CEILINGS.B],
    ["C", ACCURACY_CEILINGS.C],
  ];
  const [letter, ceiling] = letters.find(([, limit]) => errorPercent < limit)!;
  const modifier =
    errorPercent < ceiling / SUB_GRADE_STEP ** 2
      ? "+"
      : errorPercent < ceiling / SUB_GRADE_STEP
        ? ""
        : "-";
  return { letter, label: `${letter}${modifier}` };
}

export const BENCHMARK_DICTATION_SECONDS = 30;
const SPEED_CUTOFF_SECONDS = [1.5, 3, 5, 10, 20] as const;
export const SPEED_METER_STEPS = SPEED_CUTOFF_SECONDS.length;

export function speedMeterLevel(processingSeconds: number): number {
  return SPEED_CUTOFF_SECONDS.filter((cutoff) => processingSeconds < cutoff)
    .length;
}

export function bestScore(
  methodology: Methodology,
  model: BestScoreInput,
): number {
  const weight = methodology.worstLanguageWeight;
  const blended = (1 - weight) * model.error + weight * model.worstError;
  const accuracy = model.streaming
    ? blended * (1 - methodology.streamingErrorDiscount)
    : blended;
  const beta =
    Math.log(1 / (1 - methodology.speedTradeErrorShare)) / Math.log(3);
  return (
    Math.log(accuracy + methodology.errorOffsetPercent) +
    beta * Math.log(Math.max(model.waitSeconds, methodology.instantWaitSeconds))
  );
}

export function frontierModelIds(
  benchmarks: Map<string, ModelBenchmark>,
): Set<string> {
  const usable = [...benchmarks]
    .filter(([, benchmark]) => benchmark.usable)
    .map(([id, benchmark]) => ({
      id,
      error: benchmark.error,
      wait: benchmark.waitSeconds,
    }));
  return new Set(
    usable
      .filter(
        (candidate) =>
          !usable.some(
            (other) =>
              other.error <= candidate.error &&
              other.wait <= candidate.wait &&
              (other.error < candidate.error || other.wait < candidate.wait),
          ),
      )
      .map((candidate) => candidate.id),
  );
}

interface CatalogContext {
  methodology: Methodology;
  results: Readonly<Record<string, ModelResults>>;
  detectorCodes: Map<string, string>;
}

interface ScoredCandidate {
  model: CatalogModel;
  error: number;
  worstLanguage: string;
  worstError: number;
  worstCiLower?: number;
  waitSeconds: number;
  cpuWaitSeconds?: number;
  manual: boolean;
  score: number;
}

function scoreModels(
  context: CatalogContext,
  models: readonly CatalogModel[],
  languages: readonly string[],
): ScoredCandidate[] {
  const wanted = [...new Set(languages.map(languageIdentity))];
  const method = context.methodology;
  const scored: ScoredCandidate[] = [];
  if (wanted.length === 0) return scored;
  for (const model of models) {
    if (!wanted.every((language) => modelMatchesLanguage(model, language))) {
      continue;
    }
    const data = context.results[model.id];
    const cells = wanted.map((language) => data?.accuracy[language]);
    const xrt = data?.performance.accelerated;
    if (!data || !xrt || cells.some((cell) => cell === undefined)) continue;
    const accuracyCells = cells as AccuracyCell[];
    const numericErrors = accuracyCells.map((cell) => cell.error);
    const error = Math.exp(
      numericErrors.reduce((sum, value) => sum + Math.log(value), 0) /
        numericErrors.length,
    );
    const waitSeconds = method.dictationSeconds / xrt;
    const cpuXrt = data.performance.cpu;
    const worstError = Math.max(...numericErrors);
    const worstIndex = numericErrors.indexOf(worstError);
    scored.push({
      model,
      error,
      worstLanguage: wanted[worstIndex],
      worstError,
      worstCiLower: accuracyCells[worstIndex].ciLower,
      waitSeconds,
      cpuWaitSeconds: cpuXrt ? method.dictationSeconds / cpuXrt : undefined,
      manual:
        wanted.length > 1 &&
        getUndetectablePreferences(context.detectorCodes, model, languages)
          .length > 0,
      score: bestScore(method, {
        error,
        worstError,
        waitSeconds,
        streaming: model.capabilities.streaming,
      }),
    });
  }
  return scored;
}

function lowest<T>(
  items: readonly T[],
  key: (item: T) => number,
): T | undefined {
  let best: T | undefined;
  for (const item of items) {
    if (best === undefined || key(item) < key(best)) best = item;
  }
  return best;
}

function recommendModelsImpl(
  context: CatalogContext,
  models: readonly CatalogModel[],
  languages: readonly string[],
): ModelRecommendation[] {
  if (languages.length === 0) return [];
  const scored = scoreModels(context, models, languages);
  if (scored.length === 0) {
    const wanted = [...new Set(languages.map(languageIdentity))];
    const speaking = models.filter((model) =>
      wanted.every((language) => modelMatchesLanguage(model, language)),
    );
    const detecting = speaking.filter(
      (model) =>
        wanted.length === 1 ||
        getUndetectablePreferences(context.detectorCodes, model, languages)
          .length === 0,
    );
    const model = rankCatalogModels(
      detecting.length ? detecting : speaking,
      wanted,
    )[0];
    return model
      ? [
          {
            model,
            roles: ["best", "fast", "accurate"],
            status: "unbenchmarked",
          },
        ]
      : [];
  }

  const method = context.methodology;
  const byError = (c: ScoredCandidate) => c.error;
  const byScore = (c: ScoredCandidate) => c.score;
  const withinFloor = scored.filter(
    (c) => c.worstError < method.maxLanguageErrorPercent,
  );
  const detectingWithinFloor = withinFloor.filter((c) => !c.manual);
  const hasUsableModel = withinFloor.length > 0;
  const pool = detectingWithinFloor.length
    ? detectingWithinFloor
    : hasUsableModel
      ? withinFloor
      : scored;

  const overall = (
    hasUsableModel
      ? (lowest(
          pool.filter((c) => c.waitSeconds <= method.overallMaxWaitSeconds),
          byScore,
        ) ??
        lowest(
          pool.filter((c) => c.waitSeconds <= method.accurateMaxWaitSeconds),
          byScore,
        ) ??
        lowest(pool, (c) => c.waitSeconds + c.error / 1000))
      : lowest(pool, (c) => c.worstError + c.error / 1000)
  )!;

  const onCpu = pool.filter((c) => c.cpuWaitSeconds !== undefined);
  const fast = hasUsableModel
    ? (lowest(
        onCpu.filter((c) => c.cpuWaitSeconds! <= method.fastCpuMaxWaitSeconds),
        byError,
      ) ??
      lowest(onCpu, (c) => c.cpuWaitSeconds! + c.error / 1000) ??
      overall)
    : overall;

  const accurate = hasUsableModel
    ? (lowest(
        pool.filter((c) => c.waitSeconds <= method.accurateMaxWaitSeconds),
        byError,
      ) ??
      lowest(pool, byError) ??
      overall)
    : overall;

  const byId = new Map<string, ModelRecommendation>();
  for (const [candidate, role] of [
    [overall, "best"],
    [fast, "fast"],
    [accurate, "accurate"],
  ] as const) {
    const current = byId.get(candidate.model.id);
    if (current) current.roles.push(role);
    else {
      byId.set(candidate.model.id, {
        model: candidate.model,
        roles: [role],
        status: hasUsableModel
          ? "eligible"
          : candidate.worstError < method.experimentalMaxErrorPercent ||
              (candidate.worstCiLower !== undefined &&
                candidate.worstCiLower <= method.experimentalMaxErrorPercent)
            ? "experimental"
            : "unsupported",
        error: candidate.error,
        waitSeconds: candidate.waitSeconds,
        withinFastWaitTarget:
          candidate.cpuWaitSeconds !== undefined &&
          candidate.cpuWaitSeconds <= method.fastCpuMaxWaitSeconds,
        worstLanguage: candidate.worstLanguage,
        worstError: candidate.worstError,
        overFloor: candidate.worstError >= method.maxLanguageErrorPercent,
        nearFloor:
          candidate.worstError >= method.noteMinErrorPercent &&
          candidate.worstError < method.maxLanguageErrorPercent,
      });
    }
  }
  return [...byId.values()];
}

export function createCatalog(data: CatalogData) {
  if (data.schema !== 2) {
    throw new Error(`Unsupported catalog schema ${String(data.schema)}`);
  }
  const byId = new Map(data.models.map((model) => [model.id, model]));
  const languageDetectionModel = byId.get(data.languageDetector);
  if (!languageDetectionModel) {
    throw new Error(
      `Catalog has no language detector ${data.languageDetector}`,
    );
  }
  const context: CatalogContext = {
    methodology: data.methodology,
    results: data.results,
    detectorCodes: buildDetectorCodes(languageDetectionModel),
  };
  const curatedModels = data.models.filter(
    (model) => model.curated && model.role === "asr",
  );
  return {
    data,
    transcribeCpp: data.transcribeCpp,
    methodology: data.methodology,
    models: data.models,
    curatedModels,
    languageDetectionModel,
    getModel: (id: string) => byId.get(id),
    recommend: (
      languages: readonly string[],
      options: { engineVersion?: string } = {},
    ) =>
      recommendModelsImpl(
        context,
        options.engineVersion
          ? modelsForEngine(curatedModels, options.engineVersion)
          : curatedModels,
        languages,
      ),
    recommendModels: (
      models: readonly CatalogModel[],
      languages: readonly string[],
    ) => recommendModelsImpl(context, models, languages),
    benchmarkModels: (
      models: readonly CatalogModel[],
      languages: readonly string[],
    ) => {
      const floor = context.methodology.maxLanguageErrorPercent;
      return new Map<string, ModelBenchmark>(
        scoreModels(context, models, languages).map((candidate) => [
          candidate.model.id,
          {
            error: candidate.error,
            waitSeconds: candidate.waitSeconds,
            usable: candidate.worstError < floor,
            manual: candidate.manual,
          },
        ]),
      );
    },
    getPreferredRecommendationLanguages: (
      models: readonly CatalogModel[] = curatedModels,
    ) => {
      const languages = new Set(
        models.flatMap((model) => model.languages.map(languageIdentity)),
      );
      return [...languages]
        .filter((language) => {
          const status = recommendModelsImpl(context, models, [language])[0]
            ?.status;
          return status === "eligible" || status === "experimental";
        })
        .sort((left, right) => {
          if (left === "en") return -1;
          if (right === "en") return 1;
          return displayLanguage(left).localeCompare(displayLanguage(right));
        });
    },
    languageAccuracyGrade: (model: CatalogModel, language: string) => {
      const cell =
        context.results[model.id]?.accuracy[languageIdentity(language)];
      return cell ? accuracyGrade(cell.error) : undefined;
    },
    modelWaitSeconds: (
      model: CatalogModel,
      tier: MachineTier = "accelerated",
    ) => {
      const xrt = context.results[model.id]?.performance[tier];
      return xrt ? BENCHMARK_DICTATION_SECONDS / xrt : undefined;
    },
    comfortableRealTimeFactor:
      data.methodology.dictationSeconds /
      data.methodology.overallMaxWaitSeconds,
    experimentalMaxErrorPercent: data.methodology.experimentalMaxErrorPercent,
    detectorLanguageCode: (language: string) =>
      getDetectorLanguageCode(context.detectorCodes, language),
    undetectablePreferences: (
      model: LanguageModel,
      preferred: readonly string[],
    ) => getUndetectablePreferences(context.detectorCodes, model, preferred),
    autoLanguagePolicy: (model: LanguageModel, preferred: readonly string[]) =>
      resolveAutoLanguagePolicy(context.detectorCodes, model, preferred),
  };
}

export type Catalog = ReturnType<typeof createCatalog>;

export const catalog = createCatalog(bundled as unknown as CatalogData);
export const TRANSCRIBE_CPP_VERSION = catalog.transcribeCpp;
export const ALL_MODELS = catalog.models;
export const CURATED_MODELS = catalog.curatedModels;
export const LANGUAGE_DETECTION_MODEL = catalog.languageDetectionModel;
export const COMFORTABLE_REAL_TIME_FACTOR = catalog.comfortableRealTimeFactor;
export const EXPERIMENTAL_MAX_ERROR_PERCENT =
  catalog.experimentalMaxErrorPercent;
export const {
  getModel,
  recommend,
  recommendModels,
  benchmarkModels,
  getPreferredRecommendationLanguages,
  languageAccuracyGrade,
  modelWaitSeconds,
  detectorLanguageCode,
  undetectablePreferences,
  autoLanguagePolicy,
} = catalog;
