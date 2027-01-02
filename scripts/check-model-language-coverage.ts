import catalog from "../src-tauri/src/catalog/catalog.json";
import { LANGUAGES, supportsLanguage } from "../src/lib/constants/languages.ts";

interface CatalogModel {
  name: string;
  role: string;
  languages?: string[];
}

const failures: string[] = [];

// These code variants must share one saved language so switching model families
// keeps it. Mirrors `canonical_language_code` in src-tauri/src/managers/model.rs.
for (const [a, b] of [
  ["no", "nb"],
  ["tl", "fil"],
  ["iw", "he"],
  ["jw", "jv"],
]) {
  if (!supportsLanguage([a], b) || !supportsLanguage([b], a)) {
    failures.push(`Language code \`${a}\` must remain equivalent to \`${b}\``);
  }
}

// Only transcription models reach the language picker; the catalog also lists
// the language-ID, VAD and diarization models transcribe.cpp publishes.
const transcriptionModels = (catalog.models as CatalogModel[]).filter(
  (model) => model.role === "asr",
);

for (const model of transcriptionModels) {
  const supported = LANGUAGES.filter((language) =>
    supportsLanguage(model.languages ?? [], language.code),
  );
  if (supported.length === 0) {
    failures.push(
      `${model.name}: supports none of Sayro's languages (${LANGUAGES.map((l) => l.code).join(", ")})`,
    );
  }
}

if (failures.length > 0) {
  console.error("Model language coverage check failed:\n");
  for (const failure of failures) console.error(`  - ${failure}`);
  process.exit(1);
}

console.log(
  `Model language coverage: all ${transcriptionModels.length} catalog ASR models support at least one of ${LANGUAGES.length} frontend languages (${LANGUAGES.map((l) => l.code).join(", ")})`,
);
