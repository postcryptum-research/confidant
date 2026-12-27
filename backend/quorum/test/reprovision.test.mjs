// backend/deploy/reprovision.sh says what it carries over a reset (#130). The whole script runs in a scratch
// directory; sudo, systemctl, curl, sleep and the faucet steps are stand-ins found first on PATH.
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";

const SCRIPT = fileURLToPath(new URL("../../deploy/reprovision.sh", import.meta.url));
const CONFIG = JSON.stringify({ pool: "rNewPoo1", sink: "rNewSink", treasury: "rNewTreasury", signers: [1, 2, 3].map((i) => ({ address: `rSigner${i}` })) });
const STUBS = {
  sudo: '[ "$1" = -u ] && shift 2\nexec "$@"',
  systemctl: '[ "$1" = is-active ] && echo active\nexit 0',
  sleep: "exit 0",
  curl: `echo '{"result":{"account_data":{"Balance":"1","Flags":0}}}'`,
  node: `case "$*" in
  *setup-pool.mjs*) echo '${CONFIG}' > "$DIR/config.json"; for k in issuer treasury signer1 signer2 signer3; do echo '{}' > "$DIR/$k.key.json"; done ;;
  *fundWallet*) echo ISSUER=rNewKyc ;;
  *) exec '${process.execPath}' "$@" ;;
esac`,
};

const reset = (commonEnv) => {
  const top = mkdtempSync(`${tmpdir()}/confidant-reprov-`), at = (d) => `${top}/${d}`;
  try {
    for (const d of ["bin", "data", "env", "repo/backend/quorum"]) mkdirSync(at(d), { recursive: true });
    for (const [name, body] of Object.entries(STUBS)) writeFileSync(at(`bin/${name}`), `#!/bin/sh\n${body}\n`, { mode: 0o755 });
    writeFileSync(at("env/common.env"), commonEnv);
    const out = execFileSync("bash", [SCRIPT], { encoding: "utf8", env: { ...process.env, PATH: `${at("bin")}:${process.env.PATH}`, REPO: at("repo"), DATA: at("data"), ENV: at("env"), BK: at("backup") } });
    const ts = readdirSync(at("data")).find((f) => f.startsWith("new-")).slice(4);
    for (const f of ["setup", "issuer"]) rmSync(`/tmp/reprov-${f}.${ts}.out`, { force: true });
    return { out, env: readFileSync(at("env/common.env"), "utf8").split("\n") };
  } finally { rmSync(top, { recursive: true }); }
};

test("a reset says the carried settings, the revealing flag first and before the restart", () => {
  const pof = "--pof-revealing-enabled", screening = "--screening-list /lists/ofac.txt --screening-standby-ledgers 2";
  const { out, env } = reset(`POOL=rOld\nSCREENING_ARGS=${screening}\nPOF_ARGS=${pof}\n`);
  assert.ok(env.includes("POOL=rNewPoo1") && env.includes(`SCREENING_ARGS=${screening}`) && env.includes(`POF_ARGS=${pof}`), "carried as they were");
  const order = [`proof of funds: ${pof}\n`, "WARNING: this turns on the nullifier-REVEALING path", `screening: ${screening}\n`, "== 6. restart"].map((x) => out.indexOf(x));
  assert.ok(order[0] > 0, out);
  assert.deepEqual(order, [...order].sort((a, b) => a - b), out);
});

test("nothing carried is said as none, with no warning", () => {
  for (const old of ["POOL=rOld\n", "POOL=rOld\nSCREENING_ARGS=\nPOF_ARGS=\n"]) {
    const { out } = reset(old);
    assert.match(out, /proof of funds: none\n {2}screening: none\n/);
    assert.doesNotMatch(out, /REVEALING/);
  }
});
