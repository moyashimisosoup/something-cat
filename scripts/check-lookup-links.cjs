"use strict";
// M39 manual link checker (not part of CI). Fetches each unique source URL
// once, politely, and reports HTTP status. Usage:
//   node scripts/check-lookup-links.cjs
const fs = require("fs");
const path = require("path");
const root = path.join(__dirname, "..");
async function main() {
  const urls = new Map();
  for (const rel of ["data/lookup-notes.json", "evaluation/lookup/waka-gloss-drafts.json"]) {
    const data = JSON.parse(fs.readFileSync(path.join(root, rel), "utf8"));
    for (const item of data.items || []) {
      if (item.source && item.source.url) urls.set(item.source.url, (urls.get(item.source.url) || 0) + 1);
    }
  }
  let bad = 0;
  for (const [url, count] of urls) {
    try {
      const res = await fetch(url, { method: "GET", redirect: "follow", headers: { "user-agent": "something-cat lookup link check (manual)" } });
      console.log(res.status, count + "x", url);
      if (!res.ok) bad++;
    } catch (e) {
      bad++;
      console.log("ERR", count + "x", url, String(e.cause || e).slice(0, 120));
    }
    await new Promise((r) => setTimeout(r, 500));
  }
  console.log("unique urls:", urls.size, "bad:", bad);
  if (bad) process.exit(1);
}
main();
