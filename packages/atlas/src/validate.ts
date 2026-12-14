import { ASPECTS, BASES, CAPABILITIES, loadAlgorithms, loadEvents, loadPathways, loadProfiles, parseYear, ROLES, TRACKS } from "./index.js";
import type { ProfileField } from "./index.js";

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
// ---- pathways.yaml (interpretation layer)
const position = new Map(events.map((e, i) => [e.id, i]));
const algorithmPosition = new Map(loadAlgorithms().map((a, i) => [a.id, i]));
const pathways = loadPathways();
const E_KNOWN = new Set(["event", "algorithm", "track", "capability", "role", "basis", "contribution", "source"]);
const E_ENUMS = { track: TRACKS, capability: CAPABILITIES, role: ROLES, basis: BASES } as const;
const eErrors: string[] = [];
const eSeen = new Set<string>();
let ePrev = -1;
let aPrev = -1;

pathways.forEach((x, i) => {
  const where = `pathways #${i + 1} (${x?.event ?? x?.algorithm ?? "?"})`;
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
  if (x?.basis !== "consensus" && !x?.source) {
    eErrors.push(`${where}: "${x?.basis}" entries need a source`);
  }

  if ((x?.event === undefined) === (x?.algorithm === undefined)) {
    eErrors.push(`${where}: set exactly one of "event" and "algorithm"`);
    return;
  }
  const isEvent = x.event !== undefined;
  const id = (isEvent ? x.event : x.algorithm) as string;
  const at = (isEvent ? position : algorithmPosition).get(id);
  if (at === undefined) {
    eErrors.push(`${where}: no such ${isEvent ? "event in nature.yaml or history.yaml" : "algorithm in algorithms.yaml"}`);
    return;
  }
  if (eSeen.has(id)) eErrors.push(`${where}: duplicate entry`);
  eSeen.add(id);
  if (isEvent) {
    if (aPrev >= 0) eErrors.push(`${where}: event entries must come before algorithm entries`);
    if (at < ePrev) eErrors.push(`${where}: out of order, not in event order`);
    ePrev = at;
  } else {
    if (at < aPrev) eErrors.push(`${where}: out of order, not in algorithms.yaml order`);
    aPrev = at;
  }
});

if (eErrors.length) {
  console.error(eErrors.join("\n"));
  process.exit(1);
}
console.log(`atlas: ${events.length} events OK`);
console.log(`pathways: ${pathways.length} entries OK`);

// ---- content/profiles (sourced descriptions of single subjects)
const pErrors: string[] = [];
const P_KNOWN = new Set<string>(["subject", "open_questions", ...ASPECTS]);
const F_KNOWN = new Set(["value", "basis", "source", "alternatives"]);
const isText = (v: unknown): v is string => typeof v === "string" && v.trim() !== "";
const profiles = loadProfiles();

for (const [id, p] of profiles) {
  const where = `profile ${id}`;
  if (!position.has(id)) pErrors.push(`${where}: file name is not an event id in nature.yaml or history.yaml`);
  if (!p || typeof p !== "object") {
    pErrors.push(`${where}: not a mapping`);
    continue;
  }
  for (const key of Object.keys(p)) {
    if (!P_KNOWN.has(key)) pErrors.push(`${where}: unknown field "${key}"`);
  }
  if (!isText(p.subject)) pErrors.push(`${where}: missing "subject"`);
  if (p.open_questions !== undefined &&
      (!Array.isArray(p.open_questions) || p.open_questions.some((q) => !isText(q)))) {
    pErrors.push(`${where}: "open_questions" must be a list of non-empty strings`);
  }
  for (const aspect of ASPECTS) {
    const fields = p[aspect];
    if (fields === undefined) continue;
    if (typeof fields !== "object" || fields === null || Array.isArray(fields)) {
      pErrors.push(`${where}: "${aspect}" must be a mapping of fields`);
      continue;
    }
    for (const [name, f] of Object.entries(fields as Record<string, Partial<ProfileField>>)) {
      const at = `${where}.${aspect}.${name}`;
      for (const key of Object.keys(f ?? {})) {
        if (!F_KNOWN.has(key)) pErrors.push(`${at}: unknown field "${key}"`);
      }
      if (!isText(f?.value)) pErrors.push(`${at}: missing "value"`);
      if (!(BASES as readonly string[]).includes(f?.basis as string)) {
        pErrors.push(`${at}: "basis" must be one of ${BASES.join(", ")}`);
      }
      if (!isText(f?.source)) pErrors.push(`${at}: missing "source"`);
      if (f?.alternatives !== undefined &&
          (!Array.isArray(f.alternatives) || f.alternatives.some((a) => !isText(a)))) {
        pErrors.push(`${at}: "alternatives" must be a list of non-empty strings`);
      }
    }
  }
}

if (pErrors.length) {
  console.error(pErrors.join("\n"));
  process.exit(1);
}
console.log(`profiles: ${profiles.size} OK`);
