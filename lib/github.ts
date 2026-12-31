import { profile } from '../data/resume.ts';

const username = encodeURIComponent(profile.githubUsername);
const weeks = 13;

export type GithubActivity = {
  days: Array<{ date: string; level: number } | null> | null;
  languages: Array<{ name: string; repos: number }> | null;
};

export const githubCache = { revalidate: 3600 };

export function githubApi(path: string) {
  const token = process.env.GITHUB_TOKEN;
  return fetch(`https://api.github.com${path}`, {
    headers: { Accept: 'application/vnd.github+json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    next: githubCache,
    signal: AbortSignal.timeout(5000),
  });
}

/** Last commit date (YYYY-MM-DD, UTC) on the default branch, or null so an offline build still succeeds. */
export async function getLastCommitDate(repo: string): Promise<string | null> {
  try {
    const response = await githubApi(`/repos/${repo}/commits?per_page=1`);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const [latest]: { commit: { committer: { date: string } } }[] = await response.json();
    return new Date(latest.commit.committer.date).toISOString().slice(0, 10);
  } catch (error) {
    console.warn(`GitHub last commit unavailable for ${repo}: ${error instanceof Error ? error.message : error}`);
    return null;
  }
}

async function calendar(): Promise<NonNullable<GithubActivity['days']>> {
  const response = await fetch(`https://github.com/users/${username}/contributions`, { next: githubCache, signal: AbortSignal.timeout(5000) });
  if (!response.ok) throw new Error('GitHub contribution calendar unavailable');
  const html = await response.text();
  const levels = new Map<string, number>();
  for (const tag of html.matchAll(/<td\b[^>]*data-level="[^"]+"[^>]*>/g)) {
    const date = /data-date="(\d{4}-\d{2}-\d{2})"/.exec(tag[0])?.[1];
    const level = /data-level="([0-4])"/.exec(tag[0])?.[1];
    if (date && level) levels.set(date, Number(level));
  }
  const last = [...levels.keys()].sort().at(-1);
  if (!last) throw new Error('GitHub contribution calendar format changed');
  const sunday = new Date(`${last}T00:00:00Z`);
  sunday.setUTCDate(sunday.getUTCDate() - sunday.getUTCDay() - (weeks - 1) * 7);
  return Array.from({ length: weeks * 7 }, (_, i) => {
    const day = new Date(sunday);
    day.setUTCDate(day.getUTCDate() + i);
    const date = day.toISOString().slice(0, 10);
    const level = levels.get(date);
    return level === undefined ? null : { date, level };
  });
}

async function languages(): Promise<NonNullable<GithubActivity['languages']>> {
  const response = await githubApi(`/users/${username}/repos?per_page=100&sort=updated`);
  if (!response.ok) throw new Error('GitHub repository languages unavailable');
  const repos: { language: string | null; fork: boolean }[] = await response.json();
  const counts = new Map<string, number>();
  for (const { language, fork } of repos) {
    if (language && !fork) counts.set(language, (counts.get(language) ?? 0) + 1);
  }
  return [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 4).map(([name, repos]) => ({ name, repos }));
}

/** Read at build time, so the static page never shows a loading state. A failed part is null. */
export async function getGithubActivity(): Promise<GithubActivity> {
  const [days, topLanguages] = await Promise.allSettled([calendar(), languages()]);
  for (const result of [days, topLanguages]) if (result.status === 'rejected') console.warn(`GitHub activity unavailable: ${result.reason}`);
  return {
    days: days.status === 'fulfilled' ? days.value : null,
    languages: topLanguages.status === 'fulfilled' ? topLanguages.value : null,
  };
}
