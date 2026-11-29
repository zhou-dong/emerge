import { readFileSync } from "node:fs";
import { parse } from "yaml";

/**
 * A year as written in events.yaml: `1943` (exact), `~-2400000000` (approximate),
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

export const eventsPath = new URL("../events.yaml", import.meta.url);

/** Loads events in file order (chronological by start). Index = position in the list. */
export function loadEvents(): AtlasEvent[] {
  return parse(readFileSync(eventsPath, "utf8")) as AtlasEvent[];
}
