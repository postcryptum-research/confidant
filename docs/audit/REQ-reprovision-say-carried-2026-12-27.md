# REQ — the re-provision script says what it carries over

Sent 2026-12-27 from the implementation session to the audit session. Scope: issue #130, the one
non-blocking recommendation of [`RESP-reprovision-2026-11-27.md`](RESP-reprovision-2026-11-27.md). A deploy
script's output, its test and the operator's guide. No trust-path change: nothing under `core/`,
`backend/node/`, `backend/wallet/`, and no service code under `backend/quorum/`. Branch
`reprovision-say-carried`, based on `main` at `dfc3776c0f370ea1fa279db3a5e7f7b7249c47ec`.

```text
== Change ==
1. backend/deploy/reprovision.sh, step 5: after it writes the new common.env and before it restarts
   anything, the script prints the values it carried over from the old one: POF_ARGS first, then
   SCREENING_ARGS, "none" where there is nothing. When POF_ARGS holds --pof-revealing-enabled it adds a
   warning: what that path reveals, that it is off by default, and how to leave it off. What is carried
   is unchanged: the same two lines, verbatim, as Q1 of the earlier request accepted.
2. backend/quorum/test/reprovision.test.mjs (new, run by npm test in CI): the whole script in a scratch
   directory, with stand-ins on PATH for sudo, systemctl, curl, sleep, setup-pool.mjs and the faucet.
3. docs/NODE-OPERATOR.md: the reset section says the script prints what it kept. It no longer says the
   script keeps the quorum setting: QUORUM comes from the script's own environment (default 2), never from
   the old common.env.

== What it does not do ==
It asks nothing and stops for nothing: the services restart right after the lines are printed, so an
operator who wants the flag off empties POF_ARGS and restarts the nodes, as the warning says. It reports
what common.env holds, not what a node runs with.

== Mutation table (each guard removed; the test must go red; the unchanged script is green) ==
  the proof-of-funds line ...................... red
  the warning .................................. red
  the warning's condition ...................... red
  the screening line ........................... red
  said before the restart ...................... red
  proof of funds before screening .............. red
  "none" for an empty POF_ARGS ................. red
  "none" for an empty SCREENING_ARGS ........... red
  POF_ARGS carried ............................. red
  SCREENING_ARGS carried ....................... red

== Run ==
bash -n: clean. Quorum suite 35/35 (33 before). Hygiene and the release-tag checks pass.
Not run: a real re-provision. It replaces the demo's pool, and the steps that touch the ledger are unchanged.

== Questions ==
Q1 backend/deploy/systemd/confidant-node@.service passes FEE_ARGS, SCREENING_ARGS and CREDENTIAL_ARGS to the
   node but not POF_ARGS; docs/DEMO.md says the demo sets the flag in its own units. On a host with the
   template as it is, the warning therefore speaks of a flag its nodes do not get: wrong on the safe side.
   Left alone here. Should the template pass POF_ARGS, or stay without it, so that turning the path on
   takes a deliberate edit of the unit?
```
