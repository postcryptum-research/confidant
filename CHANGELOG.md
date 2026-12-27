# Changelog

What changed for a user of Confidant, a release a section, the newest first. The rule it is kept by is in
[`docs/RELEASES.md`](docs/RELEASES.md#the-changelog); each release's tagged commit, the numbers of its
parts, the deployment it works against and its rulings are in its notes under `docs/releases/`.

An entry names its part in front where it has one (`core:`, `node:`, `quorum:`, `wallet:`, `pages:`).
Material under `hackathon/` has no entries here: it is the record of the event, not the product.

## Unreleased

A pull request that fixes a finding, or that changes what `v0.1.0-pre.1` does, writes its line here
([the rule](docs/RELEASES.md#the-changelog)).

- `quorum:` `reprovision.sh` prints the proof-of-funds and screening settings it carries over a testnet
  reset, and warns when they turn the nullifier-revealing proof of funds back on (#130).

## 0.1.0-pre.1, 2026-12-26

The first release: everything merged since the first pull request (2026-10-04), tagged on the commit the
audit session read ([the notes](docs/releases/v0.1.0-pre.1.md)). What a user of the demo and of the crates
sees, by part; the pull requests themselves are `git log --merges --first-parent 40c162ad6097b3cfb062c7b0315aa7fd96c1176e`. Material under
`hackathon/` (the AP4M relay and agent) has no entries.

### Security

Fixes of the audit's findings and the hardening it asked for, each with its ruling in `docs/audit/`:

- `core:` the frontier/tree root cross-check fails closed in release builds; the assert reported in #8 had
  not landed (#10; `RESP-v2-core-impl-2026-10-05.md`, confirmed at `cd1b404`).
- `quorum:` the xrpl.js client disconnects the dropped socket before it reconnects (#16;
  `RESP-quorum-services-2026-10-05.md`, confirmed at `c6108d4`).
- `node:` `GET /fees` takes the fee ledger and the verifier in the apply paths' order; the invariant is
  written at both lock helpers (#40; `RESP-pool-total-2026-10-21.md`).
- `node:` a credential lookup rippled answers "Entry not found." is refused as no credential (403), not
  as a lookup failure (502) (#62; `RESP-credential-gate-2026-10-24.md`, confirmed at `04c4449`).
- `core:` a proof-of-funds record is refused by type at rebuild too, as on every other apply path
  (#63; `RESP-pof-core-2026-10-24.md`, condition 2).
- `node:` the credential gate judges `Expiration` against the validated ledger's `close_time`, never the
  host clock; a failed read refuses (#72; `RESP-credential-close-time-2026-10-24.md`).
- `node:` the proof-of-funds credential path refuses on a further `account_objects` page, pins each read
  failure, and caps outstanding credentials at the page size (#75; `RESP-pof-credential-2026-10-24.md`).
- `quorum:` the demo issuer reads, judges, limits and writes inside one queue; it matches rippled's error
  code, not its prose; no stale client (#101; `RESP-demo-issuer-2026-10-25.md`).
- `node:` `wallet:` `quorum:` web-ingress hardening: body caps and rate limits on the node and the demo
  wallet, an operator token on `POST /fees/sweep` (403 without it), nginx templates that keep the
  coordinator on loopback, limit requests and set the headers; fuzz harnesses for memos, records,
  snapshots and the HTTP surfaces (#118; `RESP-self-security-hardening-2026-11-24.md`).
- `quorum:` the shared HTTP helper answers a malformed request target or a non-object body with 400
  before any handler runs (#119; `RESP-serve-ingress-2026-11-27.md`).

### core

- An Orchard-based shielded pool: shield, transfer, unshield, with Halo 2 proofs verified in the pool's
  own sighash domain and the full viewing key for an auditor (#1).
- Nullifiers are checked before the proof in the verify tail (#2); a transfer's vouched amount is refused
  where it does not apply (#3).
- Wallet/Verifier split: the wallet holds the key and builds, proves and signs; the verifier rebuilds the
  state from the public log and `endorse`s a bundle only on its own state, no blind signing. Deposit
  binding and anchor memos (#8).
- The protocol fee is bound into shield and unshield: net notes and net payouts under a configurable bps
  (#23).
- Proof of shielded funds: its own op tag, refused by every apply path before any signature; a read-only
  verify under its own hash domain (#61, #63).

### node

- The verifier node: reads the ledger, holds no key, re-verifies every proof and every deposit on its own
  state; refuses to start unless the pool's SignerList is what the config says (#11).
- Boundary screening gate: a per-node list, a standby window after a deposit, 403 at submit and endorse
  (#20).
- The fee ledger and `GET /fees`, with the sweep bounded by the pool's excess over its backing (#23);
  `outstandingBacking`, the public backing, in the same report (#37).
- Credential gate: a deposit is refused (403) unless the depositor holds the pool's entry credential,
  read from the ledger at submit and at endorse; `GET /policy` names the gates (#59, #72).
- Proof of funds, Tier 1: `POST /pof/verify`, read-only on the node's own state, 256 KiB and four at a time
  (#67); the signing path `credential-pof`, which derives the credential a sidecar may sign (#69), off by
  default (#88).
- `confidant-node --version` and `GET /version` print the number and the commit the binary was built from
  (#126).

### quorum

- Signer sidecars that sign only what their own node endorsed, a coordinator that holds no key, a scanner
  (#11); the xrpl.js client reconnects, retries and resolves an interrupted submit by hash (#14).
- The k-of-N treasury sweep, `POST /fees/sweep` (#23), operator-only (#118).
- The demo issuer service: the pool's entry credential to any account that asks, idempotent, rate-limited
  per hour and per subject (#100, #101). `GET /issuer/health` says its policy.
- `verify-snapshot.mjs`, the data-availability check as one command (#53); `reprovision.sh` and a
  prepopulate that works under the credential gate (#121).
- `GET /config` carries `version`: what the coordinator and its node say they run (#126).

### wallet

- The browser wallet: WebAssembly in a Web Worker, multithreaded proving where the page is cross-origin
  isolated, lazy keys with background warm-up (#24); HTTPS on the demo domain so every visitor gets the
  threads (#28).
- Create-wallet shows the card at once and funds it from the faucet in one flight (#39); the step ticks
  follow the phases, and the screening standby reads as waiting for the deposit to mature (#41); shield
  resumes anchoring after a lost answer, and the first balance no longer waits behind the proving-key
  build (#56).
- The entry credential is issued by the app with one press and shown as a Credential row before the
  first press; the gate reads as verification by an authorized compliance provider (#58, #66, #95, #103);
  a mismatched issuer key is named (#96).
- Prove funds: one button, the notes refresh in place; the lender page takes one address and says check,
  not verify (#68, #84, #92, #93, #94). The labels say what the proof reveals (#85).
- The Audit tab opens on your own viewing key (#104). The shielded total is shown next to the pool
  account's balance, with the reconciliation (#43, #44). When the pool is down the app shows a calm
  banner, not raw ledger errors (#120).

### pages

- How it works, Balances, Under the hood (the issuer), Lender, TRUST and TRUST technical (#38, #44, #95,
  #68, #114), redesigned by the FE team (#55), one header and nav across the pages (#107), the XRPL
  accent colour (#42), the logo (#81, #97). The headline reads "Shielded pool · testnet" (#109).
- The pre-event proof-of-funds spike (PR #29) is disclosed on the README and the submission (#108).

### Known after the release

- 2026-12-27, `quorum:` `reprovision.sh` carries the proof-of-funds and screening settings over a testnet
  reset without printing them. It prints them on `main`; see "Unreleased" (#130).

### Numbers and names

- One release number across the four crates and the quorum services, `0.1.0-pre.1` (#126).
- The crates.io names `confidant` and `confidant-node` are held at `0.0.1` (#127); from this release on
  the crates are published from a release's tag.
- License: MIT OR Apache-2.0 (#115).
