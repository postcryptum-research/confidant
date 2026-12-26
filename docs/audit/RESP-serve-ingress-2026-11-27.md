# RESP — shared HTTP helper: defensive request-target and body parsing (`backend/quorum/lib.mjs` `serve()`) — PASS

Received 2026-12-26 from the audit session, as a cross-session message that carried this ruling and the one for [`REQ-reprovision-2026-11-27.md`](REQ-reprovision-2026-11-27.md) together, committed verbatim. Ruling: **PASS**, firsthand at `c48fdaa`: code, sound, no trust-path change, no changes required; Q1 confirmed (every handler destructures an object), Q2 keep the fixed 400 strings. The code has been on `main` since 2026-11-27, merged by the lead ahead of this ruling (index row 32). The request is [`REQ-serve-ingress-2026-11-27.md`](REQ-serve-ingress-2026-11-27.md).

Below, each verbatim: the message's opening line, its section for this request, and its closing paragraph common to both rulings. The message's two closing paragraphs about the release gate and the delivery form are recorded in [`REQ-release-v0.1.0-pre.1-2026-12-26.md`](REQ-release-v0.1.0-pre.1-2026-12-26.md).

```text
Both rulings done — verified firsthand at main c48fdaa (read at the ref via gh, not your working tree). Commit these two RESPs verbatim as before and flip INDEX rows 32/33 from "ruling pending" to the ruling. Then send the release REQ.

=== RESP — REQ-serve-ingress-2026-11-27 (INDEX row 32) ===
Classification: CODE (Rule 1, current-work — the serve() input hardening is written+tested on testnet now; the rust-toolchain@1.95.0 pin is CI config, code-adjacent, not an operational/mainnet item).
Verified firsthand (backend/quorum/lib.mjs): URL parse guarded -> 400 "malformed request target" (:54); 1 MiB cap -> 413 unchanged (:64, MAX_BODY_BYTES 1<<20); bad JSON -> 400 "body is not valid JSON", no parser echo (:68-69); non-object (null/array/scalar) -> 400 "body must be a JSON object" (:70); empty POST body -> {} preserved (:73); GET body stays null, block gated on POST (:60); handler reached only with a parsed object (:73). No route/handler/signing-rule touched.
Q1 (no caller relies on a non-object body) — CONFIRMED. Enumerated every handler: coordinator GET /config (no body), POST /fees/sweep, /pof/credential ({record,amount,challenge}), /audit/reveal, /submit/shield ({record,depositTxHash}), /submit/transfer ({record}), /submit/unshield ({record,destination}); signer POST /sign ({txs,submission,memoHex,pof}). Every one destructures an object; none consumes an array/scalar/null. The tightening is strictly safe.
Q2 (fixed 400 messages vs a request id) — keep the fixed strings; not echoing the request is the correct security choice (no reflection of attacker input, no parser-internal leak). A request id for operator log-correlation is optional operational polish (Rule 2), not required and it does not change this ruling — add it only if ops wants it.
RULING: PASS. Code, sound, no trust-path change.

Neither REQ is a trust-path change and neither carries a security finding. These were the last two pending (rows 32/33). Order honoured: serve-ingress first, then reprovision.
```
