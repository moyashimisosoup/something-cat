# M26c G2 — isolated snapshot contract

2026-12-16 JST. See M26B_DAILY_EXPANSION_AND_FEEDS.md for the preceding design.

- evaluation/daily-feed/snapshot.cjs: pure Node evaluation accepts reviewed data only, with 64 KiB/60 item cap, exact UTC timestamps, source/category allowlist, safe plain text, 48h news limit, explicit publication vs event date, 12h maximum observation age AND same JST date, expiry, normal quality and complete reporting set, Celsius and ties. Yesterday's data is rejected rather than relabeled. No network, no runtime/Pages integration.
- choose(): avoids recent topic IDs and invokes synchronous local fallback for absent, invalid, stale or exhausted candidates. The production daily greeting remains unchanged.
- snapshot.test.cjs: synthetic fixtures only, clearly fictitious names and announcements, integrated into existing node --test command. No fixture shipped in _site.
- Important trust boundary: quality=reviewed and complete=true are assertions of a trusted publishing pipeline, not proof of factual accuracy. Host allowlist does not prove publication/reuse rights, and a URL path is not independently verified by this code. Actual source normalization, fact checks, station completeness/tie calculation, correction/revocation, trusted artifact provenance and legal/source terms remain G3/G4 work.
- First evaluation scope: JMA maximum daily temperature to date among reporting stations only; JAXA/NASA science/culture announcements with human-reviewed Japanese sentences. No politics, disaster, crime or general headline ingestion. Browser byte parser and nonblocking same-origin loading to be evaluated separately. No secrets, provider connection, automated schedule, external AI or actual source data included.

Next: verify provider terms and actual response contracts; produce a one-shot isolated source adapter only after the terms gate. Use accepted source data to test conversion and observation completeness. Separate static delivery from ordinary Pages app releases without changing existing concurrency. Production adoption and device verification remain distinct.
