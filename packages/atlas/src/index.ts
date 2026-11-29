import { readFileSync } from "node:fs";
import { parse } from "yaml";

export interface AtlasEvent {
  /** Stable slug, e.g. "turing-machine-1936". Referenced by curated timelines. */
  id: string;
  /**
   * Year, or year-month ("1956-07"). Negative years are BCE
   * (-3200 = 3200 BCE); "~" prefix marks an approximate date ("~-2500000").
   */
  date: string;
  title: string;
  summary: string;
  source: string;
}

export const eventsPath = new URL("../events.yaml", import.meta.url);

/** Loads events in file order (chronological). Index = position in the list. */
export function loadEvents(): AtlasEvent[] {
  return parse(readFileSync(eventsPath, "utf8")) as AtlasEvent[];
}
