// Validates Sayro's bundled model catalog (src-tauri/src/catalog/catalog.json),
// which is shared directly by both the Rust backend and src/lib/models/sayroCatalog.ts.
//
//   bun run sync:catalog    validate the bundled catalog.json
//   bun run check:catalog   fail if the bundled catalog.json is invalid (CI)
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const target = fileURLToPath(
  new URL("../src-tauri/src/catalog/catalog.json", import.meta.url),
);

interface BundledCatalog {
  schema?: number;
  models?: Array<{ id?: string }>;
  languageDetector?: unknown;
  methodology?: unknown;
  results?: unknown;
}

const raw = readFileSync(target, "utf8");
const parsed = JSON.parse(raw) as BundledCatalog;

if (parsed.schema !== 2) {
  console.error(
    `src-tauri/src/catalog/catalog.json has unexpected schema ${String(parsed.schema)} (expected 2)`,
  );
  process.exit(1);
}

if (!Array.isArray(parsed.models) || parsed.models.length === 0) {
  console.error(
    "src-tauri/src/catalog/catalog.json must contain a non-empty models array",
  );
  process.exit(1);
}

if (
  typeof parsed.languageDetector !== "string" ||
  !parsed.models.some((m) => m.id === parsed.languageDetector)
) {
  console.error(
    "src-tauri/src/catalog/catalog.json languageDetector must reference a valid model id",
  );
  process.exit(1);
}

if (!parsed.methodology || typeof parsed.methodology !== "object") {
  console.error(
    "src-tauri/src/catalog/catalog.json is missing methodology metadata",
  );
  process.exit(1);
}

if (!parsed.results || typeof parsed.results !== "object") {
  console.error("src-tauri/src/catalog/catalog.json is missing results data");
  process.exit(1);
}

console.log(
  `catalog.json is valid (schema v${parsed.schema}, ${parsed.models.length} models)`,
);
