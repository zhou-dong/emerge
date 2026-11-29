import { loadEvents } from "./index.js";

const FIELDS = ["id", "date", "title", "summary", "source"] as const;
const DATE = /^(~)?(-?\d+)(?:-(\d{2}))?$/;

function sortKey(date: string): number | null {
  const m = DATE.exec(date);
  if (!m) return null;
  const year = Number(m[2]);
  const month = m[3] ? Number(m[3]) : 0;
  if (month > 12) return null;
  return year + month / 100;
}

const errors: string[] = [];
const events = loadEvents();
const seen = new Set<string>();
let prev: { id: string; key: number } | undefined;

events.forEach((e, i) => {
  const where = `#${i + 1} (${e?.id ?? "?"})`;
  for (const f of FIELDS) {
    if (typeof e?.[f] !== "string" || e[f].trim() === "") {
      errors.push(`${where}: missing or non-string "${f}"`);
    }
  }
  if (typeof e?.id !== "string" || typeof e?.date !== "string") return;

  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(e.id)) {
    errors.push(`${where}: id must be a lowercase slug`);
  }
  if (seen.has(e.id)) errors.push(`${where}: duplicate id`);
  seen.add(e.id);

  const key = sortKey(e.date);
  if (key === null) {
    errors.push(`${where}: bad date "${e.date}" (use "1956", "1956-07", "-3200", "~-2500000")`);
    return;
  }
  if (prev && key < prev.key) {
    errors.push(`${where}: out of order, earlier than "${prev.id}"`);
  }
  prev = { id: e.id, key };
});

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log(`atlas: ${events.length} events OK`);
