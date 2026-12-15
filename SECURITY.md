# Security policy

## Status

Confidant runs on the **XRP Ledger testnet** and holds no real value. Changes to `core/` and `backend/`
go through the project's internal review: a written request answered by an internal AI auditor and
recorded verbatim in [`docs/audit/`](docs/audit/INDEX.md). That is not a third-party audit; one comes
before any mainnet pool.

## Reporting a vulnerability

Report it privately through GitHub: the **Report a vulnerability** button on the repository's Security
tab. Only the maintainers see the report. Please do not open a public issue for it.
Direct link: <https://github.com/postcryptum-research/confidant/security/advisories/new>.

We aim to acknowledge a report within 5 business days.

Include the commit you looked at, the testnet transactions or the bundle involved, and a reproduction.
A failing test, or an input for one of the fuzz harnesses in `core/fuzz` and `backend/node/fuzz`, is the
ideal report: it becomes the regression test.

## Scope

- The core in `core/`: the wiring of the reused Orchard circuit, the `Wallet` and the `Verifier`, deposit
  binding, anchor memos, rebuild and reveal.
- The verifier node in `backend/node`, and the signer sidecars and the coordinator in `backend/quorum`:
  above all, the sidecar's rule that it signs only what its own node endorsed.
- The browser wallet in `frontend/wasm` and the pages in `frontend/`: anything that moves a spending key,
  a note or a viewing key out of the browser.
- The demo services (`backend/wallet`, `backend/quorum/issuer.mjs`), where they can make the quorum accept
  something the protocol forbids.

A report is in scope when it shows a way to:

- move the pool's XRP with fewer than k signers;
- spend or read a note without its keys;
- get a root or a payout signed that no valid proof backs;
- make one deposit back two notes;
- make a node rebuilt from the ledger disagree with the live state.

Out of scope, because they are stated limits rather than bugs (README, "What we claim, and what we
don't"):

- k colluding signers draining the pool account;
- the correlation of the public shield and unshield endpoints;
- the hosted demo wallet holding demo keys;
- volumetric denial of service against the public testnet demo.
