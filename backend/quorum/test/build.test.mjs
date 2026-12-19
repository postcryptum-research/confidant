// The version line of the Node services: the checkout, then CONFIDANT_COMMIT, else "commit not recorded".
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { buildLine, cached } from "../lib.mjs";

const SAID = "0123456789abcdef0123456789abcdef01234567";
const tree = (place) => {
  const top = mkdtempSync(`${tmpdir()}/confidant-build-`), dir = `${top}/${place}`;
  mkdirSync(dir, { recursive: true });
  writeFileSync(`${dir}/package.json`, '{"version":"9.9.9"}');
  const git = (...a) => execFileSync("git", ["-C", top, "-c", "user.name=test", "-c", "user.email=test@example.invalid", "-c", "commit.gpgsign=false", ...a], { encoding: "utf8" }).trim();
  return { top, dir, git, commit() { git("init", "-q"); git("add", "-A"); git("commit", "-qm", "one"); return git("rev-parse", "HEAD"); } };
};

test("the checkout answers first and says when a tracked file is changed", () => {
  const t = tree("backend/quorum");
  try {
    const head = t.commit();
    assert.equal(buildLine(t.dir, SAID), `9.9.9 (commit ${head})`);
    writeFileSync(`${t.dir}/notes.txt`, "untracked");
    assert.equal(buildLine(t.dir, SAID), `9.9.9 (commit ${head})`);
    writeFileSync(`${t.dir}/package.json`, '{"version":"9.9.9" }');
    assert.equal(buildLine(t.dir, SAID), `9.9.9 (commit ${head}, with uncommitted changes)`);
  } finally { rmSync(t.top, { recursive: true }); }
});

test("without our checkout CONFIDANT_COMMIT answers, and only a full commit id", () => {
  const t = tree("vendored/copy");
  try {
    assert.equal(buildLine(t.dir, SAID), `9.9.9 (commit ${SAID})`, "no repository at all");
    t.commit();
    assert.equal(buildLine(t.dir, SAID), `9.9.9 (commit ${SAID})`, "another repository's commit is never ours");
    assert.equal(buildLine(t.dir, ""), "9.9.9 (commit not recorded)");
    for (const bad of ["ef7a90b", SAID.toUpperCase(), `${SAID}0`]) assert.equal(buildLine(t.dir, bad), "9.9.9 (commit not recorded)", bad);
  } finally { rmSync(t.top, { recursive: true }); }
});

test("package.json, its lock file and the crates carry one release number", () => {
  const read = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
  const { version } = JSON.parse(read("../package.json")), lock = JSON.parse(read("../package-lock.json"));
  assert.equal(/^version = "(.+)"$/m.exec(read("../../../Cargo.toml"))[1], version);
  assert.deepEqual([lock.version, lock.packages[""].version], [version, version]);
});

test("cached: one load per period while it answers; a null answer is asked again", async () => {
  let t = 0, loads = 0, answer = "a";
  const get = cached(async () => { loads++; return answer; }, 60_000, () => t);
  assert.equal(await get(), "a"); t = 59_999; answer = "b";
  assert.equal(await get(), "a", "within the period"); assert.equal(loads, 1);
  t = 60_000; assert.equal(await get(), "b", "after it"); assert.equal(loads, 2);
  let n = 0; const none = cached(async () => (++n === 3 ? "up" : null), 60_000, () => 0);
  assert.equal(await none(), null); assert.equal(await none(), null); assert.equal(await none(), "up");
  assert.equal(await none(), "up"); assert.equal(n, 3);
});
