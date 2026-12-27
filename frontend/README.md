# `frontend/` — the pages

Static pages with no build step, served by nginx (`backend/deploy/nginx/confidant-ui.conf`) at
https://confidant.im. The wallet is the core itself compiled to WebAssembly and run in a Web Worker,
so the spending key, the notes, the proving and the signing stay in the browser.

## The pages

| Page | Served at | What it is |
|---|---|---|
| `index.html` + `wallet-worker.js` | `/` | The app: create a wallet, shield, pay inside the pool, unshield. `xrpl.js` in the page does the faucet and the deposit Payment with the bundle-hash memo; the coordinator is called through `/api/`. |
| `how-it-works.html` | `/how-it-works.html` | The one-page overview for visitors, judges and lenders: the pool, the quorum, the lending features and the honest limits. Linked from the app's header. |
| `balances.html` | `/balances.html` | Reconciles the shielded total with the pool account's balance, live from the ledger, and answers the usual questions. |
| `issuer.html` | `/issuer.html` | Under the hood: what one press of the app's button does step by step (entry credential, proof, the quorum's credential, confirmation, refresh), what the credential gate is, and the team's issuer-key fold (the fallback). |
| `lender.html` | `/lender.html` | The lender's side of proof of funds: type the borrower's address, read the quorum's XLS-70 credential from the ledger, "controlled at least X as of ledger L". A snapshot, not a lock. |
| `trust.html`, `trust-technical.html` | `/trust`, `/trust-technical` | TRUST, the platform this pool is planned to run on in production. Linked from the overview's "Where it goes next"; none of it is part of the demo. |

## The wallet

- **`wasm/`** is `confidant-core` behind wasm-bindgen. `pkg/` is the single-threaded build;
  `pkg-threads/` is the multithreaded one (`wasm/build-threads.sh`), which needs the page to be
  cross-origin isolated over HTTPS. Both are built on the deploy machine, not committed:
  [`backend/deploy/README.md`](../backend/deploy/README.md).
- **The fallback.** Only if WebAssembly is unavailable does the page use the demo wallet service
  (`backend/wallet`), which keeps demo keys on the host. That is custodial, testnet only, and never
  the path for real value.
- **The demo issuer** (`backend/quorum/issuer.mjs`) writes the XLS-70 entry credential to the holder's
  own account, and the app confirms it when the holder shields or proves. Its admission policy in the demo
  is open registration, rate-limited; the gate the nodes enforce is the real one.
- **Proof of funds is demo-grade and switched off.** The proof reveals the proven notes' nullifiers to the
  signers' nodes, so the wallet refreshes its notes afterwards. Until a circuit that reveals none replaces it,
  the app hides the **Prove funds** tab and the nodes refuse the proof
  ([`docs/PROOF-OF-FUNDS.md`](../docs/PROOF-OF-FUNDS.md)).

The contract between the pages and the services: [`docs/API-BOUNDARY.md`](../docs/API-BOUNDARY.md).

## Tests

Both run in CI:

```bash
node --test "frontend/test/*.test.mjs"      # pure functions against a public ledger fixture
node frontend/test/browser-smoke.mjs        # headless Chrome, demo mode
```

The smoke test covers the phone-width layout, the create-wallet states, the step ticks and the
balances check row.

## Site identity

Since 2026-10-25 the site uses the shaped-X mark and the Sora wordmark (`docs/assets/logo-b/`), in the
header of every page and in the favicon set here. The shield logo with the stylized wordmark
(`docs/assets/logo.png`) was the hackathon platform's upload and stays as it is.
