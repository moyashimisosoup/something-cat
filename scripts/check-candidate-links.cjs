"use strict";
// M39 manual link check (NOT part of normal CI; CI stays offline).
// Usage: node scripts/check-candidate-links.cjs [--limit N]
// Sends one HEAD (fallback GET) per unique URL with a polite delay.
// A dead link is only a change candidate after an alternative source
// has been verified by a human/agent reading the replacement page.
const fs = require("node:fs");
const path = require("node:path");

const ROOT = path.join(__dirname, "..");
const readJson = (rel) => JSON.parse(fs.readFileSync(path.join(ROOT, rel), "utf8"));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function collectUrls() {
  const urls = new Map();
  const add = (url, where) => {
    if (!url) return;
    if (!urls.has(url)) urls.set(url, []);
    urls.get(url).push(where);
  };
  for (const rel of ["data/candidates/words.json", "data/candidates/organisms.json", "data/candidates/calendar.json"]) {
    for (const item of (readJson(rel).items || readJson(rel))) if (item.status === "candidate") add(item.source_url, item.id);
  }
  for (const row of readJson("data/anecdotes/inventory.json")) add(row.current_url, `anecdote:${row.id}`);
  for (const s of readJson("data/anecdotes/supplement.json")) {
    if (s.status === "verified") add(s.proposed_url, `supplement:${s.id}`);
  }
  return urls;
}

async function check(url) {
  const opts = {
    redirect: "follow",
    headers: { "user-agent": "something-cat-m39-link-check (manual, single pass)" },
    signal: AbortSignal.timeout(20000),
  };
  try {
    let res = await fetch(url, { ...opts, method: "HEAD" });
    if (res.status === 405 || res.status === 403) res = await fetch(url, { ...opts, method: "GET" });
    return res.status;
  } catch (e) {
    return `error:${e.cause ? e.cause.code || e.message : e.message}`;
  }
}

async function main() {
  const limitArg = process.argv.indexOf("--limit");
  const limit = limitArg >= 0 ? Number(process.argv[limitArg + 1]) : Infinity;
  const urls = [...collectUrls().entries()].slice(0, limit);
  let bad = 0;
  for (const [url, where] of urls) {
    const status = await check(url);
    const ok = typeof status === "number" && status >= 200 && status < 400;
    if (!ok) bad++;
    console.log(`${ok ? "ok " : "BAD"} ${status} ${url} (${where.slice(0, 3).join(",")}${where.length > 3 ? ` +${where.length - 3}` : ""})`);
    await sleep(600);
  }
  console.log(`\n${urls.length} unique URLs, ${bad} not-ok`);
  if (bad) process.exitCode = 1;
}

if (require.main === module) main();
module.exports = { collectUrls };
