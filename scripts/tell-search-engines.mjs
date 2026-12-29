// Runs from the "Tell search engines" workflow. It sends new and changed pages to IndexNow (Bing, Yandex and others).
// Google does not take part in IndexNow; it reads sitemap.xml.
// The key below is public by design: it only proves that the sender controls this website, which is why a1b5d7653f0992772d2b9459c9ebe3cd.txt is on the site.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
const HOST = "clclegal.in", KEY = "a1b5d7653f0992772d2b9459c9ebe3cd";
const { GITHUB_REPOSITORY: repo, GH_TOKEN: token } = process.env;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** Each page in a sitemap, with the date it last changed. */
export const pagesOf = (xml) => new Map([...xml.matchAll(/<loc>([^<]+)<\/loc>\s*<lastmod>([^<]+)<\/lastmod>/g)].map((m) => [m[1], m[2]]));
export const changed = (before, now) => [...now].filter(([url, day]) => before.get(url) !== day).map(([url]) => url);

/** The sitemap as it was at the last successful run. The first run has none, so it sends every page once. */
async function sitemapBefore() {
  const r = await fetch(`https://api.github.com/repos/${repo}/actions/workflows/tell-search-engines.yml/runs?branch=main&status=success&per_page=1`, { headers: { authorization: `Bearer ${token}`, accept: "application/vnd.github+json" } });
  if (!r.ok) throw new Error(`GitHub did not give the last run: ${r.status}`);
  const sha = (await r.json()).workflow_runs[0]?.head_sha;
  return sha ? execFileSync("git", ["show", `${sha}:sitemap.xml`], { encoding: "utf8" }) : "";
}

async function waitUntilLive(urls) {
  let left = [`https://${HOST}/${KEY}.txt`, ...urls];
  for (let i = 0; i < 30; i++) {
    if (i) await sleep(20e3);
    const ok = await Promise.all(left.map((u) => fetch(`${u}?check=${Date.now()}`, { method: "HEAD" }).then((r) => r.ok, () => false)));
    left = left.filter((_, n) => !ok[n]);
    if (!left.length) return;
  }
  throw new Error(`Not live after 10 minutes: ${left.join(", ")}`);
}

export async function main() {
  const urls = changed(pagesOf(await sitemapBefore()), pagesOf(readFileSync("sitemap.xml", "utf8")));
  if (!urls.length) return console.log("No new or changed pages.");
  await waitUntilLive(urls);
  const r = await fetch("https://api.indexnow.org/indexnow", { method: "POST", headers: { "content-type": "application/json; charset=utf-8" }, body: JSON.stringify({ host: HOST, key: KEY, keyLocation: `https://${HOST}/${KEY}.txt`, urlList: urls }) });
  // 200 = received, 202 = received and the key is still being checked. A failed run is tried again by the next one.
  if (r.status !== 200 && r.status !== 202) throw new Error(`IndexNow answered ${r.status} ${(await r.text()).slice(0, 300)}`);
  console.log(`Sent ${urls.length} pages (answer ${r.status}):\n${urls.join("\n")}`);
}

if (process.env.GITHUB_ACTIONS) await main();
