#!/usr/bin/env node
// Writes the current semester into README.md, between <!-- semester --> and <!-- /semester -->.
//
// The number is counted from the start, not incremented, so a missed or repeated run can't make it
// wrong: 1 from September 2026, then one more on every 1 February and 1 July.
// Usage: node scripts/semester.ts [README.md] [YYYY-MM-DD, default today]

import { readFileSync, writeFileSync } from 'node:fs';

const START = Date.UTC(2026, 8, 1); // first semester: 1 September 2026
const BUMPS: [month: number, day: number][] = [[2, 1], [7, 1]]; // one more semester on each

function semester(today: number): number {
  let n = 1;
  for (let year = new Date(START).getUTCFullYear(); year <= new Date(today).getUTCFullYear(); year++) {
    for (const [month, day] of BUMPS) {
      const bump = Date.UTC(year, month - 1, day);
      if (START < bump && bump <= today) n++;
    }
  }
  return n;
}

function ordinal(n: number): string {
  const suffix = n % 100 >= 11 && n % 100 <= 13 ? 'th' : ({ 1: 'st', 2: 'nd', 3: 'rd' } as Record<number, string>)[n % 10] ?? 'th';
  return `${n}${suffix}`;
}

/** A YYYY-MM-DD as midnight UTC, or today's date. */
function day(arg: string | undefined): number {
  if (!arg) {
    const now = new Date();
    return Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  }
  const [y, m, d] = arg.split('-').map(Number);
  return Date.UTC(y, m - 1, d);
}

const [path = 'README.md', date] = process.argv.slice(2);
const text = readFileSync(path, 'utf8');
const label = `${ordinal(semester(day(date)))} semester`;
const marker = /(<!-- semester -->).*?(<!-- \/semester -->)/;
if (!marker.test(text)) {
  console.error(`${path}: no <!-- semester --> marker`);
  process.exit(1);
}
const updated = text.replace(marker, (_, open: string, close: string) => `${open}${label}${close}`);
if (updated !== text) writeFileSync(path, updated);
console.log(label);
