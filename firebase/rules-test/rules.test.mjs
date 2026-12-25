import test, { after, before, beforeEach } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { createRequire } from "node:module";
import { initializeTestEnvironment, assertSucceeds, assertFails } from "@firebase/rules-unit-testing";
import { doc, setDoc, getDoc, getDocs, collection, deleteDoc, updateDoc, Timestamp, setLogLevel } from "firebase/firestore";

const U = createRequire(import.meta.url)("../../usage.js");
setLogLevel("silent");
const project = "demo-something-cat", id = "abcdefghijklmnopqrst";
let env;
// The real client's own record, so that rules and client cannot drift apart.
const row = () => { const u = U.create({ storage: { getItem: () => null, setItem() {} }, makeId: () => id, build: "abc1234" }); u.touch(); return u.row(); };
const data = (r = row()) => ({ ...r, expiresAt: Timestamp.fromDate(new Date(r.expiresAt)) });
const name = (r) => id + "_" + r.day;
const anyone = () => env.unauthenticatedContext().firestore();
const admin = () => env.authenticatedContext("owner").firestore();

before(async () => { env = await initializeTestEnvironment({ projectId: project, firestore: { host: "127.0.0.1", port: 8088, rules: fs.readFileSync("../firestore.rules", "utf8") } }); });
beforeEach(async () => { await env.clearFirestore(); await env.withSecurityRulesDisabled((c) => setDoc(doc(c.firestore(), "admins/owner"), {})); });
after(() => env.cleanup());

test("the client's actual request is accepted, and again as an update", async () => {
  const r = row(), [url, init] = U.request({ projectId: project, apiKey: "x" }, id, r);
  for (let i = 0; i < 2; i++) {
    const res = await fetch(url.replace("https://firestore.googleapis.com", "http://127.0.0.1:8088"), init);
    assert.equal(res.status, 200, await res.text());
  }
  assert.equal((await getDoc(doc(admin(), U.COLLECTION, name(r)))).data().touchedOpens, 1);
});
test("only an administrator reads, and only expired records can be deleted", async () => {
  const d = data(), at = (db) => doc(db, U.COLLECTION, name(d));
  await assertSucceeds(setDoc(at(anyone()), d));
  const other = env.authenticatedContext("other").firestore();
  for (const db of [anyone(), other]) { await assertFails(getDoc(at(db))); await assertFails(getDocs(collection(db, U.COLLECTION))); await assertFails(deleteDoc(at(db))); }
  assert.equal((await assertSucceeds(getDocs(collection(admin(), U.COLLECTION)))).size, 1);
  await assertFails(deleteDoc(at(admin())));
  await env.withSecurityRulesDisabled((c) => setDoc(at(c.firestore()), { ...d, expiresAt: Timestamp.fromDate(new Date(Date.now() - 1000)) }));
  await assertFails(deleteDoc(at(anyone()))); await assertSucceeds(deleteDoc(at(admin())));
});
test("nobody can make themselves an administrator", async () => {
  await assertFails(setDoc(doc(env.authenticatedContext("other").firestore(), "admins/other"), {}));
  await assertFails(getDoc(doc(env.authenticatedContext("other").firestore(), "admins/owner")));
});
test("malformed records are refused", async () => {
  const good = data(), put = (d, n = name(good)) => setDoc(doc(anyone(), U.COLLECTION, n), d);
  for (const k of Object.keys(good)) { const d = { ...good }; delete d[k]; await assertFails(put(d)); }
  for (const d of [{ ...good, text: "hello" }, { ...good, touch: -1 }, { ...good, touch: 1.5 }, { ...good, seconds: 99999 }, { ...good, build: "x".repeat(13) }, { ...good, leftSilent: 2 },
    { ...good, expiresAt: Timestamp.fromDate(new Date(Date.now() + 400 * 86400000)) }]) await assertFails(put(d));
  await assertFails(put(good, "short_" + good.day)); await assertFails(put(good, id + "_2020-01-01"));
  await assertFails(setDoc(doc(anyone(), "elsewhere/x"), good));
  await assertSucceeds(put(good)); await assertFails(put({ ...good, opens: 0 }));
});
test("anyone may report a story; only an administrator reads it and notes the result", async () => {
  const r = U.reportRow({ factId: "wonder:baikal", spoken: "深いよ。" }, { build: "abc1234" }), good = { ...r, expiresAt: Timestamp.fromDate(new Date(r.expiresAt)) };
  const [url, init] = U.write({ projectId: project, apiKey: "x" }, U.REPORTS + "/" + id, r);
  const res = await fetch(url.replace("https://firestore.googleapis.com", "http://127.0.0.1:8088"), init); assert.equal(res.status, 200, await res.text());
  const at = (db, n = id) => doc(db, U.REPORTS, n), next = "b".repeat(20);
  await assertFails(getDoc(at(anyone()))); await assertFails(getDocs(collection(anyone(), U.REPORTS)));
  await assertFails(setDoc(at(anyone()), { ...good, state: "fixed" })); await assertFails(setDoc(at(anyone()), good)); await assertFails(deleteDoc(at(anyone())));
  for (const d of [{ ...good, state: "right" }, { ...good, item: "" }, { ...good, line: "x".repeat(201) }, { ...good, extra: 1 }]) await assertFails(setDoc(at(anyone(), next), d));
  await assertSucceeds(getDocs(collection(admin(), U.REPORTS)));
  await assertSucceeds(updateDoc(at(admin()), { state: "right" })); await assertFails(updateDoc(at(admin()), { line: "changed" })); await assertFails(updateDoc(at(admin()), { state: "other" }));
  await assertFails(deleteDoc(at(admin())));
});
