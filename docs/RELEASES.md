# Releases and published names

Where Confidant is published, and under which names. The official sources are this repository, its
release tags, and the crates below published by the project's owners; anything else using these names is
not ours. The release rule itself is being agreed in #125.

## The names

| Registry | Name | What it is |
|---|---|---|
| crates.io | [`confidant`](https://crates.io/crates/confidant) | the core: the holder's `Wallet` and the signers' `Verifier` (`core/`, named `confidant-core` in this tree) |
| crates.io | [`confidant-node`](https://crates.io/crates/confidant-node) | the verifier node (`backend/node/`) |
| npm | `@confidant` | the scope for our npm packages; held empty, nothing is published there |

The crate called `confidant-core` on crates.io is an unrelated project. The demo wallet service
(`backend/wallet/`) and the browser wallet (`frontend/wasm/`) are not published. No package on npm or PyPI is
ours; the npm scope `@confidant` is held since 2026-12-18 (UTC), so that nobody else publishes under it.

## What is published

| Crate | Version | Published (UTC) | From |
|---|---|---|---|
| `confidant` | `0.0.1` | 2026-12-17 | `e612634e4279bbb42168033f3af992593494f38f` |
| `confidant-node` | `0.0.1` | 2026-12-17 | `e612634e4279bbb42168033f3af992593494f38f` |

`0.0.1` holds the names. It is this repository's code of that day, published before the release rule,
with no tag: it runs on XRPL testnet only and has had no external audit. Its node has no `--version`. From
the first release on, crates are published from a release's tag and from nothing else.

## What the published crates differ in

`scripts/publish-crates.sh` assembles the copies from the committed tree and packages the two together:

- one version for both, given when publishing;
- `core/` is published as `confidant`, and the node depends on it under that name, by version;
- each crate's page on crates.io is its README in `packaging/crates/`;
- each manifest records the commit it was packaged from (`[package.metadata.source]`), and the node's
  `--version` names that commit;
- no tests, examples or fuzz targets.

The code is otherwise the repository's. CI runs the script's check on every pull request, so a change that
would no longer package fails there.

## Publishing (the owner's steps)

A version can be yanked but never deleted. From a clean checkout of the commit to publish, with cargo 1.90
or later (`cargo publish --workspace`):

1. `scripts/publish-crates.sh`: the check. It packages and builds both crates under a number that is never
   published, and uploads nothing. Read its output: a warning that the lock file holds a yanked version is
   fixed before publishing.
2. Logged in to crates.io: `VERSION=<number> scripts/publish-crates.sh --publish`. After an upload that
   stopped partway, rerun it with `--exclude confidant`.
3. Then update the table above in a pull request.
