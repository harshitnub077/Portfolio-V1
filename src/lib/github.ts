import snapshot from "@/content/github.json";
import { fetchContributions, fetchMerged } from "./github-fetch.mjs";

export type Day = { date: string; count: number };
export type PullRequest = { repo: string; number: number; title: string; url: string; mergedAt: string };

const REVALIDATE = { next: { revalidate: 3600 } };

/** Live numbers, refreshed hourly; each half falls back to the committed snapshot on its own. */
export async function getGithub() {
  const init = { ...REVALIDATE, signal: AbortSignal.timeout(8000) };
  const [calendar, prs] = await Promise.allSettled([fetchContributions(init), fetchMerged(init)]);
  return {
    ...(calendar.status === "fulfilled" ? calendar.value : { total: snapshot.total, days: snapshot.days }),
    ...(prs.status === "fulfilled" ? prs.value : { mergedTotal: snapshot.mergedTotal, merged: snapshot.merged }),
  };
}
