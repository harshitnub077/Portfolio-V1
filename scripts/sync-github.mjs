// Refreshes src/content/github.json, the snapshot the site falls back to when GitHub is unreachable.
import fs from "node:fs";
import { fetchContributions, fetchMerged } from "../src/lib/github-fetch.mjs";

const [calendar, prs] = await Promise.all([fetchContributions(), fetchMerged()]);
const data = { syncedAt: new Date().toISOString(), ...calendar, ...prs };
fs.writeFileSync(new URL("../src/content/github.json", import.meta.url), JSON.stringify(data, null, 1) + "\n");
console.log(`${data.total} contributions, ${data.mergedTotal} merged pull requests`);
