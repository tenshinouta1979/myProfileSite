import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { isDate, splitEntries } from './entries.ts';

export type Revision = { version: string; date: string; title: string; what: string; how: string; why: string };

const format = '## vX.Y | YYYY-MM-DD | Title';

function compareVersions(a: string, b: string) {
  const [[aMajor, aMinor], [bMajor, bMinor]] = [a, b].map((version) => version.slice(1).split('.').map(Number));
  return aMajor - bMajor || aMinor - bMinor;
}

/** Parses content/revisions.md. Returns the highest version first; that one is the site's current version. */
export function parseRevisions(source: string): Revision[] {
  const seen = new Set<string>();
  const revisions = splitEntries(source, 'content/revisions.md', format).map(({ heading, text, fail }) => {
    const parts = heading.split('|').map((part) => part.trim());
    if (parts.length !== 3 || !parts[2]) fail(`heading must be "${format}"`);
    const [version, date, title] = parts;
    if (!/^v(?:0|[1-9]\d*)\.(?:0|[1-9]\d*)$/.test(version)) fail(`version must look like v2.1: ${version}`);
    if (seen.has(version)) fail(`version is used twice: ${version}`);
    seen.add(version);
    if (!isDate(date)) fail(`invalid date: ${date}`);

    const body = { what: '', how: '', why: '' };
    let key: keyof typeof body | undefined;
    for (const row of text) {
      const field = /^(what|how|why):\s*(.*)$/i.exec(row);
      if (field) {
        key = field[1].toLowerCase() as keyof typeof body;
        if (body[key]) fail(`more than one ${key}: line`);
        body[key] = field[2];
      } else if (key) body[key] = `${body[key]} ${row}`.trim();
      else fail('text must start with what:, how: or why:');
    }
    for (const [name, value] of Object.entries(body)) if (!value) fail(`${name}: is missing`);
    return { version, date, title, ...body };
  });
  if (!revisions.length) throw new Error('content/revisions.md: no entries');
  return revisions.sort((a, b) => compareVersions(b.version, a.version));
}

export async function getRevisions() {
  return parseRevisions(await readFile(join(process.cwd(), 'content', 'revisions.md'), 'utf8'));
}
