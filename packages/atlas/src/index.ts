import { readFileSync } from "node:fs";
import { parse } from "yaml";

/** A year as written in events.yaml: `1943` (exact) or `"~-2400000000"` (approximate). */
export type YearValue = number | string;

export interface AtlasEvent {
  /** Stable slug, e.g. "turing-computable-numbers". Referenced by curated timelines. */
  id: string;
  title: string;
  summary: string;
  /** Signed calendar year (negative = BCE); "~" prefix means approximate. */
  start: YearValue;
  /** Optional end of a span, same format as `start`. */
  end?: YearValue;
  source: string;
  note?: string;
  examples?: string[];
}

export interface Year {
  year: number;
  approximate: boolean;
}

const YEAR = /^(~)?(-?\d+)$/;

/** Parses a `start`/`end` value; returns null if it is not a valid year. */
export function parseYear(value: unknown): Year | null {
  if (typeof value === "number" && Number.isInteger(value)) {
    return { year: value, approximate: false };
  }
  if (typeof value === "string") {
    const m = YEAR.exec(value);
    if (m) return { year: Number(m[2]), approximate: m[1] === "~" };
  }
  return null;
}

/** Human-readable form, e.g. "~2.4 billion years ago" or "1943 CE". */
export function formatYear({ year, approximate }: Year): string {
  const tilde = approximate ? "~" : "";
  const ago = -year;
  if (ago >= 1e9) return `${tilde}${+(ago / 1e9).toFixed(2)} billion years ago`;
  if (ago >= 1e6) return `${tilde}${+(ago / 1e6).toFixed(2)} million years ago`;
  if (ago >= 1e4) return `${tilde}${ago.toLocaleString("en-US")} years ago`;
  return year < 0 ? `${tilde}${ago} BCE` : `${tilde}${year} CE`;
}

export const eventsPath = new URL("../events.yaml", import.meta.url);

/** Loads events in file order (chronological by start). Index = position in the list. */
export function loadEvents(): AtlasEvent[] {
  return parse(readFileSync(eventsPath, "utf8")) as AtlasEvent[];
}
