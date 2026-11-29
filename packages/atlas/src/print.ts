import { formatYear, loadEvents, parseYear } from "./index.js";

const fmt = (v: unknown) => formatYear(parseYear(v)!);

for (const [i, e] of loadEvents().entries()) {
  const when = e.end === undefined ? fmt(e.start) : `${fmt(e.start)} to ${fmt(e.end)}`;
  console.log(`${String(i + 1).padStart(3)}  ${when.padEnd(48)} ${e.title}`);
}
