# Releases and published names

How a release of Confidant is made, what it is, where what changed is written, and where Confidant is
published, under which names. The release rule is the one the sibling project agreed in
postcryptum-research/agent-keys#340 and postcryptum-research/agent-keys#399 (its `docs/RELEASES.md`), read
for this repository and adopted in [#125](https://github.com/postcryptum-research/confidant/issues/125).
The official sources are this repository, its release tags, and the crates below published by the project's
owners; anything else using these names is not ours.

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
| `confidant` | `0.1.0-pre.1` | 2026-12-27 | `40c162ad6097b3cfb062c7b0315aa7fd96c1176e`, the tag `v0.1.0-pre.1`, by the workflow `publish-crates` |
| `confidant-node` | `0.1.0-pre.1` | 2026-12-27 | `40c162ad6097b3cfb062c7b0315aa7fd96c1176e`, the tag `v0.1.0-pre.1`, by the workflow `publish-crates` |

`0.0.1` holds the names. It is this repository's code of that day, published before the release rule,
with no tag: it runs on XRPL testnet only and has had no external audit. Its node has no `--version`. From
the first release on, crates are published from a release's tag and from nothing else
([Publishing](#publishing-the-owners-steps)).

## Versions

One version for the repository, the release's. The four crates (`confidant-core`, `confidant-wallet`,
`confidant-node`, `confidant-wasm`) carry it in their `Cargo.toml`, so that a checkout of a tag says what
the tag says; a bump therefore lands before the commit a release names, never in the release's own pull
request. The fuzz crates stay at `0.0.0`. The copies on crates.io carry the release's number when they are
published from its tag ([above](#what-is-published)). In development, until the first deployment to a
mainnet fixes the versions, a release is a pre-release, `X.Y.Z-pre.N`, tagged `vX.Y.Z-pre.N`. From then
on a release is `vX.Y.Z` and a pre-release of a version `vX.Y.Z-pre.N`: the two shapes
`scripts/release-tag.sh` accepts, and nothing else. Which rulings a release had is in its notes, with
each ruling's place in `docs/audit/`; it is not in the tag's name.

What runs says what it runs: the node and the coordinator report `<number> (commit <40 hex>)`, the
commit they were built from, in `confidant-node --version`, `GET /version` and the `version` field of
`GET /config` (`/api/config` on the demo), so that a visitor can match the demo to a tag (#126). The line
is self-reported and nothing decides on it; a gate on it would be a design change through review.

## When a release is made

- **A full internal audit and a release are one event.** The commit a full audit covered, with the fixes
  of its findings re-read by the audit session, is what gets the tag. No release exists that no full
  audit covered, and there is one criterion to agree, not two. The audit record here is kept slice by
  slice ([`docs/audit/INDEX.md`](audit/INDEX.md): one request and one ruling per change to `core/` or
  `backend/`, before its merge). A full audit is the audit session's written answer, asked for as any
  request is, that at one commit every change to `core/` and `backend/` since the base has its ruling,
  read again where the code changed after the ruling, and that nothing is open. The base is the commit
  the last tag is on; for the first tag the request names it.
- **A tag goes through a pull request.** The one who prepares a release opens a pull request with its
  notes (`docs/releases/<tag>.md`: the tagged commit, the table of the parts' numbers, the deployment it
  works against, the rulings) and the release's section of [`CHANGELOG.md`](../CHANGELOG.md), and the
  other account merges it. The merge is the agreement to the tag, and the tag is placed by CI, not by
  hand: the file's name is the tag, the notes say which commit it goes on, in the line ``**The tag**
  `<tag>` is on `<the commit, all 40 characters>` ``, and the workflow `release`, on the merge to `main`,
  puts an annotated tag on that commit, pushes it and creates the entry on the repository's
  [Releases page](https://github.com/postcryptum-research/confidant/releases) from the notes, marked a
  pre-release for a `-pre.N` tag (`scripts/release-tag.sh`; CI runs its check and its cases,
  `scripts/release-tag-test.sh`, on every pull request). The script refuses a file not named for a tag,
  notes that name no commit or a commit the merge does not descend from, and two new tags in one merge;
  a placed tag is never moved. A disagreement about a tag is settled as any other, in that pull request.
- **No tag between full audits.** The demo pool is named by its accounts and the commit it runs, not by
  a tag.
- **What a release is:** the tag; its entry on the Releases page; the table of the parts' numbers; the
  deployment it works against; its notes; and its section of the changelog, which says what changed
  ([below](#the-changelog)). No built binaries: no distribution build exists, and the entry carries
  none. A user builds from the tag as [`CONTRIBUTING.md`](../CONTRIBUTING.md#local-checks) says, or uses
  the demo. The copies on crates.io are published from the tag afterwards, by the owner's steps
  [below](#publishing-the-owners-steps): the release's code under the published names, not an
  attachment of the entry.
- **What a user is told:** that the release was audited internally, slice by slice, and not externally,
  with the rulings' rows in `docs/audit/INDEX.md`; that the project runs on XRPL testnet; and the labels
  of the README's "What we claim, and what we don't", which hold in the notes as in every text.
- **`hackathon/`** is the record of the event, in the tree and outside what a release claims; it gets
  no line in the changelog.

### The notes

`docs/releases/<tag>.md`, in this order: a head line saying it is a pre-release on testnet, audited
internally and not externally; the tag and its commit (the line the script reads), the date, the release
before it, and what the release does not do, including what is published under its number or that
nothing is yet; the table of the parts' numbers, read at the tagged commit; the deployment it works
against (the pool, treasury and issuer accounts `/api/config` serves, and the commit the services run;
the host itself is not described in this repository); a link to the release's section of the changelog.
The entry on the Releases page is the file, with a first line that links to it at the tag.

## The changelog

[`CHANGELOG.md`](../CHANGELOG.md), at the root, says what changed for a user: one section a release, the
newest first, and "Unreleased" on top. It is the one place that text lives; a release's notes link to its
section and keep the tagged commit, the numbers, the deployment and the rulings.

- **Who writes it.** The one who prepares a release gathers its section from the pull requests merged since
  the last tag (`git log --merges --first-parent <last tag>..main`), under a short head written for a
  user. No line is asked of every pull request: with pull requests merged in parallel, it would be a file
  of conflicts.
- **Two kinds of pull request write their own line,** under "Unreleased": one that fixes a finding (under
  "Security", with its issue or ruling and severity), and one that lands after a tag and changes what the
  tagged release does.
- **A fix that lands after a tag is written twice:** under "Unreleased", and as one dated line under the
  released version it affects ("Known after the release"), saying what is known and where the fix is. A
  reader of a tagged version reads its own section.
- **What a user sees,** and so what gets an entry: a change to a command, a flag, a route or a response
  shape, a refusal or its wording, the config, a default, a label, the pages' behaviour, or the memo and
  record formats; a minimum that rises (the Rust or Node version, a supported browser); a network added
  or dropped; and every fix of a finding. Docs, tests, CI and internal changes get none.
- **One changelog for the repository,** as a release is one tag. An entry names its part in front
  (`core:`, `node:`, `quorum:`, `wallet:`, `pages:`).

## The releases

| Tag | Date (UTC) | Commit | Audit | Notes |
|---|---|---|---|---|
| `v0.1.0-pre.1` | 2026-12-26 | `40c162ad6097b3cfb062c7b0315aa7fd96c1176e` | [`RESP-release-v0.1.0-pre.1-2026-12-26.md`](audit/RESP-release-v0.1.0-pre.1-2026-12-26.md) | [`docs/releases/v0.1.0-pre.1.md`](releases/v0.1.0-pre.1.md) |

The tag `pre-hackathon` (2026-10-24, `c48283c2f6db7f2ee69505cd1f263acb5a3a2f4c`) is the baseline marker of
the hackathon, not a release.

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

A version can be yanked but never deleted, so the crates are published from a release's tag and from
nothing else. Two ways:

- **By the workflow `publish-crates`,** with no token stored anywhere (crates.io's "trusted publishing"). One
  owner starts it,
  `gh workflow run publish-crates.yml -f version=<number> -f commit=<the tagged commit, all 40 characters> -f publish=true`,
  and the other approves it at the environment `crates-io`. Without `publish=true` it runs its check alone:
  run that first. It refuses unless the tag `v<number>` is on that commit and the release's notes on `main`
  name it, and it publishes the tagged commit as that commit's own script packages it. crates.io gives the
  run a token for 30 minutes and for these two crates only; the token is in the upload step alone, which
  builds nothing. After an upload that stopped partway, start it again with `-f exclude=confidant`. The
  environment `crates-io` exists since 2026-12-18: required reviewers who cannot approve their own run, no
  bypass for administrators, deployment limited to `main`. Once, before its first use, the owner's step: in
  the settings of each of the two crates on crates.io, under "Trusted Publishing", a GitHub entry with the
  owner `postcryptum-research`, the repository `confidant`, the workflow's file name `publish-crates.yml`
  and the environment `crates-io`.
- **By hand,** from a clean checkout of the tagged commit, with cargo 1.90 or later (`cargo publish
  --workspace`):
  1. `scripts/publish-crates.sh`: the check. It packages and builds both crates under a number that is
     never published, and uploads nothing. Read its output: a warning that the lock file holds a yanked
     version is fixed before publishing.
  2. Logged in to crates.io: `VERSION=<number> scripts/publish-crates.sh --publish`. After an upload that
     stopped partway, rerun it with `--exclude confidant`.

Either way, update the table above in a pull request afterwards.
