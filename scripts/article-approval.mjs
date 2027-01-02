// Runs from the "Article approval" workflow, never by hand.
// It tells the DigitalKriya app which articles are waiting, publishes only the exact versions the owner approved there,
// and checks that they are really live. No key is stored: GitHub signs each run's identity, and the app checks that signature.
const APP = "https://digitalkriya.com", SITE = "https://clclegal.in/", { GITHUB_REPOSITORY: repo, GH_TOKEN: token } = process.env;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function gh(path, { method = "GET", data, raw } = {}) {
  const r = await fetch(`https://api.github.com/repos/${repo}${path}`, { method, body: data && JSON.stringify(data), headers: { authorization: `Bearer ${token}`, accept: raw ? "application/vnd.github.raw+json" : "application/vnd.github+json", "x-github-api-version": "2022-11-28" } });
  const text = await r.text();
  return { ok: r.ok, status: r.status, body: raw ? text : JSON.parse(text || "{}") };
}
async function app(body) {
  const id = await fetch(`${process.env.ACTIONS_ID_TOKEN_REQUEST_URL}&audience=${encodeURIComponent(APP)}`, { headers: { authorization: `Bearer ${process.env.ACTIONS_ID_TOKEN_REQUEST_TOKEN}` } }).then((r) => r.json());
  const r = await fetch(`${APP}/api/notify/article-sync`, { method: "POST", headers: { authorization: `Bearer ${id.value}`, "content-type": "application/json" }, body: JSON.stringify(body) });
  const out = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`The app answered ${r.status} ${out.error ?? ""}`);
  return out;
}

