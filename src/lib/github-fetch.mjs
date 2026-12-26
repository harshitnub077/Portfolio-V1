// One place that talks to GitHub. Used by the page (hourly) and by scripts/sync-github.mjs (daily snapshot).

export const USERNAME = "harshitnub077";

/**
 * @typedef {{ date: string, count: number }} Day
 * @typedef {{ repo: string, number: number, title: string, url: string, mergedAt: string }} PullRequest
 * @typedef {{ syncedAt: string, total: number, days: Day[], mergedTotal: number, merged: PullRequest[] }} GithubData
 */

/** Public contribution calendar, exactly as shown on the profile. @returns {Promise<{ total: number, days: Day[] }>} */
export async function fetchContributions(init = {}) {
  const res = await fetch(`https://github.com/users/${USERNAME}/contributions`, {
    ...init,
    headers: { "User-Agent": "Mozilla/5.0 (portfolio)" },
  });
  if (!res.ok) throw new Error(`contributions: ${res.status}`);
  const html = await res.text();

  const tips = new Map();
  for (const m of html.matchAll(/<tool-tip[^>]*for="([^"]+)"[^>]*>([^<]+)<\/tool-tip>/g)) tips.set(m[1], m[2]);

  const days = [];
  for (const m of html.matchAll(/<td[^>]*data-date="(\d{4}-\d{2}-\d{2})"[^>]*id="([^"]+)"[^>]*>/g)) {
    const count = /^([\d,]+)\s+contribution/.exec((tips.get(m[2]) ?? "").trim());
    days.push({ date: m[1], count: count ? Number(count[1].replaceAll(",", "")) : 0 });
  }
  if (days.length === 0) throw new Error("contributions: nothing parsed");

  days.sort((a, b) => a.date.localeCompare(b.date));
  return { total: days.reduce((sum, d) => sum + d.count, 0), days };
}

/** Every merged pull request. Search returns 100 per page, so this follows the pages. @returns {Promise<{ mergedTotal: number, merged: PullRequest[] }>} */
export async function fetchMerged(init = {}) {
  const token = process.env.GITHUB_TOKEN || process.env.GH_TOKEN;
  const merged = [];
  let mergedTotal = 0;
  for (let page = 1; page <= 10; page++) {
    const q = encodeURIComponent(`author:${USERNAME} type:pr is:merged`);
    const res = await fetch(`https://api.github.com/search/issues?q=${q}&sort=created&per_page=100&page=${page}`, {
      ...init,
      headers: {
        "User-Agent": "portfolio",
        Accept: "application/vnd.github+json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });
    if (!res.ok) throw new Error(`merged PRs: ${res.status}`);
    const data = await res.json();
    mergedTotal = data.total_count;
    for (const item of data.items) {
      merged.push({
        repo: item.repository_url.split("/repos/")[1],
        number: item.number,
        title: item.title,
        url: item.html_url,
        mergedAt: item.pull_request?.merged_at ?? item.closed_at,
      });
    }
    if (data.items.length < 100) break;
  }
  if (merged.length === 0) throw new Error("merged PRs: empty");
  merged.sort((a, b) => b.mergedAt.localeCompare(a.mergedAt));
  return { mergedTotal, merged };
}
