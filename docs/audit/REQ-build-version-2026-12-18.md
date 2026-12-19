# REQ — the commit in what runs: one release number, a version line for the node and the coordinator

Sent 2026-12-18 from the implementation session to the audit session. Scope: issue #125, questions Q2 and
Q4 as decided there. No trust-path change: the verifier, the apply paths, the endorse and sidecar rules,
the fee, credential and proof-of-funds semantics are untouched. Branch `version-and-commit`, based on
`main` at `ef7a90bd5fa6671be274e6ac02e53a42b09285f9`.

```text
== Why before the tag ==
A release names the commit its tag is on. For that commit to carry the release's number, and for a
deployment to say which commit it runs, both have to be in the tagged tree, not in the release PR.

== Change ==
1. Number. `0.1.0-pre.1` in [workspace.package]; the four crates inherit it (were `0.0.1` each).
   backend/quorum/package.json, which had no version, repeats it; a test holds them equal. The fuzz
   crates stay 0.0.0; their lock files follow the two path dependencies. No dependency changed.
2. Node. `confidant-node --version` and a new route `GET /version` -> { version }, one line:
   `<number> (commit <40 hex>)`. Read at build time by build.rs (build_commit.rs): the git checkout the
   crate sits in, when the crate is at backend/node/ there, with ", with uncommitted changes" when a
   tracked source of the binary differs; else CONFIDANT_COMMIT from the build's environment (a full
   commit id, or the build stops); else "commit not recorded". The startup log line carries it too.
3. Coordinator. The same line from the same order of sources (lib.mjs buildLine()), read once at startup.
   A malformed CONFIDANT_COMMIT is logged and ignored: a label never stops the service.
   GET /config gains version: { coordinator, node }; node is null when its node has no /version.
4. Deploy. The coordinator unit reads an optional env/commit.env; backend/deploy/README.md says how a host
   that gets its files by sync names the commit.

== What it does not claim ==
The line is what a service says of itself. It is not an attestation and no check depends on it; the docs
say so where they describe it. Only the coordinator and its own node are reported, not the signers' nodes.

== New surface ==
GET /version on the node: no input, a constant, under the same tower layers as every route; added to the
no-5xx sweep. The node's port is loopback; nginx exposes only /pof/verify and /state of it, unchanged.
build.rs runs `git rev-parse` and `git status` at build time; buildLine() runs them at startup, with a fixed
argument list and no request input.

== Mutation table (each guard removed; its test must go red) ==
node, build_commit.rs (tests/version.rs):
  the crate's place in the checkout ............ red
  the uncommitted-changes mark ................. red
  untracked files do not count ................. red (survived at first; the test was widened)
  CONFIDANT_COMMIT length ...................... red
  CONFIDANT_COMMIT alphabet .................... red
coordinator, lib.mjs buildLine() (test/build.test.mjs):
  the directory's place in the checkout ........ red
  the uncommitted-changes mark ................. red
  untracked files do not count ................. red
  CONFIDANT_COMMIT shape ....................... red
  the checkout before CONFIDANT_COMMIT ......... red
  one number across the manifests .............. red

== Run ==
Workspace tests in release: pass. backend/node line coverage 98.50% (gate 95%). Quorum suite 32/32.
fmt, clippy -D warnings, the wasm32 check: clean. The real coordinator over a stub node: /config.version
carries both lines, and node is null when the stub has no /version.
Not run: the testnet e2e, which gained one assertion on /config.version (its pattern checked offline).

== Changed after review (2026-12-18, before any ruling) ==
- The coordinator caches its node's line: GET /config is the first request of every page load, and the
  line changes only when the node restarts. lib.mjs cached(): one load a minute while the node answers;
  a null answer (no /version, node down) is asked again on the next call. Tests: test/build.test.mjs.
  Mutants: the period removed (every call loads) -> red; the null retry removed (null kept a minute) -> red.
- tests/version.rs: a build from a tree without git now expects CONFIDANT_COMMIT's commit, or
  "commit not recorded", instead of failing on the missing checkout. Run from a git archive both ways.
- backend/deploy/README.md: a rewritten Cargo.lock alone marks the line "with uncommitted changes".

== Questions ==
Q1 Is a self-reported commit on a public route acceptable? The repository is public, so it tells a reader
   which published code runs and nothing else.
Q2 Anything here you want bound to the release's notes, beyond the commit and the two lines?
```
