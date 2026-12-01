# Phase 4: proof page, Try-it panel, fresh-clone test (30 Nov 2026)

## What works
- **Guided story at the top of the proof page** ("Corridor in 60 seconds"). Three steps picked by code from the recorded HSK testnet events; nothing is hard-coded:
  1. `CR-1795989530-001`: ALLOW_WITH_TRAVEL_RULE, Harbour Cash dropped for missing `attests:sanctions:v1`, paid through the HSP compliant payment (labelled **HSP: local protocol simulator**), verifier ACCEPT, escrow released: [0x9922…40cd](https://testnet-explorer.hskchain.net/tx/0x9922229faa467fcc818266c5450d9f1aef63e93f4e630ff28081f65c2fcc40cd)
  2. `CR-1795989551-103`: BLOCK, with STRUCTURING_ORIGINATOR (3 near-threshold transfers, HK$23,700 in 72h) and INTENT_EVASION (Korean memo) shown; the Blocked evidence pack is anchored: [0x8f4f…403d](https://testnet-explorer.hskchain.net/tx/0x8f4f7c7f7f1f8d17158b3e7943d2c8b152db527063cd64a6a2f283a910b8403d)
  3. `CR-1795989579-201`: SLA missed, escrow refunded to the sender: [0xbd12…1ff8](https://testnet-explorer.hskchain.net/tx/0xbd1272a96c7f5d281a7820d0b2b45bd5973abc98c216242918c416b7fa011ff8)

  Each step links to its transaction and has an **Open case** button that selects the case below.
- **Try the compliance rules** panel, labelled "Runs locally in your browser · not on chain". It runs `<script id="compliance-port">`, a plain-JS port of `rules.ts`, the decision logic of `ComplianceAgent.review` and `heuristicIntent`. It adds no logic of its own. There are three presets:

  | Preset | Result |
  |---|---|
  | Normal invoice | `ALLOW_WITH_TRAVEL_RULE` |
  | Near threshold | `ALLOW` with NEAR_THRESHOLD; pressing Check again gives `BLOCK` (structuring) |
  | Korean evasion memo | `HOLD` (high evasion intent) |

  `agent/test/browser-rules.test.ts` runs the page's script in `node:vm` and requires results deep-equal to `ComplianceAgent` for the presets, structuring, smurfing, watch-list and Travel-Rule-gap cases. It also checks that the constants, watch-list and regex patterns are identical. To support this, `WATCHLIST`, `EVASION_PATTERNS` and `PURPOSE_PATTERNS` are now exported.
- **Mobile polish:**
  - The evidence pack hash and **Re-verify** button now sit directly under each case title.
  - Hashes and addresses are truncated, with a Copy button (full value in the tooltip).
  - Buttons, case rows and links in the story and timeline are at least 44 px tall on phones.
  - The step cards and the form stack into one column.
- **Accent:** the only filled accent button is still Re-verify. Story, preset, Check and Show-pack buttons are neutral.
- **Snapshot safety:** `npm run snapshot` replaces `docs/proof/index.html` only for HSK Chain runs (chain 133/177). A local-chain run writes `.corridor-data/proof-local.html`. Before this fix, following the README on a fresh clone would have overwritten the testnet proof with local hashes.
- **Recorded data:** `.corridor-data` (gitignored) was missing from this container. It was rebuilt from the snapshot embedded in the published page. Re-running `npm run snapshot` on the old template produced a byte-identical `docs/proof/index.html`, so the packs and events are the original recorded bytes. The testnet demo was not re-run.

## Playwright check of `docs/proof/index.html` (served over HTTP, 390×844 and 1400×900)
| Check | 390 px | 1400 px |
|---|---|---|
| Horizontal overflow (scrollWidth − clientWidth) | 0 | 0 |
| Console errors / page errors | none | none |
| Tap targets < 44 px (buttons, case rows, story and timeline links) | none | n/a (inline timeline links on desktop are 14 px) |
| Story → step 2 "Open case" selects | CR-1795989551-103 | CR-1795989551-103 |
| Re-verify: hash matches / anchored on chain (testnet.hsk.xyz) | ✅ / ✅ | ✅ / ✅ |
| Presets | ALLOW_WITH_TRAVEL_RULE, ALLOW, HOLD | same |
| Near-threshold checked twice | BLOCK | BLOCK |

Screenshots:
- [proof-390-story.png](screenshots/proof-390-story.png)
- [proof-390-reverify.png](screenshots/proof-390-reverify.png)
- [proof-390-tryit.png](screenshots/proof-390-tryit.png)
- [proof-1400-story.png](screenshots/proof-1400-story.png)
- [proof-1400-reverify.png](screenshots/proof-1400-reverify.png)
- [proof-1400-tryit.png](screenshots/proof-1400-tryit.png)

## Interface pass (ideas from the hackathon starter playbook, 30 Nov)
The pass took only the parts that fit `design.md`: no new fonts, no glass or motion effects, still one accent.
- **Figures row:** counted from the recorded events: 5 transfers reviewed, 2 settled, 2 split transfers blocked, 1 refunded, 5 evidence packs anchored.
- **"What just happened"** after Re-verify. It explains in plain words what was hashed, which contract was asked over which RPC, and the anchoring tx. It also says what the check does **not** prove: off-chain facts, simulated FPS/FX, the HSP simulator and the demo watch-list. Results show PASS / FAIL / NOT CHECKED chips instead of emoji, so colour is never the only signal.
- **"Read it fairly" note** under each Try-it result.
- **Accessibility:**
  - the case list is reachable and selectable by keyboard (role=button, Enter/Space);
  - visible focus ring and a skip link;
  - `aria-live` on the Re-verify and Try-it results;
  - landmarks (`main`, labelled sections);
  - hidden header text for the auction table's status column;
  - smooth scrolling is off under reduced motion;
  - a meta description.
- **Contrast fixes found by axe:**
  - The light-mode status text was darkened slightly, same hues: amber `#9a6700`→`#855900`, green `#13804b`→`#0f7040`. Both were 4.4:1 on their chip backgrounds; 4.5:1 is needed.
  - In dark mode the Re-verify button now uses dark text on the blue accent. White on `#6ea8ff` was 2.4:1.

| Check (served over HTTP, Playwright Chromium) | Result |
|---|---|
| axe-core 4.10.2 (wcag2a, wcag2aa, wcag21aa, best-practice), light and dark × 390 and 1400 px, after Re-verify and a Try-it run | 0 violations in all four |
| Keyboard only (1400 px) | First Tab stop is the skip link. Enter on case 201 selects it, and Enter on Re-verify gives hash match / anchored = true/true |
| Console errors, horizontal overflow | none, 0 px |

Screenshot: [proof-390-dark.png](screenshots/proof-390-dark.png). The other screenshots were retaken after this pass.

Not adopted from the starter, with reasons:
- The React/Vite site, glass and aurora effects, custom cursor and 3D cards conflict with design.md's restrained case-management look and with the single-file proof page.
- The 90-second video format: the hackathon brief sets no limit, and docs/PITCH.md keeps its 5-minute script.
- Lighthouse: not run.

## Motion pass (1 Dec): the starter's "first group", within design.md
- **Re-verify ceremony:**
  - The two real checks appear as a list with live states. Re-hash goes CHECKING → PASS/FAIL. Asking EvidenceAnchor goes WAITING → CHECKING → PASS / FAIL / NOT CHECKED.
  - The steps advance when the real work finishes. The hash step reports as soon as keccak256 is computed; the chain step waits for the actual RPC answer. No delays are added.
  - The button reads "Verifying…" and is disabled while it runs.
  - A stamp then lands: "Verified on HSK testnet", or "Hash mismatch" / "Not anchored" / "Hash matches · chain not checked". After it comes "What just happened".
- **Figures** count up once to the recorded values. The three story steps fade in on first render.
- **Try-it** shows each rule group in turn with CLEAR / NOTE / FLAG and its findings, then the decision. The rules still run in one pass, so the pacing is presentation only, and the page says so: "The rules run in one pass; shown one by one for readability."
- **Reduced motion:** all of the above is off. Figures show final values at once and the Try-it result appears immediately; 0 running animations.
- **Colours:** no new colours or fonts. The stamp and chips use the existing ok/bad/warn tokens.

| Check (Playwright Chromium, page served over HTTP) | Result |
|---|---|
| Mid-ceremony, with the RPC call held for 2 s | states `pass, working`; button disabled, "Verifying…" |
| End of ceremony | states `pass, pass`; stamp "Verified on HSK testnet"; button re-enabled |
| Figures after count-up (390 / 1400 px) | 5, 2, 2, 1, 5 (from events) |
| Try-it presets, and near-threshold twice | ALLOW_WITH_TRAVEL_RULE, ALLOW, HOLD; BLOCK |
| Reduced motion (390 px) | figures final immediately; Try-it result immediate; 0 running animations |
| axe-core, light/dark × 390/1400 | 0 violations |
| Keyboard only | unchanged: skip link first, Enter selects a case and runs Re-verify (true/true) |
| Console errors, horizontal overflow | none, 0 px |

Screenshots:
- [proof-reverify-checking.png](screenshots/proof-reverify-checking.png)
- [proof-reverify-stamp.png](screenshots/proof-reverify-stamp.png)

The 390 px and 1400 px screenshots were retaken.

## Fresh-clone test (README "Run it yourself")
Cloned `main` at `575f754` into a temp directory and ran the README commands:
| Command | Result |
|---|---|
| `cd contracts && npm install && npx hardhat test` | 10 passing |
| `cd ../agent && npm install && npm test` | 11/11 at that commit (14/14 after this phase) |
| `npx tsc --noEmit` | clean |
| `npm run demo` | started its own local chain, ran 3 scenarios / 5 cases: settled ×2, blocked ×2, refunded ×1 |
| `npm run console` | served on :4177; `/api/meta` returned the local run, `/api/events` returned 41 events, page 200 |
| `npm run snapshot` | **problem found**: it would have overwritten `docs/proof/index.html` with the local run. Fixed (above), then re-checked in the clone: it wrote `.corridor-data/proof-local.html` and `git status` showed only the patched file |

Doc fixes:
- the README test count (11 → 14) and "3 cases" → "3 scenarios, 5 cases";
- the typecheck step was added;
- the snapshot behaviour is now documented.

## Commands run (this repo)
```
cd agent && npm test            # 14 pass, 0 fail  (evidence/agent-tests.log)
cd agent && npx tsc --noEmit    # clean
cd contracts && npx hardhat test  # 10 passing   (evidence/contracts-tests.log)
cd agent && npm run snapshot    # wrote docs/proof/index.html (41 events, 5 packs, network=testnet)
```
No new on-chain transactions were made in this phase.
