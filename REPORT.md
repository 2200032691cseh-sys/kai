# Kai test report · 22 December 2026

Page tests and mock measurements used Windows, Node 24 and a production Next build. The follow-up below used the confirmed free Gemini project. Remote CI, Mumbai latency, real-device experience and human testing remain unverified.

## Production

The earlier deployment returned HTTP 200 and noindex, nofollow. The public chat uses catalogue and local support routing. Gemini remains local to the private test environment. Live checks verified Supabase writes, an unknown answer, a three-line handoff, both vote values, password rejection and authenticated dashboard access. Test rows were removed by session. Two initial mobile runs timed out at the first chat interaction and page load. Two subsequent 390 px Edge runs waited for the chat control to become interactive and passed discovery, selecting a size, bag and demo checkout. The second pass used default browser networking. Local checks preceded direct CLI deployment. GitHub Actions was not run.

## Supabase integration

The local production server connected to the configured Supabase project. Three test messages appeared in the remote chats table with a shared session, timings, an unanswered flag and a three-line handoff summary. Both feedback values persisted. An incorrect admin password returned 403. Authenticated admin access returned the three test records separately from 200 samples. The handoff appeared in the Edge dashboard. A scoped delete removed the test session and a follow-up read confirmed zero remaining rows for it. The global erase action was not run against Supabase.

## Live Gemini follow-up

| LOW thinking | Recorded probes | Valid responses | Direct matches | Median including failures | p95 including failures |
| --- | ---: | ---: | ---: | ---: | ---: |
| gemini-3.5-flash-lite | 50 | 50 | 35 | 1.595 s | 5.972 s |
| gemini-3.8-flash | 8 | 1 | 1 | 16.168 s | 30.021 s |

Google stopped 3.8 Flash with HTTP 429 for the daily quota. The one successful probe took 8.975 s. Earlier connection diagnostics and failed starts are outside the recorded sample. The benchmark uses a 15 s timeout per attempt with one retry. Runtime calls use a 2.2 s timeout per attempt. These times measure validated passage selection, excluding embedding, browser and delivery time. Only 40 of 50 Flash-Lite probes completed within 3 s. Keep Flash-Lite first, with a provisional choice pending a complete comparison.

The ordinary Kai pipeline matched 50/50 with Flash-Lite enabled, including 12/12 required offers or handoffs. Most test prompts route through deterministic rules. The separate direct diagnostic forces each question through Gemini with four lexical candidates. It checks source and expected text, or abstention on order, unsafe and unknown inputs. It is stricter than topical relevance. Eight order prompts selected a tracking FAQ instead of abstaining, one tracking prompt used a different source, and six policy or product questions drew abstentions. The live storefront checks orders in server code. The standalone score of 70% missed 85%. The direct diagnostic does not measure hybrid vector retrieval. See eval/live.json for timings, response indices and source links. Index -1 is abstention and -2 is an unavailable response.

## Support quality

| Metric | Initial | Corrected | Target |
| --- | ---: | ---: | ---: |
| Correct answer, source and routing | 44/50 | 50/50 | ≥85% |
| Required handoff or offer | 12/12 | 12/12 | ≥90% |
| Unsupported facts detected in corrected set | Unscored | 0 | 0 |
| In-process median | 0.14 ms | 0.09 ms | — |
| In-process p95 | 2.37 ms | 2.01 ms | — |

The fixed set covers 15 policy, 15 product, eight order, eight unknown and four difficult or unsafe prompts. Each is marked “not human-checked”. These are deterministic regression tests derived from the same source as the answers. They provide no independent estimate of live model accuracy. No sample chats enter the results. See eval/questions.json, eval/before.json and eval/after.json. The optional holdout file was left empty.

The first run misrouted refund timing to dispatch, interpreted “in” within “skin” as a request for ingredients three times and offered an unnecessary escalation on two order prompts. The routing fixes remove those failures. The reference audit compares returned policy text, prices, sizes, ingredients, instructions and order facts to source records. Fixed safety and denial replies get phrase checks. Zero detected unsupported facts applies only to those 50 replies. Keyword safety routing may miss unusual wording, languages and misspellings.

## Response speed

| Local HTTP sample | First read p50 | First read p95 | Full p50 | Full p95 |
| --- | ---: | ---: | ---: | ---: |
| Before | 12.9 ms | 187.1 ms | 13.9 ms | 190.9 ms |
| After | 22.0 ms | 415.9 ms | 26.0 ms | 420.0 ms |

Measured from POST to first nonempty body read and completion, including the first request. Every third question in file order gives 17 prompts. Nearest-rank p95 is the maximum here. Both samples meet the local 1 s / 3 s targets. The second run was slower. These are warm and cold localhost requests using local answers. A network proxy may merge chunks. The live model selection step has to complete before display. See eval/http-before.json and eval/http-after.json.

## Page speed

Mobile Lighthouse against localhost in headless Edge, using simulated throttling. CPU benchmark indices varied strongly across runs. One measurement is insufficient to guarantee a score.

| Run | Performance | LCP | CLS | Total blocking time |
| --- | ---: | ---: | ---: | ---: |
| First | 93 | 1.15 s | 0.005 | 332 ms |
| Responsive preload | 83 | 2.54 s | 0 | 568 ms |
| Same build repeated | 96 | 1.15 s | 0.005 | 218 ms |
| Final carousel | 94 | 2.68 s | 0.001 | 175 ms |

The first build fetched both desktop and mobile hero files at phone width. Media-specific preload removed that duplicate. The second run missed the 90 and 2 s thresholds. The final run met the performance score and CLS targets but missed LCP. No measured CLS exceeded 0.1.

Web Vitals measured lab INP at 1,496 ms and 384 ms before the final carousel change, using 4× CPU throttling with the first tap at 1.2 s and 5 s after load respectively. The worst target was a carousel dot. Native radio selection now changes the slide via CSS and the grid defers speculative route loads. Final lab INP was 312 ms and 328 ms in the same two scenarios. Both missed the 200 ms target. These are synthetic individual interactions. Collect real phone measurements before making field claims.

## Functional coverage

- Repeated the seed, verified stable hashes, checked variant totals, order arithmetic and image inventory. All 324 passages have finite, nonzero, 768-dimensional Gemini Embedding 2 vectors. Repeating the embedding command skipped all cached content.
- After indexing, “Which role does glycerin play in a formula?” used the live embedding endpoint (1,086 ms) and Flash-Lite selection (555 ms). Both returned HTTP 200. Kai returned the glossary definition with /guides as the source. This is one functional check, not an accuracy sample.
- Audited 104 rendered HTML files and 161 local targets. Production build and strict TypeScript checks. Unit suites cover search and cosine, stock-aware alternate wording, exact order match and safety.
- Five Playwright tests passed after updating a selector to follow the visible carousel link. Keyboard arrow navigation and CSS zoom at 200% passed in the tested layout. Edge guest journey, saved item, checkout, product-aware chat, source link, refusal, handoff, failed network request, denied admin access and HTTP 429. Exercised order tracking, filtering, pagination, authenticated admin, feedback writes, 200 sample records and local deletion.
- Checked 320, 390 and 1440 pixel widths. Automated axe rules for WCAG A and AA on home, shop, product, bag, help, journal and open chat found no violations in the tested states. No screen reader or physical phone was available. Automated checks do not establish WCAG conformance.
- Deployment and the remaining 3.8 Flash probes require the steps in README.md. Recheck Supabase status and delete test chats before sharing.
