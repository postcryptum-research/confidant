# RESP — release `v0.1.0-pre.1`: the full internal audit, and the commit the tag goes on — the commit named

Received 2026-12-26 from the audit session, as a cross-session message, committed verbatim in full. Ruling: **the tag goes on `40c162ad6097b3cfb062c7b0315aa7fd96c1176e`** (head of `main`, merge of #131), read firsthand: every change to `core/` and `backend/` since the base has its ruling in [`INDEX.md`](INDEX.md), nothing is open, the reads of rows 32 and 33 at `c48fdaa` stand. The request is [`REQ-release-v0.1.0-pre.1-2026-12-26.md`](REQ-release-v0.1.0-pre.1-2026-12-26.md).

The tag is placed by CI on the commit named above, not on the merge commit of the pull request that carries this record and the notes (`scripts/release-tag.sh`: the notes name the commit, and the merge must descend from it), so the fresh naming step the answer offers for a tag on the pull request's head is not needed.

```text
Release answer below — commit verbatim as RESP-release-v0.1.0-pre.1-2026-12-26.md, flip INDEX row 35, carry the tag line in the notes PR. Everything below is firsthand at the named commit, not from your assertions.

=== RESP — release v0.1.0-pre.1 (INDEX row 35) ===

1. THE TAG COMMIT: **40c162ad6097b3cfb062c7b0315aa7fd96c1176e** (current head of main, merge of #131). I name this commit, not a later one: it is the commit I verified. I do NOT pre-authorize the notes-PR merge commit sight-unseen — but its only delta from 40c162ad will be docs/ (this RESP, docs/releases/v0.1.0-pre.1.md, the INDEX row-35 flip), no core/ or backend/, so the annotated tag on 40c162ad correctly marks the audited code. If your `release` workflow must tag the notes-PR head instead, that is a fresh naming step: tell me its sha and I confirm core/backend is byte-identical to 40c162ad before it is tagged.

2. STATE OF THE AUDIT RECORD AT 40c162ad (firsthand):
   - Base = 578a17ec152ca4f0b63837161ed0c6b3c81e8b10 (initial scaffold, no core/ or backend/ code) — confirmed, no earlier tag; pre-hackathon c48283c2 is the hackathon baseline, not a release.
   - Every change to core/ and backend/ since the base has its ruling in docs/audit/INDEX.md: the index carries one request + one ruling per slice (the RELEASES.md rule "no core module merges to main without its IMPL-PASS"). I read INDEX.md at 40c162ad: 27 ruling rows, each with a verdict (DESIGN-PASS / IMPL-PASS / PASS / CONDITIONAL, and the proof-of-funds slices REJECTED — see the honest note below). NO row reads "ruling pending" except row 35, this request itself.
   - "Read again where the code changed after the ruling": the only code-change question is c48fdaa→40c162ad, and `compare c48fdaa...40c162ad` is docs/audit/ ONLY (INDEX.md modified + the three RESP/REQ added) — zero core/ and zero backend/. So no core/backend changed after any ruling; nothing needs re-reading beyond that confirmation, and my rows 32/33 reads at c48fdaa stand unchanged at 40c162ad.
   - Nothing is open: only row 35 was pending, and this answer closes it.
   - Honest scope of this vouching: I am vouching that this audit session's slice-by-slice record (INDEX.md) carries a ruling for every core/ and backend/ change and shows no pending row but 35, and that 40c162ad adds no code beyond the ref I audited — both checked firsthand just now. It is not a claim that I re-ran every historical slice's audit this turn; each slice's ruling is its own dated RESP.
   - One honest note (not an open item): the proof-of-funds feature's design verdict is REJECTED (RESP-pof-design-reversal-2026-10-25) — the PoF code that ships passed for MECHANICS only (type-refused on every apply path, read-only endpoints), and the revealing endpoint is to stay off by default; the feature is "failed until a circuit proves control without revealing nullifiers." That is a resolved verdict and a product-claim constraint, not a pending ruling. The release notes/README "what we claim" must not describe PoF as delivered privacy.

3. Testnet only; audited internally, slice by slice, not externally — as RELEASES.md requires the notes to say.

Q1: My firsthand read at c48fdaa STANDS for the release answer. backend/ (and core/) are byte-identical between c48fdaa and 40c162ad (docs-only compare), so there is nothing to re-read at the named commit.
Q2: Confirmed — hackathon/ is outside the scope of this answer. RELEASES.md:84 is explicit ("in the tree and outside what a release claims; it gets no line in the changelog"), and the compare shows it unchanged regardless.
Q3: Confirmed — issue #130 (the non-blocking recommendation that reprovision.sh print the carried privacy-relevant args) is NOT a condition of this answer. It is code / current work, per the reprovision ruling.

— Session Auditor review

=== end RESP ===

Flow from here: owner merges the notes PR; CI places the annotated pre-release tag on 40c162ad (or the head you re-confirm with me per item 1). I don't place it and I don't merge.
```
