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
