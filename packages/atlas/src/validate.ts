import { BASES, CAPABILITIES, loadEmergence, loadEvents, parseYear, ROLES, TRACKS } from "./index.js";

const REQUIRED = ["id", "title", "summary", "source"] as const;
const OPTIONAL_STRING = ["note"] as const;
const KNOWN = new Set([...REQUIRED, ...OPTIONAL_STRING, "start", "end", "examples"]);

const errors: string[] = [];
const events = loadEvents();
const seen = new Set<string>();
let prev: { id: string; year: number } | undefined;

events.forEach((e, i) => {
  const where = `#${i + 1} (${e?.id ?? "?"})`;

  for (const f of REQUIRED) {
    if (typeof e?.[f] !== "string" || e[f].trim() === "") {
      errors.push(`${where}: missing or non-string "${f}"`);
    }
  }
  for (const f of OPTIONAL_STRING) {
    if (e?.[f] !== undefined && (typeof e[f] !== "string" || e[f]!.trim() === "")) {
      errors.push(`${where}: "${f}" must be a non-empty string`);
    }
  }
  if (e?.examples !== undefined &&
      (!Array.isArray(e.examples) || e.examples.some((x) => typeof x !== "string" || x.trim() === ""))) {
    errors.push(`${where}: "examples" must be a list of non-empty strings`);
  }
  for (const key of Object.keys(e ?? {})) {
    if (!KNOWN.has(key)) errors.push(`${where}: unknown field "${key}"`);
  }

  if (typeof e?.id === "string") {
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(e.id)) errors.push(`${where}: id must be a lowercase slug`);
    if (seen.has(e.id)) errors.push(`${where}: duplicate id`);
    seen.add(e.id);
  }

  const start = parseYear(e?.start);
  if (!start) {
    errors.push(`${where}: bad start "${e?.start}" (use 1943, -3300, ~-2400000000, ?1450 or ?~-2400000000)`);
    return;
  }
  if (e.end !== undefined) {
    const end = parseYear(e.end);
    if (!end) errors.push(`${where}: bad end "${e.end}"`);
    else if (end.year < start.year) errors.push(`${where}: end is before start`);
  }
  if (prev && start.year < prev.year) {
    errors.push(`${where}: out of order, starts before "${prev.id}"`);
  }
  prev = { id: e.id, year: start.year };
});

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
// ---- emergence.yaml (interpretation layer)
const position = new Map(events.map((e, i) => [e.id, i]));
const emergence = loadEmergence();
const E_KNOWN = new Set(["event", "track", "capability", "role", "basis", "contribution", "source"]);
const E_ENUMS = { track: TRACKS, capability: CAPABILITIES, role: ROLES, basis: BASES } as const;
const eErrors: string[] = [];
const eSeen = new Set<string>();
let ePrev = -1;
let uncited = 0;

emergence.forEach((x, i) => {
  const where = `emergence #${i + 1} (${x?.event ?? "?"})`;
  for (const key of Object.keys(x ?? {})) {
    if (!E_KNOWN.has(key)) eErrors.push(`${where}: unknown field "${key}"`);
  }
  for (const [f, allowed] of Object.entries(E_ENUMS)) {
    if (!(allowed as readonly string[]).includes((x as unknown as Record<string, string>)?.[f])) {
      eErrors.push(`${where}: "${f}" must be one of ${allowed.join(", ")}`);
    }
  }
  if (typeof x?.contribution !== "string" || x.contribution.trim() === "") {
    eErrors.push(`${where}: missing "contribution"`);
  }
  if (x?.source !== undefined && (typeof x.source !== "string" || x.source.trim() === "")) {
    eErrors.push(`${where}: "source" must be a non-empty string`);
  }
  if (x?.basis !== "consensus" && !x?.source) uncited++;

  const at = position.get(x?.event);
  if (at === undefined) {
    eErrors.push(`${where}: no such event in foundation.yaml`);
    return;
  }
  if (eSeen.has(x.event)) eErrors.push(`${where}: duplicate event`);
  eSeen.add(x.event);
  if (at < ePrev) eErrors.push(`${where}: out of order, not in foundation.yaml order`);
  ePrev = at;
});

if (eErrors.length) {
  console.error(eErrors.join("\n"));
  process.exit(1);
}
console.log(`atlas: ${events.length} events OK`);
console.log(`emergence: ${emergence.length} entries OK`);
if (uncited) console.warn(`emergence: ${uncited} hypothesis/debated entries still need a source`);
