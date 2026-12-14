# End-to-end testing

Two levels. Both play the SPEC demo script in stage order: pre-populated pool → Alice shields →
root anchored → Alice pays Bob inside the pool → (backend restart) → Bob unshields to a fresh
address → the auditor reveals exactly Bob → a third party re-verifies the public log against the
anchored roots.

## 1. Core level — `core/tests/e2e_demo.rs` (runs in CI)

Against `confidant-core` alone, no network, with the v2 trust split in place: six wallets
pre-populate the pool; Alice's wallet builds a shield and the verifier accepts it against a
deposit reference (memo = bundle hash); a second signer replays the public log and agrees on every
anchor memo; Alice pays Bob (the public record of the hop carries no address or amount and has the
same shape as every other hop); Bob unshields and a signer asked to endorse a re-pointed payout
refuses; the auditor key reveals exactly Bob (a bystander's key only the bystander); a new node
rebuilds from the anchor memos plus a mirror and lands on the same root; tampered and replayed
entries are refused.

```bash
cargo test --test e2e_demo -- --nocapture      # prints a timing table
```

## 2. XRPL testnet level — `e2e/testnet/run.mjs` (manual, or CI `workflow_dispatch`) — v2

Real Payments on XRPL **testnet** with the v2 trust split: wallets build and prove locally
(`cli wallet`), a coordinator and three signers each run their own `cli verifier` state, the pool
account is a **2-of-3 SignerList with the master key disabled**, and every accepted operation is
anchored in its own memo. Everything XRPL happens in `xrpl.js`, where SPEC puts it.

| Step | On XRPL testnet | Asserted |
|---|---|---|
| accounts | faucet funds the pool, Alice and an anchor sink; three signer keys and Bob's exit address are fresh | — |
| quorum | `SignerListSet` (quorum 2 of 3) then `AccountSet asfDisableMaster` on the pool | `account_info`: master disabled, signer list present |
| shield | Alice's wallet **builds first**; her deposit Payment carries memo `confidant/shield` = bundle hash | the coordinator **and every signer** validate the deposit on-ledger (validated Payment, Destination = pool, `delivered_amount`, memo = hash); the coordinator accepts; each signer `endorse`s on its own state and computes the same root; the same deposit against a fresh bundle is refused |
| anchor | pool → sink Payment, 1 drop, memo `confidant/anchor` = the per-op memo, **multisigned by 2 of the 3 signers that endorsed** | memo bytes on ledger equal what the quorum signed |
| private transfer | nothing | the pool account's `Sequence` is unchanged across the hop; 3/3 signers endorse |
| lying coordinator | — | a proposed memo with a flipped root bit is refused by **3/3 signers** (`endorse` exits non-zero, no signature) |
| unshield | anchor memo + payout Payment pool → Bob's fresh address, both 2-of-3 multisigned | signers endorse the honest memo; the fresh account holds exactly the payout |
| reveal | — | Bob's key on a signer's state: one incoming note, spent, balance 0 |
| new node | reads the pool account's `account_tx`, decodes the three `confidant/anchor` memos in ledger order, and **looks up every shield memo's deposit itself** | `cli verifier rebuild memos.json log.json deposits.json` (`rebuild_checked`) lands on the last anchored root with the same bundle and consumed-deposit counts; a wrong deposit amount or missing deposit facts refuse the join |
| lagging signer | — | a signer with no state cannot endorse the unshield; after `rebuild` from the ledger it agrees |

Each run writes `data/e2e-<timestamp>/` (gitignored): `*.wallet.json` (spending keys, mode 0600,
loud warning), `*.verifier-state.json` (public), bundles, memos, `log.json`, `report.json` with
explorer links. It is a test tool; the XRPL parts it drives by hand (deposit validation, memo
anchoring, multisign, payout, scanner) live in `backend/` as services — §2b runs the same demo
through them.

```bash
cargo build --release --example cli
cd e2e/testnet && npm install            # xrpl 5.x + a local Node 22 (needs require(esm))
CLI=../../target/release/examples/cli npm run e2e
```

Env: `XRPL_WS` (default `wss://s.altnet.rippletest.net:51233`), `DEPOSIT_XRP` (default 25), `CLI`.
Needs network access to the testnet and its faucet; about 2–4 minutes per run (three faucet calls,
two single-signed setup transactions, one deposit, three multisigned anchors, one multisigned
payout).

### Reference run (2026-12-14, v2)

The run the README's "See it work" quotes: 130 s, every assertion green. The public testnet resets
from time to time and takes these transactions with it; the run before this one (2026-10-05) went
with the November 2026 reset. Pool `rKk9USXd3PZeuyeK2fCpyowXc14Qs5AGN7`, signers
`rPdX41pMizDCv3aFBgEB3McqgRPZhGP9W5`, `rPUJf26sBzp6JFLqE3CCHMtgVp5MY3MMSW`,
`rh2Q2p45oaKYVFf2VVURqA6VUVzgmHVJup`; Bob's fresh exit address `rGmcAQApok4bipUAeim9Dvk25iRGFt3sWK`.

| Step | Transaction on testnet.xrpl.org |
|---|---|
| `SignerListSet`, 2 of 3 | [`4AFCAA49BD5E2D7607423C6A479112C7E2FA9410151DB7FCCD2F594C00A8EF3E`](https://testnet.xrpl.org/transactions/4AFCAA49BD5E2D7607423C6A479112C7E2FA9410151DB7FCCD2F594C00A8EF3E) |
| `AccountSet asfDisableMaster` | [`03570E5DE2D26B3E77B7835E86DB0C9B43E2852478EA5DFDEADF77F05C46991D`](https://testnet.xrpl.org/transactions/03570E5DE2D26B3E77B7835E86DB0C9B43E2852478EA5DFDEADF77F05C46991D) |
| deposit, Alice → pool, memo = bundle hash | [`694C52C0895AFC520AB71DAEB7D328DD62417350AD203695C35183E90A069AF4`](https://testnet.xrpl.org/transactions/694C52C0895AFC520AB71DAEB7D328DD62417350AD203695C35183E90A069AF4) |
| anchor after the shield (260 B) | [`D334E4FAA37D7A26CBCE648A8BA139A88E71FD9F0C8761C13B632226A020BBBE`](https://testnet.xrpl.org/transactions/D334E4FAA37D7A26CBCE648A8BA139A88E71FD9F0C8761C13B632226A020BBBE) |
| anchor after the private transfer (196 B) | [`9ABF6730FF68609180E53B2E5D42E2E0501E33D802E123E9DFAF54FBBD0D6FF3`](https://testnet.xrpl.org/transactions/9ABF6730FF68609180E53B2E5D42E2E0501E33D802E123E9DFAF54FBBD0D6FF3) |
| anchor after the unshield (230 B) | [`AA86DA66402788F20F62E15E324D51F65A92C680775635425E94B688EAFF9032`](https://testnet.xrpl.org/transactions/AA86DA66402788F20F62E15E324D51F65A92C680775635425E94B688EAFF9032) |
| payout, pool → Bob's fresh address, 2-of-3 | [`420F0AA2266AF1D88DB782FA91C3DE5E3B2C73D43A121E8AB29EB696D02BB5C7`](https://testnet.xrpl.org/transactions/420F0AA2266AF1D88DB782FA91C3DE5E3B2C73D43A121E8AB29EB696D02BB5C7) |

3/3 signers endorsed every honest memo and refused the lying one; Bob's reveal on a signer's state
showed one note, spent, balance 0; the new node rebuilt from the three anchors plus the mirror with
every deposit re-validated and reached the last anchored root; the lagging signer refused, then caught
up from the ledger.

## 2b. Through the quorum services — `e2e/testnet/run-services.mjs` (manual)

The same demo as a client of the **coordinator**, with real services: 4 Rust verifier nodes (the
coordinator's and three signers'), 3 signer sidecars, 1 coordinator, launched by the harness from
`backend/quorum/lib.mjs`. Asserted on top of §2: a bogus deposit hash is refused by the coordinator's
node (ledger lookup); the same deposit again (identical bundle, fresh bundle) is refused; exactly one
pool transaction (the anchor) during the private hop; an unshield through the coordinator is anchored
then paid 2-of-3 and the answer carries the multisigned payout blob (decodes to the payout, is
resubmittable); a **signer sidecar refuses** a tampered memo, a re-pointed payout, an inflated payout
amount, a transaction from another account, an inflated fee, an anchor to another destination, a
future Sequence, a missing or too-distant LastLedgerSequence and a payout placed before its anchor,
and signs the honest set; a replay is refused by the coordinator; a node refuses `/anchored` for a
non-anchor transaction or a root the anchor does not carry; **nodes configured for another quorum or
signer set refuse to start** (custody gate); a **new Rust node started with `--rebuild --mirror`**
lands on the quorum's root and anchored root with every deposit re-validated. **Boundary screening**
(every node launched with a demo list holding one funded account and a 2-ledger standby): the first
shield is refused with 403 "standby" right after its deposit validates and accepted once the ledger
caught up; a deposit from the listed account is refused with 403 at the coordinator's node; an
unshield to the listed address is refused at the coordinator and by a signer sidecar's own node;
the replayable screening audit (`backend/quorum/screening/audit.mjs`) over the public log reports
clean. **Protocol fee** (the harness pool runs 25 bps on shield and unshield): the shield note is
built net and the answer's `fee` equals the policy; the two payouts land net on the fresh address;
every node reports the same accrued fees; a sidecar refuses a sweep above the available fees and a
sweep to a non-treasury destination; `POST /fees/sweep` moves the accrued fees pool → treasury 2-of-3
and every node, having read the Payment from the ledger, reports `swept` = accrued and `available` = 0;
a second sweep is refused; the rebuilt node reports the same fee ledger; a node started with a fee
rate but no treasury refuses to start.

```bash
cargo build --release --example cli --bin confidant-node
cd e2e/testnet && CLI=../../target/release/examples/cli NODE_BIN=../../target/release/confidant-node npm run e2e:services
```

## 3. What the user-facing layer adds on top (API/XRPL lead) — see `docs/API-BOUNDARY.md`

The coordinator already exposes `POST /submit/*`, `GET /log`, `GET /state` and `POST /audit/reveal`.
What remains for the user-facing layer is the wallet side: a local wallet process (or the CLI) that
builds bundles, the deposit Payment with memo = bundle hash sent from the user's XRPL account, and a
UI that drives shield → transfer → unshield → reveal against the coordinator and shows the explorer.
