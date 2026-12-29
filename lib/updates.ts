import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { projects } from '../data/projects.ts';

export type Update = { date: string; slug: string; body: string; image?: string; link?: string };

const aliases: Record<string, string> = { rag: 'event-driven-ai-rag' };
const publicDirectory = join(process.cwd(), 'public');

function isDate(value: string) {
  const time = Date.parse(`${value}T00:00:00Z`);
  // The round trip rejects dates that roll over, such as 2026-02-30.
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && Number.isFinite(time) && new Date(time).toISOString().startsWith(value);
}

function parseImage(value: string, fail: (reason: string) => never) {
  const path = value.replace(/^\/?(?:public\/)?/, '');
  if (path.split('/').includes('..') || !/\.(?:png|jpe?g|webp)$/i.test(path)) fail(`image must be a png, jpg or webp under public/: ${value}`);
  if (!existsSync(join(publicDirectory, path))) fail(`image not found: public/${path}`);
  return `/${path}`;
}

/** Parses content/updates.md. Returns the newest entry first; entries on the same day keep file order. */
export function parseUpdates(source: string): Update[] {
  // Blank out comments but keep their line breaks, so errors report the real line number.
  const lines = source.replace(/<!--[\s\S]*?-->/g, (comment) => comment.replace(/[^\n]/g, '')).split('\n');
  const entries: { line: number; heading: string; text: string[] }[] = [];
  lines.forEach((raw, index) => {
    const text = raw.trim();
    if (!text) return;
    if (text.startsWith('##')) entries.push({ line: index + 1, heading: text.slice(2), text: [] });
    else if (entries.length) entries[entries.length - 1].text.push(text);
    else throw new Error(`content/updates.md:${index + 1}: text before the first "## YYYY-MM-DD | slug" line`);
  });

  return entries.map(({ line, heading, text }) => {
    const fail = (reason: string): never => { throw new Error(`content/updates.md:${line}: ${reason}`); };
    const parts = heading.split('|').map((part) => part.trim());
    if (parts.length !== 2) fail('heading must be "## YYYY-MM-DD | slug"');
    const [date, name] = parts;
    if (!isDate(date)) fail(`invalid date: ${date}`);
    const slug = Object.hasOwn(aliases, name) ? aliases[name] : name;
    if (!projects.some((project) => project.slug === slug)) fail(`unknown project slug: ${name} (valid: ${projects.map((project) => project.slug).join(', ')})`);

    const update: Update = { date, slug, body: '' };
    const body: string[] = [];
    for (const row of text) {
      const field = /^(image|link):\s*(.*)$/i.exec(row);
      if (!field) {
        body.push(row);
        continue;
      }
      const key = field[1].toLowerCase() as 'image' | 'link';
      const value = field[2];
      if (update[key]) fail(`more than one ${key}: line`);
      if (key === 'image') update.image = parseImage(value, fail);
      else if (/^(?:https?:\/\/|\/(?!\/))\S+$/.test(value)) update.link = value;
      else fail(`link must start with https:// or /: ${value}`);
    }
    update.body = body.join(' ');
    if (!update.body) fail('entry has no text');
    return update;
  }).sort((a, b) => b.date.localeCompare(a.date));
}

/** Newest of the given YYYY-MM-DD dates, ignoring missing ones. */
export function latestDate(...dates: (string | null | undefined)[]) {
  return dates.filter((date) => date != null).sort().at(-1);
}

export function firstSentence(text: string) {
  const [first] = new Intl.Segmenter('en', { granularity: 'sentence' }).segment(text);
  return first.segment.trim();
}

export async function getUpdates() {
  return parseUpdates(await readFile(join(process.cwd(), 'content', 'updates.md'), 'utf8'));
}
