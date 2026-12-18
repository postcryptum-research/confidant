# Contributing

Thank you for looking. Confidant holds value on a public ledger behind a quorum, so the rules below are
about *where* a change may land and what proves it, not about style.

## Read first

`README.md`, `SPEC.md` (the design of record), `docs/NODE-OPERATOR.md`, and the working rules in
`CLAUDE.md`. Those rules bind every contributor, human or not. The one invariant: **a signer signs only
what its own node verified.**

## Where things are

```
core/            confidant-core: the Orchard circuit reused unchanged, Wallet, Verifier,
                 tree, nullifiers, deposit binding, anchor memos, rebuild, reveal;
                 examples/cli.rs (the test tool), examples/demo.rs; fuzz/ (libFuzzer)
backend/node/    confidant-node: axum over Verifier; reads the ledger, holds no key; fuzz/
backend/quorum/  signer sidecars (the only key holders), the coordinator, the demo
                 issuer, setup, pre-population and snapshot scripts
backend/wallet/  the demo wallet service: the fallback when WebAssembly is unavailable
backend/deploy/  nginx, systemd, the re-provision runbook for a testnet reset
frontend/        the static pages; wasm/ is the core behind wasm-bindgen
e2e/testnet/     the end-to-end harnesses on XRPL testnet
docs/            the design notes; audit/ holds the REQ/RESP record; releases/ the notes of each release
scripts/         release-tag.sh and its test (a release's tag, declared in a pull request, placed by CI);
                 publish-crates.sh (the crates.io copies, docs/RELEASES.md)
hackathon/       material from the hackathon submission
CHANGELOG.md     what changed for a user, a release a section (docs/RELEASES.md)
```

## Two kinds of change

| Where | What it is | How it lands |
|---|---|---|
| `core/`, `backend/` | the protocol: proofs, state, deposit binding, the quorum's signing path, the services | A written request to the audit session (`docs/audit/REQ-*.md`), its ruling (`RESP-*.md`) committed verbatim and indexed in `docs/audit/INDEX.md` before merge. Every new guard is mutation-tested (remove it, and its test must go red), and the table goes in the request. |
| `frontend/`, `e2e/`, `docs/`, `hackathon/` | the pages, the harnesses, the documentation | An ordinary pull request with green CI. |
| `docs/releases/` | a release's notes, which declare its tag | The pull request of the one who prepares the release, with the release's section of `CHANGELOG.md`; the other account merges, and CI places the tag on the commit the notes name. No tag by hand ([`docs/RELEASES.md`](docs/RELEASES.md)). |

Both go through a branch and a pull request; `main` changes only by a PR with green CI. Keep `SPEC.md`,
`SPEC.ru.md`, `ROADMAP.md` and `docs/` in step with the code in the same PR. When an endpoint or a response
shape changes, update `docs/API-BOUNDARY.md` and its Russian mirror too.

## Hard rules, briefly

- testnet only: nothing in this repository touches mainnet;
- **no secrets in git**: no seed, key, `.env`, `*.wallet.json` or `data/`;
- honest labels: the claims in the README's "What we claim, and what we don't" hold in every text, and CI
  checks their markers in `README.md`, `SPEC.md` and `SPEC.ru.md`;
- 100% line coverage on `core/`, 95% on `backend/node`, 90% on `backend/wallet`;
- roles, never names, in anything that reaches git;
- `CHANGELOG.md` is edited by a pull request only when it fixes a finding or alters what a tagged release
  does; the rest is gathered when a release is prepared ([`docs/RELEASES.md`](docs/RELEASES.md#the-changelog)).

## Local checks

What CI runs:

```bash
cargo fmt --all --check && cargo clippy --workspace --all-targets -- -D warnings
rustup target add wasm32-unknown-unknown && cargo check -p confidant-wasm --target wasm32-unknown-unknown
cargo test --workspace --release
cargo llvm-cov -p confidant-core --all-targets --fail-under-lines 100
cargo llvm-cov -p confidant-node --all-targets --ignore-filename-regex '(main|rpc)\.rs' --fail-under-lines 95
cargo llvm-cov -p confidant-wallet --all-targets --ignore-filename-regex '(main|rpc)\.rs' --fail-under-lines 90
(cd backend/quorum && npm ci && npm test)
node --test "frontend/test/*.test.mjs" && node frontend/test/browser-smoke.mjs   # the smoke needs Chrome
```

On XRPL testnet, with faucet accounts, a few minutes each:

```bash
cargo build --release --example cli --bin confidant-node
(cd e2e/testnet && npm install && CLI=../../target/release/examples/cli npm run e2e)
(cd backend/quorum && npm install) && (cd e2e/testnet && \
  CLI=../../target/release/examples/cli NODE_BIN=../../target/release/confidant-node npm run e2e:services)
```

Fuzzing (libFuzzer, nightly) covers what the ledger and the internet can hand the core and the node:

```bash
(cd core && cargo +nightly fuzz run memo_decode -- -max_total_time=120)
(cd backend/node && cargo +nightly fuzz run pof_challenge -- -max_total_time=120)
```

The other targets are `record_json`, `snapshot_restore` and `sighash_ctx` in `core/fuzz`, and
`address_canonical` and `pof_ledger_objects` in `backend/node/fuzz`.

## Security reports

Not as issues or pull requests: see `SECURITY.md`.
