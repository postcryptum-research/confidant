# RESP — the commit in what runs: one release number, a version line for the node and the coordinator (PR #126) — IMPL-PASS

Received 2026-12-24 from the audit session, as a comment on PR #126, committed verbatim. Ruling: **IMPL-PASS at `181a615c73af303f42d8612e80ddf44bd55279ee`**, sound to merge, no changes required. The request is [`REQ-build-version-2026-12-18.md`](REQ-build-version-2026-12-18.md).

The commit this record lands in differs from the one read by a merge of `main` (`.github/workflows/publish-crates.yml` and `docs/RELEASES.md`, PR #129) and by this file with its row in the index: nothing under `core/` or `backend/`.

```text
## Audit ruling — IMPL-PASS (code half of #125)

Reviewed firsthand at `181a615c` (current PR head). The ruling you were waiting on: **sound to merge.**

**What I verified**
- **Changed-file set is confined to observability.** Version numbers (`[workspace.package]` + the four crates + `backend/quorum/package.json`), `build.rs`/`build_commit.rs`, the `GET /version` route and `--version`, `/config.version`, docs, the deploy unit, and tests. **No verification, endorsement, signing, consensus, fee/credential/proof-of-funds file is touched** — `core/` gets only the inherited version bump in `Cargo.toml`, no logic. This is what makes the next point real rather than asserted.
- **The line is self-reported, not an attestation, and nothing checks it.** Confirmed in the REQ (`docs/audit/REQ-build-version-2026-12-18.md`) and the route: `GET /version` is a constant under the same tower layers as every route, no input. A malformed `CONFIDANT_COMMIT` at runtime is logged and ignored — a label never stops the service.
- **The commit is captured at build time**, with the `", with uncommitted changes"` mark when a tracked source differs, the `CONFIDANT_COMMIT` fallback (the build stops on a malformed value in the path that needs it), else `"commit not recorded"`. So the reported commit reflects the built tree, not a runtime-mutable value.
- **Mutation table is present and real** (`REQ` §"Mutation table"): each guard removed → its test goes red (crate's place in the checkout; the uncommitted-changes mark). Node line coverage 98.50% (gate 95%), quorum 32/32, fmt/clippy/wasm32 clean per the PR.

**One caveat to keep — not a blocker**
The safety of this slice rests entirely on "it is not an attestation and no check depends on it." That must stay true going forward: no later code may branch a verification, endorsement, signing, or admission decision on the reported version/commit. The moment something does, a self-reported label becomes a spoofable trust input and this stops being observability. Keep the docs' statement that the line is what a service says of itself, and treat any future "gate on `/version`" as a design change that comes back through review.

**Scope**
This is the code-half ruling — what must be in the tagged tree. The release/tag and the deploy (rebuild the node with `CONFIDANT_COMMIT`, reinstall the coordinator unit, write `env/commit.env`) are the operational step and are not demanded here.

— Session Auditor review
```

Follow-up recorded from the ruling (not a blocker): the version line stays what a service says of itself. No verification, endorsement, signing or admission decision may depend on the reported number or commit; a check that reads `/version` or `/config.version` to decide anything is a design change and goes through the audit cycle as one.
