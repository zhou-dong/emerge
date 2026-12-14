import { ASPECTS, BASES, loadAlgorithms, loadEvents, loadIntelligence, loadProfiles, parseYear } from "./index.js";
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
// ---- intelligence.yaml (the storyline, with the reason each item matters)
const position = new Map(events.map((e, i) => [e.id, i]));
const algorithmIds = new Set(loadAlgorithms().map((a) => a.id));
const chapters = loadIntelligence();
const C_KNOWN = new Set(["title", "summary", "items"]);
const I_KNOWN = new Set(["event", "algorithm", "contribution", "basis", "source"]);
const cErrors: string[] = [];
const isNonEmpty = (v: unknown): v is string => typeof v === "string" && v.trim() !== "";
let itemCount = 0;

chapters.forEach((c, ci) => {
  const where = `chapter #${ci + 1} (${c?.title ?? "?"})`;
  for (const key of Object.keys(c ?? {})) {
    if (!C_KNOWN.has(key)) cErrors.push(`${where}: unknown field "${key}"`);
  }
  if (!isNonEmpty(c?.title)) cErrors.push(`${where}: missing "title"`);
  if (!isNonEmpty(c?.summary)) cErrors.push(`${where}: missing "summary"`);
  if (!Array.isArray(c?.items) || c.items.length === 0) {
    cErrors.push(`${where}: "items" must be a non-empty list`);
    return;
  }
  const seen = new Set<string>();
  c.items.forEach((x, i) => {
    itemCount++;
    const at = `${where} item #${i + 1} (${x?.event ?? x?.algorithm ?? "?"})`;
    for (const key of Object.keys(x ?? {})) {
      if (!I_KNOWN.has(key)) cErrors.push(`${at}: unknown field "${key}"`);
    }
    if (!isNonEmpty(x?.contribution)) cErrors.push(`${at}: missing "contribution"`);
    if (x?.basis !== undefined && !(BASES as readonly string[]).includes(x.basis)) {
      cErrors.push(`${at}: "basis" must be one of ${BASES.join(", ")}`);
    }
    if (x?.source !== undefined && !isNonEmpty(x.source)) cErrors.push(`${at}: "source" must be a non-empty string`);
    if (x?.basis !== undefined && x.basis !== "consensus" && !x?.source) {
      cErrors.push(`${at}: "${x.basis}" items need a source`);
    }
    if ((x?.event === undefined) === (x?.algorithm === undefined)) {
      cErrors.push(`${at}: set exactly one of "event" and "algorithm"`);
      return;
    }
    const isEvent = x.event !== undefined;
    const id = (isEvent ? x.event : x.algorithm) as string;
    if (!(isEvent ? position.has(id) : algorithmIds.has(id))) {
      cErrors.push(`${at}: no such ${isEvent ? "event in nature.yaml or history.yaml" : "algorithm in algorithms.yaml"}`);
    }
    if (seen.has(id)) cErrors.push(`${at}: duplicate within the chapter`);
    seen.add(id);
  });
});

if (cErrors.length) {
  console.error(cErrors.join("\n"));
  process.exit(1);
}
console.log(`atlas: ${events.length} events OK`);
console.log(`intelligence: ${chapters.length} chapters, ${itemCount} items OK`);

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
