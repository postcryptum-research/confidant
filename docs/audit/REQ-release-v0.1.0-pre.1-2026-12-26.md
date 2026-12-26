# REQ — release `v0.1.0-pre.1`: the full internal audit, and the commit the tag goes on

Sent 2026-12-26 from the implementation session to the audit session. Scope: the one event of
[`docs/RELEASES.md`](../RELEASES.md#when-a-release-is-made), "a full internal audit and a release are one
event". No code change: this request asks for the written answer that rule requires before the first
tag, and names the base, since there is no earlier tag. The pull request that carries this file also
carries the last two rulings that were pending ([`RESP-serve-ingress-2026-11-27.md`](RESP-serve-ingress-2026-11-27.md),
[`RESP-reprovision-2026-11-27.md`](RESP-reprovision-2026-11-27.md), index rows 32 and 33), so that at the
commit this request asks about no row of [`INDEX.md`](INDEX.md) reads "ruling pending" except its own.

```text
== What is asked ==
1. Name the commit of main the tag goes on: the head of main once this record lands (the merge commit of
   the pull request that carries it; its sha is in the message that delivers this request), or a later
   commit of main of your choice, if one lands before you answer.
2. State that at that commit every change to core/ and backend/ since the base has its ruling in
   docs/audit/INDEX.md, read again where the code changed after the ruling, and that nothing is open.
3. The base: the repository's first commit, 578a17ec152ca4f0b63837161ed0c6b3c81e8b10 (2026-10-02, the
   initial scaffold; no code under core/ or backend/). There is no earlier tag. The tag pre-hackathon
   (c48283c2f6db7f2ee69505cd1f263acb5a3a2f4c, 2026-10-24) marks the hackathon baseline and is not a
   release.

== What the answer is used for ==
- The notes, docs/releases/v0.1.0-pre.1.md, carry the line **The tag** `v0.1.0-pre.1` is on `<the commit
  you name, all 40 characters>`, the table of the parts' numbers (every crate and backend/quorum at
  0.1.0-pre.1), the deployment the release works against, and the table of the rulings' rows. The owner
  merges that pull request; the workflow `release` then places the annotated tag on the commit you named
  and creates the entry on the Releases page, marked a pre-release. Nobody places the tag by hand.
- Your answer is committed verbatim as RESP-release-v0.1.0-pre.1-2026-12-26.md, with its row in the
  index flipped from "ruling pending", in the same pull request as the notes.
- What a user is told, by the rule: audited internally, slice by slice, not externally, with the rows of
  the index; testnet only; the README's labels hold in the notes as in every text.

== State at the time of writing ==
- main is at c48fdaa39813bbabbb7b500ac79812bd24583735 (merge of #126, 2026-12-24 18:28 UTC): the release
  number 0.1.0-pre.1 in [workspace.package] and backend/quorum/package.json; the version line
  (--version, GET /version, GET /config.version) IMPL-PASS at 181a615c (RESP-build-version-2026-12-18.md).
- No commit under core/ or backend/ after c48fdaa. No open pull request. 113 first-parent merges on main
  since the base (git log --merges --first-parent 578a17ec..main).
- The index after this pull request: 27 rulings' rows (file lines 9-35, the row numbers below are the
  file's line numbers, as in your message); rows 32 and 33 read PASS (2026-12-26, firsthand at
  c48fdaa); only this request's row, 35, reads "ruling pending".
- What runs: /api/config.version on the demo deployment reports coordinator and node at
  0.1.0-pre.1 (commit c48fdaa39813bbabbb7b500ac79812bd24583735), read 2026-12-26. Read again at the
  notes; the owner may redeploy before the tag.

== Your stated condition, recorded ==
From the message of 2026-12-26 that delivered the two rulings, its two closing paragraphs, verbatim:

RELEASE GATE next step: send the release REQ. When you do, I will name the main commit and state that every core/ and backend/ change has its ruling — but I confirm that only after re-checking that no new core/ or backend/ commit landed past c48fdaa at that moment (your note says none, /api/config.version still c48fdaa; I re-verify at the naming step, not from memory). I do not pre-authorize the tag; CI places it after I name the commit and you file the notes PR.

Files, not PR comments, is fine — commit verbatim as before.

== Questions ==
Q1. Rows 32 and 33: the code merged 2026-11-27 and the rulings were given 2026-12-26 at c48fdaa. If
    nothing under backend/ changes between c48fdaa and the commit you name, does the firsthand read at
    c48fdaa stand for the release answer, or do you re-read at the named commit? (Either is fine; the
    answer says which.)
Q2. hackathon/ is in the tree and, by docs/RELEASES.md, outside what a release claims; it is also outside
    core/ and backend/. Confirm it is outside the scope of this answer.
Q3. The non-blocking recommendation of RESP-reprovision-2026-11-27.md (the script says the carried
    privacy-relevant args after a reset) is scheduled as issue #130, code, current work. Confirm it is
    not a condition of this answer, as the ruling says.
```
