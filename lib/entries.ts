// Shared by the paste-in files under content/: "## " headings, each followed by text.

export type Entry = { heading: string; text: string[]; fail: (reason: string) => never };

export function isDate(value: string) {
  const time = Date.parse(`${value}T00:00:00Z`);
  // The round trip rejects dates that roll over, such as 2026-02-30.
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && Number.isFinite(time) && new Date(time).toISOString().startsWith(value);
}

/** Splits a file into entries and skips comments. `format` describes the heading in error messages. */
export function splitEntries(source: string, file: string, format: string): Entry[] {
  // Blank out comments but keep their line breaks, so errors report the real line number.
  const lines = source.replace(/<!--[\s\S]*?-->/g, (comment) => comment.replace(/[^\n]/g, '')).split('\n');
  const entries: Entry[] = [];
  lines.forEach((raw, index) => {
    const fail = (reason: string): never => { throw new Error(`${file}:${index + 1}: ${reason}`); };
    const text = raw.trim();
    if (!text) return;
    if (text.startsWith('##')) entries.push({ heading: text.slice(2), text: [], fail });
    else if (entries.length) entries[entries.length - 1].text.push(text);
    else fail(`text before the first "${format}" line`);
  });
  return entries;
}