const marker = (body, name) => new RegExp(`<!--\\s*${name}:\\s*(\\S+)\\s*-->`).exec(body ?? "")?.[1];
const plain = (html) => html.replace(/<[^>]+>/g, "").replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(n)).replace(/&(amp|lt|gt|quot|nbsp);/g, (_, n) => ({ amp: "&", lt: "<", gt: ">", quot: '"', nbsp: " " })[n]).replace(/\s+/g, " ").trim();
/** The bullets under the line that says what the owner has to verify. */
export function pointsOf(body) {
  const lines = (body ?? "").split(/\r?\n/), at = lines.findIndex((l) => /verify/i.test(l) && /owner|before merging|before publishing/i.test(l)), out = [];
  for (const l of at < 0 ? [] : lines.slice(at + 1)) {
    if (/^\s*[-*]\s+/.test(l)) out.push(l.replace(/^\s*[-*]\s+/, "").replace(/\[([^\]]+)\]\([^)]*\)/g, "$1").replace(/[*_`]{1,3}/g, "").trim());
    else if (l.trim() && out.length) break;
  }
  return out;
}
async function checksOf(sha, updated) {
  const { ok, body } = await gh(`/commits/${sha}/check-runs?per_page=100`), runs = body.check_runs ?? [];
  if (ok && !runs.length && Date.now() - Date.parse(updated) > 30 * 60e3) return "failed"; // the checks never started
  if (!ok || !runs.length || runs.some((r) => r.status !== "completed")) return "running";
  return runs.every((r) => ["success", "skipped", "neutral"].includes(r.conclusion)) ? "passed" : "failed";
}
async function waiting() {
  const { ok, body: list } = await gh("/pulls?state=open&base=main&per_page=50");
  if (!ok) throw new Error("GitHub did not give the list of articles");
  const out = [];
  for (const { number } of list.filter((p) => !p.draft && p.head.ref.startsWith("art-") && p.head.repo?.full_name === repo && marker(p.body, "publish"))) {
    let p; for (let i = 0; i < 5; i++) { ({ body: p } = await gh(`/pulls/${number}`)); if (p.mergeable !== null) break; await sleep(3000); }
    const sha = p.head.sha, { body: files } = await gh(`/pulls/${number}/files?per_page=100`), added = files.filter((f) => f.status === "added").map((f) => f.filename);
    const en = added.find((f) => /^insights\/[a-z0-9-]+\/index\.html$/.test(f)), hi = added.find((f) => /^hi\/insights\/[a-z0-9-]+\/index\.html$/.test(f)) ?? "";
    if (!en) continue;
    const title = async (f) => plain(/<h1[^>]*>([\s\S]*?)<\/h1>/.exec(f ? (await gh(`/contents/${f}?ref=${sha}`, { raw: true })).body : "")?.[1] ?? "");
    out.push({ number, sha, day: marker(p.body, "publish"), title: (await title(en)) || p.title, titleHi: await title(hi), en, hi, points: pointsOf(p.body), checks: await checksOf(sha, p.updated_at), clean: p.mergeable === true });
  }
  return out;
}
const isLive = async (...files) => (await Promise.all(files.filter(Boolean).map((f) => fetch(`${SITE}${f.replace("index.html", "")}?check=${Date.now()}`, { method: "HEAD" }).then((r) => r.ok, () => false)))).every(Boolean);

/** How long it is until 6 am in India, seen from midnight to 6 am there; 0 at any other time. */
export const until6am = (t = Date.now()) => { const day = 86400e3, left = (((30 * 60e3 + 2e3 - t) % day) + day) % day; return left <= 6 * 60 * 60e3 ? left : 0; };
/** The date in India, where a new day starts at 6 am. */
export const dayFrom6 = (t = Date.now()) => new Date(t - 30 * 60e3).toISOString().slice(0, 10);

async function run() {
  // An article shows in the app only from 6 am India time on its own date. "closed" hides an earlier one there; it comes back as waiting on its day.
  const day = dayFrom6(), all = await waiting(), articles = all.filter((a) => a.day <= day), later = all.filter((a) => a.day > day);
  const todo = await app({ articles, done: later.map((a) => ({ number: a.number, state: "closed" })) }), done = [], fresh = [];
  if (later.length) console.log(`${later.length} kept back until 6 am on the article's own date`);
  console.log(`${articles.length} waiting, ${todo.publish.length} to publish, ${todo.comment.length} with a change, ${todo.check.length} to look up`);
  for (const { number, text } of todo.comment) {
    const r = await gh(`/issues/${number}/comments`, { method: "POST", data: { body: `**Change requested in the DigitalKriya app**\n\n${text.replace(/@/g, "@\u200b")}` } });
    if (r.ok) done.push({ number, noted: true });
  }
  for (const { number, sha } of todo.publish) {
    const a = articles.find((a) => a.number === number && a.sha === sha);
    if (!a) continue;
    // GitHub refuses if anything changed since the approved version.
    const r = await gh(`/pulls/${number}/merge`, { method: "PUT", data: { sha, merge_method: "squash" } });
    console.log(`Article ${number}: ${r.ok ? "published" : `not published, ${r.status} ${r.body.message}`}`);
    if (r.ok) { done.push({ number, state: "published" }); fresh.push(a); }
  }
  for (const c of todo.check) {
    const { ok, body: p } = await gh(`/pulls/${c.number}`);
    if (ok && p.merged) (await isLive(c.en, c.hi)) ? done.push({ number: c.number, state: "live" }) : done.push({ number: c.number, state: "published" });
    else if (ok && p.state === "closed") done.push({ number: c.number, state: "closed" });
  }
  if (done.length) await app({ articles: [], done });
  const left = articles.length - done.filter((d) => d.state === "published").length;
  if (!fresh.length) return left;
  // A publish done by a workflow does not rebuild the website by itself, so it is asked for here.
  const b = await gh("/pages/builds", { method: "POST" });
  console.log(`Website update asked for: ${b.status}`);
  for (let i = 0; i < 24 && fresh.length; i++) {
    await sleep(20e3);
    for (const a of [...fresh]) if (await isLive(a.en, a.hi)) { fresh.splice(fresh.indexOf(a), 1); await app({ articles: [], done: [{ number: a.number, state: "live" }] }); console.log(`Article ${a.number} is live`); }
  }
  return left;
}
// One more try after a minute, so a short break in the internet does not send a failure email. Trying again never publishes twice.
async function runTwice() { try { return await run(); } catch (e) { console.log(`Trying again in a minute: ${e.message}`); await sleep(60e3); return run(); } }

if (process.env.GITHUB_ACTIONS) {
  // GitHub's timer can be hours late. So while today's article waits, this run stays and looks every 2 minutes,
  // hands over to a new run after 5 hours, and stops at 11 pm in India.
  const end = Date.now() + 5 * 60 * 60e3, late = () => new Date(Date.now() + 330 * 60e3).getUTCHours() >= 23;
  const ask = async () => console.log(`Next run asked for: ${(await gh("/actions/workflows/article-approval.yml/dispatches", { method: "POST", data: { ref: "main" } })).status}`);
  // GitHub starts a run on most nights, but rarely near 6 am. So a run that starts after midnight in India waits for 6 am
  // when an article has that day's date. No other computer has to start the morning run.
  const early = until6am();
  if (early) {
    const today = new Date(Date.now() + early).toISOString().slice(0, 10), due = (await waiting().catch(() => sleep(60e3).then(waiting))).some((a) => a.day === today);
    if (due || early < 20 * 60e3) {
      console.log(`Waiting ${Math.round(early / 60e3)} minutes for 6 am`);
      await sleep(Math.min(early, end - Date.now()));
      if (until6am()) { await ask(); process.exit(0); }
    }
  }
  let left = await runTwice();
  while (left > 0 && Date.now() < end && !late()) { await sleep(120e3); left = await runTwice(); }
  if (left > 0 && !late()) await ask();
}
