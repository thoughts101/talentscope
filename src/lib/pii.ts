const SECTION_HEADER_WORDS = new Set([
  "resume",
  "résumé",
  "curriculum",
  "vitae",
  "cv",
  "summary",
  "objective",
  "profile",
  "contact",
  "experience",
  "education",
  "skills",
  "about",
  "engineer",
  "developer",
  "manager",
  "director",
  "designer",
  "analyst",
  "consultant",
  "specialist",
  "senior",
  "junior",
  "lead",
]);

const NAME_WORD = /^[A-ZÀ-Ö][a-zà-öA-Z'-]*$|^[A-ZÀ-Ö'-]{2,}$/;

function looksLikeNameLine(line: string): boolean {
  const trimmed = line.trim();
  if (!trimmed || trimmed.includes("@") || /\d/.test(trimmed)) return false;

  const words = trimmed.split(/\s+/);
  if (words.length < 1 || words.length > 5) return false;

  const lowerWords = words.map((w) => w.toLowerCase().replace(/[.,]/g, ""));
  if (lowerWords.some((w) => SECTION_HEADER_WORDS.has(w))) return false;

  return words.every((w) => NAME_WORD.test(w));
}

function preserveCase(original: string, replacement: string): string {
  if (original === original.toUpperCase()) return replacement.toUpperCase();
  if (original[0] === original[0].toUpperCase()) {
    return replacement[0].toUpperCase() + replacement.slice(1);
  }
  return replacement;
}

const PRONOUN_MAP: Record<string, string> = {
  himself: "themself",
  herself: "themself",
  hers: "theirs",
  him: "them",
  his: "their",
  her: "their",
  he: "they",
  she: "they",
};

const HONORIFIC_RE = /\b(Mr|Mrs|Ms|Miss|Mx)\.?\s+/gi;
const BASE64_DATA_URI_RE = /data:[\w/+-]+;base64,[A-Za-z0-9+/=]+/g;
const BASE64_BLOB_RE = /\b[A-Za-z0-9+/]{80,}={0,2}\b/g;

/**
 * Deterministic, non-LLM redaction pass. Best-effort heuristic — only the
 * first couple of lines are checked for a name (standard resume layout),
 * so it will miss names in unusual formats. Run before any resume text is
 * sent to the model.
 */
export function redactResume(text: string): string {
  let result = text;

  const lines = result.split("\n");
  let nameLine: string | null = null;
  let checked = 0;
  for (const line of lines) {
    if (!line.trim()) continue;
    if (looksLikeNameLine(line)) {
      nameLine = line.trim();
      break;
    }
    checked += 1;
    if (checked >= 2) break;
  }

  if (nameLine) {
    const escaped = nameLine.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    result = result.replace(new RegExp(`\\b${escaped}\\b`, "g"), "[CANDIDATE]");
  }

  result = result.replace(HONORIFIC_RE, "");

  for (const key of Object.keys(PRONOUN_MAP).sort((a, b) => b.length - a.length)) {
    const replacement = PRONOUN_MAP[key];
    const regex = new RegExp(`\\b${key}\\b`, "gi");
    result = result.replace(regex, (match) => preserveCase(match, replacement));
  }

  result = result.replace(BASE64_DATA_URI_RE, "[REDACTED_BINARY]");
  result = result.replace(BASE64_BLOB_RE, "[REDACTED_BINARY]");

  return result;
}
