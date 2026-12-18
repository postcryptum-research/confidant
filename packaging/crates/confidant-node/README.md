# confidant-node

The verifier node of [Confidant](https://github.com/postcryptum-research/confidant), a compliant shielded
pool for the XRP Ledger. One runs next to every signer of the pool account, and anyone else may run one. It
holds no keys and signs nothing: it re-checks every proof and every deposit against the ledger and serves
its state over HTTP. It refuses to start unless the pool account is controlled by exactly the signers it
was given, with the master key disabled.

**Pre-release, for XRPL testnet only, with no external audit.** Do not use it with anything of value.

How to run one, and the signer service that goes with it:
[`docs/NODE-OPERATOR.md`](https://github.com/postcryptum-research/confidant/blob/main/docs/NODE-OPERATOR.md).

In the repository this crate is `backend/node/`. The project's crates on crates.io are `confidant` and
`confidant-node`; the crate called `confidant-core` there is an unrelated project.

Licensed under MIT or Apache-2.0, at your option.
