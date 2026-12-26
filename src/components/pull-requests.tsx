"use client";

import { useMemo, useState } from "react";
import type { PullRequest } from "@/lib/github";

const NAMES: Record<string, string> = {
  kubescape: "Kubescape",
  "zephyrproject-rtos": "Zephyr",
  fossology: "FOSSology",
  Apicurio: "Apicurio",
  intelowlproject: "IntelOwl",
  "Project-HAMi": "HAMi",
};
const FIRST = 6;
const org = (pr: PullRequest) => {
  const owner = pr.repo.split("/")[0];
  return owner in NAMES ? owner : "other";
};
const when = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

export function PullRequests({ prs }: { prs: PullRequest[] }) {
  const [filter, setFilter] = useState("all");
  const [all, setAll] = useState(false);
  const orgs = useMemo(() => {
    const counts = new Map<string, number>();
    for (const pr of prs) counts.set(org(pr), (counts.get(org(pr)) ?? 0) + 1);
    return [...counts].sort((a, b) => Number(a[0] === "other") - Number(b[0] === "other") || b[1] - a[1]);
  }, [prs]);
  const matching = filter === "all" ? prs : prs.filter((pr) => org(pr) === filter);
  const shown = all ? matching : matching.slice(0, FIRST);

  const chip = (id: string, label: string, count: number) => (
    <button
      key={id}
      type="button"
      className="chip"
      aria-pressed={filter === id}
      onClick={() => {
        setFilter(id);
        setAll(false);
      }}
    >
      {label} <span>{count}</span>
    </button>
  );

  return (
    <div className="prs">
      <h3>Every merged pull request</h3>
      <div className="chips" role="group" aria-label="Filter by project">
        {chip("all", "All", prs.length)}
        {orgs.map(([id, count]) => chip(id, NAMES[id] ?? "Others", count))}
      </div>
      <ul>
        {shown.map((pr) => (
          <li key={pr.url}>
            <a href={pr.url} target="_blank" rel="noopener noreferrer">
              <span className="pr-title">{pr.title}</span>
              <span className="pr-meta">
                {pr.repo} #{pr.number}
              </span>
              <time dateTime={pr.mergedAt}>{when.format(new Date(pr.mergedAt))}</time>
            </a>
          </li>
        ))}
      </ul>
      {matching.length > FIRST && (
        <button type="button" className="btn btn-line" onClick={() => setAll((v) => !v)}>
          {all ? "Show fewer" : `Show all ${matching.length}`}
        </button>
      )}
    </div>
  );
}
