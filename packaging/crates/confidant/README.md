# confidant

The core of [Confidant](https://github.com/postcryptum-research/confidant), a compliant shielded pool for
the XRP Ledger: the holder's `Wallet` (builds, proves and signs; keys never leave it) and the `Verifier`
every signer of the pool runs (re-checks each proof, keeps the commitment tree and the nullifiers). It does
not talk to the ledger. The circuit is Zcash Orchard's, unchanged.

**Pre-release, for XRPL testnet only, with no external audit.** Do not use it with anything of value.

Notes are non-custodial: only their holder can spend or read them. The pool account and proof verification
are federated, k of N signers: k of them together can drain the pool account, and cannot spend anyone's
notes. Deposits and withdrawals are public.

In the repository this crate is `core/`, named `confidant-core`. The project's crates on crates.io are
`confidant` and `confidant-node`; the crate called `confidant-core` there is an unrelated project.

Licensed under MIT or Apache-2.0, at your option.
