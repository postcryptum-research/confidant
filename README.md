# Confidant

**Shielded on the ledger. Checked by a quorum. Disclosed only by the holder.**

Every XRP Ledger Payment publishes who paid whom. XLS-96 confidential transfers can hide the amount, but
the sender, the receiver and the links between accounts stay public, so one known address exposes its
counterparties, its timing and its history.

Confidant is a shielded pool for XRPL that hides that graph. The holder's wallet builds and proves every
operation on the holder's own machine, and inside the pool the ledger shows no sender, receiver or amount.
A k-of-N quorum of independent signers re-verifies every proof before it signs anything. The holder's
full viewing key shows an auditor that holder's activity, on demand, and nobody else's.

**Try it in your browser, on a laptop or a phone: [confidant.im](https://confidant.im).** It runs on XRPL testnet, so it
is free: nothing to install, no sign-up, no real money.

[![license: MIT or Apache-2.0](https://img.shields.io/badge/license-MIT%20%2F%20Apache--2.0-blue)](#license)
[![ci](https://github.com/postcryptum-research/confidant/actions/workflows/check.yml/badge.svg)](https://github.com/postcryptum-research/confidant/actions/workflows/check.yml)
![status: testnet](https://img.shields.io/badge/status-testnet-orange)
![chain: XRPL testnet](https://img.shields.io/badge/chain-XRPL%20testnet-23292F)
[![external audit: not yet](https://img.shields.io/badge/external%20audit-not%20yet-red)](#status)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/img/how-it-works-dark.svg">
  <img src="docs/img/how-it-works-light.svg" alt="A payment on the open ledger against a payment inside the shielded pool, how one operation goes from the holder's wallet through the coordinator and the k-of-N signers to the XRP Ledger, what the quorum checks, what happens if a signer, k signers or the coordinator turn bad, the three keys, and the honest limits">
</picture>

## What you get

- **Private transfers.** Inside the pool a transfer puts no sender, receiver or amount on the ledger, only
  an anchor memo with the new root, the nullifiers and the commitments.
- **Keys that stay with the holder.** The wallet is the Rust core compiled to WebAssembly and run in the
  browser. Notes are non-custodial: nobody else can spend or read them.
- **No single operator.** The pool account is a k-of-N SignerList with its master key disabled. Each
  signer re-verifies every proof and every deposit on its own state and signs only roots it computed itself.
- **Disclosure on demand.** The holder's full viewing key reveals that holder's complete activity and
  balance, and nothing about anyone else.
- **State anyone can rebuild.** Every operation is anchored in its own memo. A fresh node replays the
  ledger plus a mirror of the bundle bytes and re-verifies every proof, signature and deposit.
- **Compliance at the boundary.** An XLS-70 credential gate on entry, optional screening against public
  lists, and a demo-grade proof of funds a lender reads from the ledger, off by default
  ([`docs/PROOF-OF-FUNDS.md`](docs/PROOF-OF-FUNDS.md)).

**What you do not get yet:** an external audit, and mainnet. It runs on XRPL testnet only: see
[Status](#status).

## See it work

The testnet harness, run on 2026-12-14 against fresh faucet accounts, from the record in
[`docs/E2E.md`](docs/E2E.md#reference-run-2026-12-14-v2). Alice and Bob are the harness's two wallets.
The public testnet resets from time to time, and these links go with it.

**1. The pool becomes a quorum.** A 2-of-3 SignerList on the pool account
([the transaction](https://testnet.xrpl.org/transactions/4AFCAA49BD5E2D7607423C6A479112C7E2FA9410151DB7FCCD2F594C00A8EF3E)),
then its master key is disabled
([the transaction](https://testnet.xrpl.org/transactions/03570E5DE2D26B3E77B7835E86DB0C9B43E2852478EA5DFDEADF77F05C46991D)).
From here on, no single key can move the pool's XRP.

**2. Shield.** Alice's wallet builds and proves the note first. Her deposit carries the bundle's hash in
a memo, so it backs exactly that note
([the deposit](https://testnet.xrpl.org/transactions/694C52C0895AFC520AB71DAEB7D328DD62417350AD203695C35183E90A069AF4)).

**3. A private transfer.** Alice pays Bob inside the pool. The ledger gets one 196-byte anchor memo: a
root, nullifiers, commitments, and no sender, receiver or amount
([the anchor](https://testnet.xrpl.org/transactions/9ABF6730FF68609180E53B2E5D42E2E0501E33D802E123E9DFAF54FBBD0D6FF3)).

**4. Unshield.** Bob exits to a fresh address. The anchor and the payout are both multisigned by two of
the three signers
([the payout](https://testnet.xrpl.org/transactions/420F0AA2266AF1D88DB782FA91C3DE5E3B2C73D43A121E8AB29EB696D02BB5C7)).

```console
$ CLI=../../target/release/examples/cli npm run e2e
[ 36012 ms] pool account is now a 2-of-3 quorum with the master key disabled
[ 53284 ms] shield accepted by coordinator and endorsed by 3/3 signers
[ 81343 ms] private transfer accepted and endorsed; nothing on the ledger yet
[103085 ms] lying coordinator (wrong root) refused by 3/3 signers; no signature produced
[122745 ms] unshield endorsed by 3/3, anchor + payout multisigned 2-of-3; funds arrived
[124217 ms] auditor reveal (bob) on signer2's state { balance: 0, notes: 1 }
[128775 ms] new node rebuilt from 3 on-ledger memos + mirror with every shield deposit re-validated
[130010 ms] lagging signer refused, then caught up from the ledger
```

The output is abridged to one line per step. The lying coordinator proposed a root with one bit flipped;
all three signers refused it, and no signature exists.

## In technical terms

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/img/how-it-fits-dark.svg">
  <img src="docs/img/how-it-fits-light.svg" alt="The parts and the trust boundary. Trusted by the holder alone, on the holder's machine: xrpl.js in the page, which sends the deposit Payment with the bundle hash in its memo straight to the ledger; the browser wallet (WebAssembly in a Web Worker), which holds the spending key and the notes and builds, proves and signs every bundle; and the full viewing key, shown to an auditor. Untrusted, on the operator's host: the web app and coordinator, which hold no key, route bundles to the signers, collect k signatures and submit the anchor and then the payout; and the demo issuer and demo wallet. Independent signers, k of N must agree: each is a verifier node (Rust; reads the ledger, holds no key, re-verifies every proof and deposit on its own state) and a signer sidecar (Node; the only key holder, signs only what its own node endorsed). Public: the XRP Ledger testnet and a bundle mirror, with the pool account (SignerList k-of-N, master key disabled), the anchor memos, the mirror (/log on every node and an IPFS snapshot, hash-checked), and anyone who rebuilds the state and re-verifies every proof.">
</picture>

| Part | Runs | Holds | Does |
|---|---|---|---|
| Wallet (`confidant-core`, `frontend/wasm`) | in the holder's browser | the spending key, the notes | builds, proves and signs every bundle |
| Coordinator (`backend/quorum`) | on the operator's host | no key | routes bundles, collects k signatures, submits the anchor, then the payout |
| Verifier node (`backend/node`) | one per signer | no key | reads the ledger, re-verifies every proof and deposit, endorses |
| Signer sidecar (`backend/quorum`) | next to its own node | one signer key | signs only what its own node endorsed |
| Pool account | on the XRP Ledger | the pooled XRP | a k-of-N SignerList, master key disabled |

The circuit is the Zcash Orchard Action circuit, reused unchanged (`orchard` 0.15.5). Why Halo 2 and
Orchard: [`docs/WHY-HALO2.md`](docs/WHY-HALO2.md). How the design compares with Starknet's STRK20:
[`docs/COMPARISON-STRK20.md`](docs/COMPARISON-STRK20.md). The quorum exists because today's XRPL has no
on-ledger Halo 2 verifier; an amendment adding one would make verification native
([`SPEC.md` §15](SPEC.md#15-amendment-sketch-protocol-innovation)).

The design of record is [`SPEC.md`](SPEC.md) (in Russian: [`SPEC.ru.md`](SPEC.ru.md)). Each service, its
keys and its endpoints: [`backend/README.md`](backend/README.md).

## Quick start

No XRPL account is needed: the offline demo runs the whole flow in one process.

```sh
git clone https://github.com/postcryptum-research/confidant && cd confidant
cargo test --workspace --release
cargo run --release --example demo
```

The same flow on XRPL testnet with a 2-of-3 quorum: [`e2e/testnet/README.md`](e2e/testnet/README.md).
Running a signer: [`docs/NODE-OPERATOR.md`](docs/NODE-OPERATOR.md). Every local check, fuzzing included:
[`CONTRIBUTING.md`](CONTRIBUTING.md#local-checks).

## If the worst happens

| What happens | The pool account's XRP | Holders' notes |
|---|---|---|
| One signer is compromised | safe: it takes k of N to sign | safe |
| **k signers collude** | **can be drained** | cannot be spent: the spending keys never leave the wallets |
| The coordinator lies about a root or a payout | refused: each signer checks against its own state | safe |
| A holder hands the viewing key to an auditor | unaffected | that holder's full history and balance; nobody else's |
| Someone watches the pool's edges | — | shield and unshield amounts and addresses are public, and in a small pool they correlate |

How the state and the bytes survive a lost host: [`docs/DATA-AVAILABILITY.md`](docs/DATA-AVAILABILITY.md).

## What we claim, and what we don't

- **Claim:** parity with Tornado/Railgun on hiding the internal graph, on XRPL, plus selective
  disclosure. Not a novel privacy guarantee.
- **Custody:** notes are non-custodial. The pool account is federated, not consensus-verified: k of N
  signers hold it, and collusion of k can drain the pool account but cannot spend anyone's notes.
- **Endpoint correlation:** the pool hides the internal graph, not the fact that someone shielded X and
  later someone unshielded X. An empty pool gives its first operations no privacy, so pre-populate it.
- **The fallback wallet is hosted:** where WebAssembly is unavailable, the page falls back to a demo
  wallet service that keeps demo keys on the host. It is testnet only and never the path for real value.
- **Boundary screening** (optional, per node) refuses listed addresses on public data. It is gatekeeping
  at the pool's public boundary, not a per-note proof of innocence, and lists can be wrong or late.
- **A protocol fee** on shield and unshield goes to a treasury under the same k-of-N. Its rates are public
  (`GET /config`), and it is an operating fee, not a privacy feature.
- **Do not** call it untraceable or trustless today. The full trust model:
  [`SPEC.md` §4](SPEC.md#4-trust-model-and-privacy-claims).

## Status

> [!WARNING]
> **No external audit yet.** Changes to `core/` and `backend/` go to an internal AI auditor as written
> requests, and its rulings are recorded verbatim in [`docs/audit/`](docs/audit/INDEX.md). That is not a
> professional third-party audit; one comes before any mainnet pool. Confidant runs on XRPL testnet and
> holds no real value.

**The demo pool** at https://confidant.im is a 2-of-3 quorum on testnet with the credential gate and
the protocol fee switched on, and proof of funds switched off. Its three signers run on one host today, so the demo shows
the protocol, not the signers' independence. Its anonymity set is synthetic: the operator pre-populates
it from the testnet faucet. After the November 2026 testnet reset the pool was rebuilt fresh
([`docs/NODE-OPERATOR.md`](docs/NODE-OPERATOR.md#recovering-after-a-public-xrpl-testnet-reset)).

**Where it started.** Confidant was built for the AI & Fintech XRP Ledger Hackathon (NYC, 24–25 October
2026). The state the team arrived with is tagged `pre-hackathon`; the credential gate and the proof of
funds were built at the event ([`docs/SUBMISSION.md`](docs/SUBMISSION.md)). What is done and what is left:
[`ROADMAP.md`](ROADMAP.md).

## Docs

New here? [How it works](https://confidant.im/how-it-works.html), the idea on one page. Then:
[Spec](SPEC.md) · [Node operator](docs/NODE-OPERATOR.md) · [API boundary](docs/API-BOUNDARY.md) ·
[Core API](docs/CORE-API.md) · [Proof of funds](docs/PROOF-OF-FUNDS.md) ·
[Data availability](docs/DATA-AVAILABILITY.md) · [Why Halo 2](docs/WHY-HALO2.md) ·
[Compared with STRK20](docs/COMPARISON-STRK20.md) · [End-to-end tests](docs/E2E.md) ·
[The pages](frontend/README.md) · [Audit record](docs/audit/INDEX.md) ·
[Releases](docs/RELEASES.md) · [Changelog](CHANGELOG.md)

## License

Licensed under either of the [Apache License, Version 2.0](LICENSE-APACHE) or the [MIT license](LICENSE-MIT),
at your option: the same terms as the Zcash crates the core is built on (`orchard`, `halo2`, `reddsa`).
Unless you explicitly state otherwise, any contribution intentionally submitted for inclusion in this work
by you, as defined in the Apache-2.0 license, shall be dual licensed as above, without any additional terms
or conditions.

The licenses grant no right to use the name **Confidant** or its logos as a mark (Apache-2.0 §6 says so).
Dependencies keep their own licenses. `hackathon/ap4m` loads the Mastercard AP4M hackathon SDK from the
sponsor's server; that SDK is not part of this repository.

## Contributing · Security · Contact

Improvements and fixes are welcome: [CONTRIBUTING.md](CONTRIBUTING.md) has the build, the tests, the audit
cycle for `core/` and `backend/`, and what a pull request needs.

Report a vulnerability privately through the [security policy](SECURITY.md), not in a public issue.

To talk about the project, or about private payments on XRPL with it, reach out on
[Telegram @kupermind](https://t.me/kupermind).

[![Website](https://img.shields.io/badge/Website-0D9488?logo=data:image/svg%2Bxml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJ3aGl0ZSIgc3Ryb2tlLXdpZHRoPSIyIiBzdHJva2UtbGluZWNhcD0icm91bmQiIHN0cm9rZS1saW5lam9pbj0icm91bmQiPjxjaXJjbGUgY3g9IjEyIiBjeT0iMTIiIHI9IjEwIi8%2BPHBhdGggZD0iTTIgMTJoMjAiLz48cGF0aCBkPSJNMTIgMmExNS4zIDE1LjMgMCAwIDEgNCAxMCAxNS4zIDE1LjMgMCAwIDEtNCAxMCAxNS4zIDE1LjMgMCAwIDEtNC0xMCAxNS4zIDE1LjMgMCAwIDEgNC0xMHoiLz48L3N2Zz4%3D)](https://postcryptum.io) [![X](https://img.shields.io/badge/X-000000?logo=x&logoColor=white)](https://x.com/PostCryptumHQ) [![Telegram](https://img.shields.io/badge/Telegram-26A5E4?logo=telegram&logoColor=white)](https://t.me/kupermind)
