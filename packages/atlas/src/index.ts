import { readdirSync, readFileSync } from "node:fs";
import { parse } from "yaml";

/**
 * A year as written in nature.yaml or history.yaml: `1943` (exact), `~-2400000000` (approximate),
 * `?1450` (uncertain) or `?~-2400000000` (approximate and uncertain).
 */
export type YearValue = number | string;

export interface AtlasEvent {
  /** Stable slug, e.g. "turing-computable-numbers". Referenced by curated timelines. */
  id: string;
  title: string;
  summary: string;
  /** Signed calendar year (negative = BCE). Prefix: "~" approximate, "?" uncertain, "?~" both. */
  start: YearValue;
  /** Optional end of the event's real duration (not an estimate range), same format as `start`. */
  end?: YearValue;
  source: string;
  note?: string;
  examples?: string[];
}

export interface Year {
  year: number;
  /** "~": the date is known only roughly. */
  approximate: boolean;
  /** "?": the date itself is doubtful or disputed. */
  uncertain: boolean;
}

const YEAR = /^(\?~|~|\?)?(-?\d+)$/;

/** Parses a `start`/`end` value; returns null if it is not a valid year. */
export function parseYear(value: unknown): Year | null {
  if (typeof value === "number" && Number.isInteger(value)) {
    return { year: value, approximate: false, uncertain: false };
  }
  if (typeof value === "string") {
    const m = YEAR.exec(value);
    if (m) {
      const flags = m[1] ?? "";
      return { year: Number(m[2]), approximate: flags.includes("~"), uncertain: flags.includes("?") };
    }
  }
  return null;
}

/** Human-readable form, e.g. "~2.4 billion years ago", "~2.4 billion years ago?" or "1943 CE". */
export function formatYear({ year, approximate, uncertain }: Year): string {
  const tilde = approximate ? "~" : "";
  const q = uncertain ? "?" : "";
  const bp = 1950 - year; // years before 1950, the convention used for "years ago" dates
  if (bp >= 1e9) return `${tilde}${+(bp / 1e9).toFixed(2)} billion years ago${q}`;
  if (bp >= 1e6) return `${tilde}${+(bp / 1e6).toFixed(2)} million years ago${q}`;
  if (bp >= 1.2e4) return `${tilde}${bp.toLocaleString("en-US")} years ago${q}`;
  return year < 0 ? `${tilde}${-year} BCE${q}` : `${tilde}${year} CE${q}`;
}

export const naturePath = new URL("../content/foundations/nature.yaml", import.meta.url);
export const historyPath = new URL("../content/foundations/history.yaml", import.meta.url);

/** Loads nature.yaml then history.yaml: one list in chronological order by start. Index = position in it. */
export function loadEvents(): AtlasEvent[] {
  return [naturePath, historyPath].flatMap((p) => parse(readFileSync(p, "utf8")) as AtlasEvent[]);
}

export interface AtlasAlgorithm {
  /** Stable slug, e.g. "backpropagation". */
  id: string;
  name: string;
  idea: string;
  /** Year of first publication, same format as an event's `start`. */
  year: YearValue;
  source: string;
  note?: string;
}

export const algorithmsPath = new URL("../content/foundations/algorithms.yaml", import.meta.url);

/** Loads algorithms in file order (chronological by year). */
export function loadAlgorithms(): AtlasAlgorithm[] {
  return parse(readFileSync(algorithmsPath, "utf8")) as AtlasAlgorithm[];
}

export const TRACKS = ["life", "animal", "human", "science", "machine"] as const;
export const CAPABILITIES = [
  "sensing", "signaling", "memory", "learning", "planning", "social",
  "language", "symbols", "tools", "computation", "energy", "body",
] as const;
export const ROLES = ["precondition", "step", "amplifier"] as const;
export const BASES = ["consensus", "hypothesis", "debated"] as const;

/** An interpretation of one Layer 1 event; see pathways.yaml for the field reference. */
export interface PathwayEntry {
  /** id of an event in nature.yaml or history.yaml. Exactly one of `event` and `algorithm` is set. */
  event?: string;
  /** id of an algorithm in algorithms.yaml. */
  algorithm?: string;
  track: (typeof TRACKS)[number];
  capability: (typeof CAPABILITIES)[number];
  role: (typeof ROLES)[number];
  basis: (typeof BASES)[number];
  contribution: string;
  /** Citation for the interpretation; expected for hypothesis and debated entries. */
  source?: string;
}

export const pathwaysPath = new URL("../content/pathways.yaml", import.meta.url);

/** Loads pathway entries in file order, which follows the event order (nature.yaml, then history.yaml). */
export function loadPathways(): PathwayEntry[] {
  return parse(readFileSync(pathwaysPath, "utf8")) as PathwayEntry[];
}

export const ASPECTS = [
  "setting", "body", "energy", "information", "behavior", "reproduction", "threats", "community",
] as const;

/** One sourced claim in a profile. */
export interface ProfileField {
  value: string;
  basis: (typeof BASES)[number];
  /** The work the claim or inference rests on. */
  source: string;
  /** Other credible views, as short strings. */
  alternatives?: string[];
}

/** A sourced description of one subject; see content/profiles for examples. */
export interface Profile {
  subject: string;
  setting?: Record<string, ProfileField>;
  body?: Record<string, ProfileField>;
  energy?: Record<string, ProfileField>;
  information?: Record<string, ProfileField>;
  behavior?: Record<string, ProfileField>;
  reproduction?: Record<string, ProfileField>;
  threats?: Record<string, ProfileField>;
  community?: Record<string, ProfileField>;
  /** What is not known, so a story does not invent it as fact. */
  open_questions?: string[];
}

export const profilesPath = new URL("../content/profiles/", import.meta.url);

/** Loads every profile, keyed by its file name, which is an event id. */
export function loadProfiles(): Map<string, Profile> {
  const profiles = new Map<string, Profile>();
  for (const file of readdirSync(profilesPath).sort()) {
    if (!file.endsWith(".yaml")) continue;
    const text = readFileSync(new URL(file, profilesPath), "utf8");
    profiles.set(file.slice(0, -".yaml".length), parse(text) as Profile);
  }
  return profiles;
}
