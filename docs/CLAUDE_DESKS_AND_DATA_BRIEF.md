# Soko — desks, data density, and hearing analytics brief for Claude

This file is the assignment. Read it from the top. Part A is the job. Parts B through F are the locked navigation, the pages as they run today, the empty/thin spots that make the product feel unfinished, the hearing and map depth we still lack, and the heavy demo-data scale the presentation needs. Do not invent a different product. Do not rename or reorder the role tabs. Do not throw away `lib/hearing.ts`, `lib/match.ts`, `lib/atlas.ts`, `lib/placement.ts`, or `lib/access.ts`.

Companion evidence (do not contradict without saying so):

- [`docs/CLAUDE_PLATFORM_BRIEF.md`](CLAUDE_PLATFORM_BRIEF.md) — full product, model, speech, and earlier review brief
- Live routes under `app/`, chrome under `components/`, counting rules under `lib/`
- Seed today: [`docs/soko-seed.json`](soko-seed.json) — about 20 members, 4 counterparties, 35 sections

The people and businesses in the seed are fictional sample data. The institution copy about KNCCI is meant to be real. The chrome must feel like a finished product; only the records are sample.

---

# Part A — Master prompt

You are four reviewers at once, and you must not let any one of them flatten the others.

1. **Senior product analyst.** For every existing tab and every nested tab on every role desk, say what decision that screen exists to support, what data the person needs in one glance, what is already computed in `lib/`, what is shown, and what is missing or unreadable. Missing means not collected, collected but not shown, or shown as bare words or bare numbers with no context.

2. **Senior UI/UX designer for operational desks.** The navigation structure is **locked and intentional**. Tab names, tab order, and which role sees which tabs are deliberate. Do **not** propose renaming, merging, splitting, or deleting those tabs. Your job is the **inside** of each page: hierarchy, density, flowing readable views, empty states that still look like a product, and visualisations that a president, a county officer, a buyer, or a member can consume without feeling the screen is empty or like a scam. Keep the brand: forest `#0E1F1A`, lime `#D3F36B`, gold `#F0C419` only for waiting or attention, Plus Jakarta Sans on desks, Space Grotesk and Inter on the public site. No glassmorphism, no purple SaaS, no cream-and-serif editorial kit.

3. **Data visualisation and geospatial analyst.** Specify, page by page, which chart, matrix, map layer, meter, timeline, or ranked list belongs there; what exact series it plots; which existing function feeds it (`issueIndex`, `countyRows`, `industryRows`, `marketRows`, `localityRows`, `placeReadings`, `hearingReport`, `rankFor`, `coverage`, `placementMeans`, `thesisFit`, etc.); and when an external API or dataset is worth using. For the Chamber hearing and Today map especially: commodity (industry), area (county/locality), percentages/shares, and **risk bands** on the map (for example none / watch / mild / elevated / place-problem), with labels a non-technical officer can read. Do not invent vanity charts. Every visualisation answers a decision.

4. **Demo-scale systems thinker.** The presentation must feel close to Kenyan Chamber reality: on the order of **~100,000 members**, **~2,500 buyers**, **~4,500 investors**, **~400 partners**, with hearing/transcript volume scaled with members, plus proportional requirements, introductions, stands, and a gazetteer that covers all 47 counties. Today the app loads one JSON into React state and persists the whole document to `localStorage` (`lib/store.tsx`). That path cannot hold this scale. Propose a buildable path that keeps the named walkthrough accounts (Amina, Elena, Kitui Blossom, DIS-1, etc.) and the counting rules, while making directories and maps feel data-heavy. Prefer IndexedDB or compact indexes + pagination over shipping a 50MB+ JSON into `localStorage`. Do not break the acceptance tests that lock the small unmodified seed (`lib/__tests__/accept.test.ts`); keep a small seed for tests and a heavy generator for demo.

## The problem you must solve

The system is now **very intentional**, especially the **page tabs, their names, and their purposes** for every role. That structure is good. Leave it.

What is not good: the **views, data, and information inside those pages** are not easily consumable or flowing. Some pages are mostly prose. Some pages are bare numbers with almost nothing around them. Under a heavy seed, many queues still show empty copy. Together this can feel **empty or like a scam** in a presentation — as if the product promises a national Chamber floor and then shows a thin prototype.

Your job is to prescribe how every existing page inside the locked tabs becomes dense, readable, and decision-ready — without changing the tab set.

## What you must return

Write **one markdown blueprint**, as long as it needs to be. Do not shorten it to a moodboard. Title it **Soko desks and data blueprint**.

Use this structure, and do not stop early:

1. **Verdict.** One page: which desks already feel like a product, which feel empty or scam-thin, and the five changes that would move consumability the most — without touching tab names.

2. **Locked navigation confirmation.** Restate the tab lists below and confirm none are renamed, merged, or removed. If a nested tab inside a page (for example Hearing’s Place / Industry / Market) needs denser content, say so without renaming it.

3. **Page-by-page consumability plan.** For every route and nested tab in Part C: keep shell / densify content / rebuild interior. For each densify or rebuild: what the person sees in order; which viz or layout; which `lib/` function or new derived field; empty/loading/error state that still looks intentional; why it stops feeling empty.

4. **Hearing and risk map depth.** A dedicated section for Chamber Today map + Hearing Place / Industry / Market / Briefing + Reports. Define risk bands from existing place-test and share math (or a small extension beside `lib/atlas.ts`), map legend labels, commodity × area × issue views, and how percentages appear. Name what is already computed but unused (`industryRows`, `marketRows`, `localityRows`, `corpusShape`, `kabarnetRoads`, `domesticRoads`, `baringoIndustries`).

5. **Visualisation catalogue.** A table: viz id, type (choropleth, matrix, meter, ranked table, pipeline, sparkline, etc.), pages that use it, data source function, interaction (click county → Hearing Place, click cell → name drawer). Prefer extending `KenyaMap`, `AtlasView` / `components/brief.tsx`, `StatCard`, `RuleCard`, CSS meters — not a random new chart library unless you justify it.

6. **External services and data sources.** Accept or reject with a reason: geocoding, drive-time to fairs, cold-chain/road layers, weather/season, KNBS or trade stats, certificate registries, STT/translation, notifications, business-registry lookup, and any Kenyan/EAC open data. For each accepted item: which existing page (not a new tab), what decision it answers, API or dataset name, key or keyless, fail-closed behaviour. Do not put private contacts on public pages.

7. **Heavy demo data plan.** Target volumes, what stays hand-authored for the walkthrough, generator shape, storage (why not `localStorage` alone), pagination/search rules so directories do not render 100k DOM rows, how hearing sections scale, and how dashboards stay fast (pre-aggregate county/sector/issue indexes). Keep unit tests on the small seed.

8. **Sequence.** Build order marked S / M / L. Put shared viz components and risk-band helpers before page wiring. Put heavy-seed generator after the desks can paginate.

Rules:

- **Do not change role tabs** (labels, order, or which role sees which). Nested tabs inside a page may gain content; they may not be renamed unless a label is factually wrong — and even then prefer keeping the name.
- Do not hardcode hearing results. Shares, scores, coverage, map colours, and risk bands must come from records.
- Do not put a cart, checkout, or in-app negotiation thread on the product.
- Do not put “reset demo”, “fictional”, “sample”, or “for the presentation” on a live screen.
- Gold = pending/attention. Lime = selection/success-soft. Forest = structure/primary. Do not use gold as active nav colour.
- County officer: speaker names only inside their county; other counties stay counts.
- Voice never appears on the public directory or on a buyer’s view of a business.
- Prefer fixing the interior of an existing page over adding a new route.
- Name files and functions so an engineer can implement.

A short memo is a failed review.

---

# Part B — Locked navigation (do not change)

Desk chrome: `components/chrome.tsx` (`Desk`). Role layouts:

## B1. Chamber — `app/kncci/layout.tsx`

Roles: `kncci_national`, `kncci_county` (same nav; county redaction via `projectState` / name masking).

| Order | Label | Route |
| --- | --- | --- |
| 1 | Today | `/kncci/home` |
| 2 | Members | `/kncci/members` |
| 3 | Counterparties | `/kncci/counterparties` |
| 4 | Introductions | `/kncci/introductions` |
| 5 | Events | `/kncci/events` |
| 6 | Hearing | `/kncci/hearing` |
| 7 | Reports | `/kncci/reports` |
| 8 | Verification | `/kncci/verification` |
| 9 | Governance | `/kncci/governance` |

Hearing nested tabs (`app/kncci/hearing/page.tsx`) — also locked:

| Order | Label | id |
| --- | --- | --- |
| 1 | Place | `place` |
| 2 | Industry | `industry` |
| 3 | Market | `market` |
| 4 | Sections and review | `review` |
| 5 | Beside demand | `beside-demand` |
| 6 | Briefing | `briefing` |

## B2. Member — `app/member/layout.tsx`

| Order | Label | Route |
| --- | --- | --- |
| 1 | Today | `/member/home` |
| 2 | Introductions | `/member/introductions` |
| 3 | Profile | `/member/profile` |
| 4 | Offerings | `/member/offerings` |
| 5 | Demand | `/member/demand` |
| 6 | Preview | `/member/preview` |
| 7 | Peers | `/member/peers` |
| 8 | Events | `/member/events` |
| 9 | Voice | `/member/voice` |

Mobile primary strip today: Today, Introductions, Profile, Voice. Keep that intent unless you have a strong consumability reason that does not rename items.

## B3. Market — `app/market/layout.tsx`

Filtered by counterparty `type`:

| Role | Tabs shown |
| --- | --- |
| Buyer | Discover, Assistant, Requirements, Introductions, Floor |
| Investor | Discover, Introductions, Floor (Investment openings live as a tab **inside** Discover, not a new nav item) |
| Partner | Discover, Mentorship, Introductions, Floor |

| Label | Route |
| --- | --- |
| Discover | `/market/discover` |
| Assistant | `/market/assistant` |
| Requirements | `/market/requirements` |
| Mentorship | `/market/mentorship` |
| Introductions | `/market/introductions` |
| Floor | `/market/floor` |

## B4. Public site — `components/site.tsx`

How it works (`/#steps`), Who (`/#who`), Directory (`/directory`), Contact (`/contact`), Sign in (`/signin`). About (`/about`) is reachable; do not invent a new public IA. Business file: `/business/[id]`.

---

# Part C — Inventory: what is on each page today, and why it can feel empty

Use this as evidence. Prescribe denser interiors; do not invent alternate tabs.

## C1. Shared building blocks already in the repo

| Piece | Path | Notes |
| --- | --- | --- |
| Kenya map | `components/kenya-map.tsx`, `kenya-map-canvas.tsx` | Leaflet + Esri streets + geoBoundaries ADM1. Points: speakers, members, binary `hot` |
| Atlas / Reports UI | `components/brief.tsx` | Matrices, meters, place readings, supply coverage — richest hearing UI |
| Portal metrics | `components/portal.tsx` | `PageHeader`, `StatCard`, `PortalSection`, `RuleCard`, `ScoreParts` |
| Desk chrome | `components/chrome.tsx` | `Tabs`, `FractionButton`, `StatusChip`, `Desk` |
| Evidence | `components/evidence.tsx` | `MemberEvidence`, `Blockers` |
| Hearing math | `lib/hearing.ts` | Fractions, place test helpers, `hearingReport` |
| Atlas math | `lib/atlas.ts` | `issueIndex`, `countyRows`, `industryRows`, `marketRows`, `localityRows`, `placeReadings`, `corpusShape` |
| Match | `lib/match.ts` | `rankFor`, `coverage`, readiness |
| Placement | `lib/placement.ts` | Band means |
| Invest | `lib/invest.ts` | `thesisFit` |
| Access | `lib/access.ts` | `projectState`, county masking, party labels |

There is **no** Recharts/D3 dependency today. Bars are CSS tracks. Prefer extending this language unless a library earns a clear decision.

## C2. Analytics already computed but under-shown

| Function / field | Where computed | Where shown today | Gap |
| --- | --- | --- | --- |
| `industryRows` | `lib/atlas.ts` | Reports (`AtlasView`) | Hearing **Industry** tab mostly chips + honey special-case fractions |
| `marketRows` | `lib/atlas.ts` | Reports | Hearing **Market** tab is a few sentences or “No speaker named this market.” |
| `localityRows` | `lib/atlas.ts` | Reports drill-down | Hearing Place lists complaints; no locality matrix |
| `corpusShape` | `lib/atlas.ts` | Reports | Not on Hearing Briefing / Today |
| `kabarnetRoads`, `domesticRoads`, `baringoIndustries` | `hearingReport` / tests | Tests / partial narrative | Not first-class UI |
| Place-test rules | `placeReadings` | Hearing Place RuleCards; Today “Place problems” | Map colour is binary `hot`, not share % or risk band |
| `placementMeans` | `lib/placement.ts` | Chamber Events, Member Events | Market Floor shows raw contacts only |

## C3. Chamber pages

### Today — `/kncci/home` (`app/kncci/home/page.tsx`)

**Purpose (intentional):** national or chapter snapshot — supply, demand, intros, hearing heat.

**Shows now:** four StatCards; waiting list; KenyaMap (speakers / members / hot); top issue share bars; Baringo / Kisumu / national road fractions; supply-by-sector bars; demand-vs-supply text rows; intro pipeline bars; place-problem list.

**Empty / thin risk:** “No introduction is waiting.”; “No county has met the place test.” Demand rows are text without coverage meters. Map has no commodity layer and no graded risk labels. Under a heavy seed this page must still read in one glance (aggregates), not dump 100k rows.

**Ask of Claude:** densify with coverage %, risk-banded map legend, commodity filter or stacked context, and empty states that show structure (zero waiting still looks like a control room).

### Members — `/kncci/members` + `/kncci/members/[id]`

**Purpose:** registry and file depth.

**Shows now:** stage×sector table; searchable file table (kg, docs, stage, speech count); detail with docs, products, fit, speech, intros.

**Thin risk:** no map of members; speech count without issue mix; at 100k members an unpaginated table will freeze the browser.

**Ask of Claude:** pagination/search UX, stage distribution visuals, per-file hearing mini-profile, without a new nav tab.

### Counterparties — `/kncci/counterparties`

**Purpose:** buyers / investors / partners beside requirements and scores.

**Shows now:** relatively rich — coverage %, blockers, top-5 scores.

**Thin risk:** with ~7,400 counterparties, a flat list of every party is unusable; empty “No requirement on file” for many generated parties.

**Ask of Claude:** grouping, filters, summary metrics by type, and how a heavy list stays consumable.

### Introductions — `/kncci/introductions`

**Purpose:** queue and gates.

**Shows now:** pipeline StatCards; queue; enquiries.

**Thin risk:** “No introduction is on file.” / “No enquiry has arrived.” — presentation death if seed stays at zero intros.

**Ask of Claude:** pipeline visualisation that works at thousands of intros; seeded realistic mix of statuses for demo.

### Events — `/kncci/events`

**Purpose:** placement quality vs contacts.

**Shows now:** band mean StatCards; near/middle/far tables.

**Thin risk:** numbers-forward; no floor diagram; means lack a visual beside the table.

**Ask of Claude:** consumable placement story on this same tab.

### Hearing — `/kncci/hearing` (critical)

**Purpose:** what members said, by place, industry, market; review; beside demand; briefing.

**Shows now:**

| Nested tab | Today | Empty / scam-thin pattern |
| --- | --- | --- |
| Place | Map + RuleCards + complaint list + not-heard | Binary hot only; no % choropleth; no locality matrix |
| Industry | Industry chips; speaker count; **honey-only** bullets | Non-honey industries are essentially empty |
| Market | Chips; europe/gulf special sentences | Other markets: count or “No speaker named this market.” |
| Sections and review | Low confidence, disagreements, volume checks | Operational lists — OK if seeded |
| Beside demand | Ranked `MemberEvidence` | Overlaps Reports supply; OK if dense |
| Briefing | A few hardcoded fraction labels + unused issue codes + save | Feels hand-thin; should pull live atlas problems + % |

**Ask of Claude (depth we have not shipped):**

- Transcript / section analytics **per commodity (industry)**, **per area (county and locality)**, with **percentages and shares** (speakers who raised X over speakers heard in that slice).
- Map with **labelled risk areas**: e.g. no signal / watch / mild risk / elevated / place problem (place test met). Legend readable in a boardroom.
- Industry and Market tabs must feel as dense as Reports matrices, not special-case prose.
- Briefing must assemble from live readings, not three frozen sentences.
- Reuse `industryRows`, `marketRows`, `localityRows`, `placeReadings`, `issueIndex`, `corpusShape`; extend risk banding beside `placeTest` rather than hardcoding colours.

### Reports — `/kncci/reports`

**Purpose:** full atlas.

**Shows now:** richest hearing UI via `AtlasView`.

**Ask of Claude:** keep as the deep analytical surface; align Hearing tabs so they are not a weaker duplicate; define what Today vs Hearing vs Reports each uniquely answers so the three do not feel redundant or empty by comparison.

### Verification — `/kncci/verification`

**Purpose:** document queue + profile-vs-speech.

**Shows now:** tables and disagreement resolution.

**Thin risk:** dense tables, little visual summary of document risk nationwide.

**Ask of Claude:** summary strip / matrix heatmap consumability, still on this tab.

### Governance — `/kncci/governance`

**Purpose:** consent and county naming rules.

**Shows now:** consent table + county naming table.

**Ask of Claude:** make the policy visible as a product surface, not a spreadsheet dump — without a new tab.

## C4. Member pages

| Tab | Route | Today | Thin / empty pattern |
| --- | --- | --- | --- |
| Today | `/member/home` | Stats, sector share, anonymised demand, intro chips | Fairly solid; empty demand/intros copy |
| Introductions | `/member/introductions` | Accept/decline flow | “No buyer has asked…” |
| Profile | `/member/profile` | Nested identity/place/products/licences/markets/investment/voice | Place often a path string; voice = type counts |
| Offerings | `/member/offerings` | Editable products; sector share % | Numbers-forward; weak visual of share |
| Demand | `/member/demand` | ScoreParts + rules | Empty if no matching ask |
| Preview | `/member/preview` | public / buyer / after / fit | **buyer & after tabs are pad-note words-only** — high empty/scam risk |
| Peers | `/member/peers` | Peer table | No county peer map |
| Events | `/member/events` | Stand vs band average | Numbers-only; empty if no stand |
| Voice | `/member/voice` | record / transcripts / sections / briefings | Briefings empty until published |

**Ask of Claude:** especially Preview buyer/after interiors, Offerings share viz, Voice briefing presence — all inside existing tabs.

## C5. Market pages

| Tab | Route | Today | Thin / empty pattern |
| --- | --- | --- | --- |
| Discover | `/market/discover` | Search, sector volume, list, map of published counts; investor openings | Map has `speakers: 0`, no hearing heat/risk; blank list when filters miss |
| Assistant | `/market/assistant` | Ask / shortlist / coverage / compare (buyer) | Strong for buyers; investor/partner get a thin redirect line |
| Requirements | `/market/requirements` | Coverage + ranked table | Buyer-centric; empty if none |
| Introductions | `/market/introductions` | Status + contacts | “None yet.” |
| Floor | `/market/floor` | Stand tables | No `placementMeans`; no hall diagram |
| Mentorship | `/market/mentorship` | Seekers + offer | “No business has asked for a mentor.” |
| Business file | `/market/business/[id]` | Offer/docs/place/fit/events | Place thin |

**Ask of Claude:** Discover map should carry supply density and, where policy allows, place-risk **without** exposing voice quotes to buyers. Assistant empty states for non-buyers should still feel intentional (not a dead end sentence).

## C6. Public pages

| Route | Today | Thin / empty pattern |
| --- | --- | --- |
| `/` | Marketing hero, copy, FACTS cards | Words-heavy; little live registry pulse |
| `/about` | Institution copy | Words-only |
| `/directory` | Filters + list | No map; readiness not shown; first-product volume only |
| `/business/[id]` | Offer / Documents / Place / Events | **Place tab often one line** |
| `/contact` | Form | OK |
| `/signin` | Role chooser | Demo auth — do not put “demo” chrome on it |

**Ask of Claude:** public directory and business Place tab must not feel like a hollow brochure when the Chamber desk claims a national floor. Live counts are fine; do not leak voice or private contacts.

---

# Part D — Hearing depth and risk mapping (explicit ask)

This is the depth we have not fully shipped. Prescribe it inside **existing** Chamber Today, Hearing, and Reports surfaces.

## D1. Decisions the Chamber must make from speech

- Is this a **place problem** (roads, cold chain, etc. across industries in one county) or an **industry problem** inside one trade?
- Which **commodities** are speaking, and what **share** of heard speakers in that commodity raised each issue?
- Which **markets** (domestic, EAC, COMESA, Europe, Gulf, Asia) are blocked by which issues?
- Where should a briefing or a presidential glance land first — which counties are **mild** vs **elevated** vs **place-problem**?
- Who is published but **not yet heard** in a selected county?

## D2. Risk bands (propose exact thresholds)

Today `placeProblem` is boolean from `placeTest` (at least 3 speakers, ≥2 industries, ≥50% of county speakers). Maps only flip `hot`.

Propose graded bands derived from the same fractions, for example (you may refine with justification):

| Band | Label on map | Intent |
| --- | --- | --- |
| none | No hearing signal | No speakers / no complaints in slice |
| watch | Watch | Speakers heard; issue share below mild threshold |
| mild | Mild risk | Elevated share or 2 of 3 place-test rules |
| elevated | Elevated risk | High share, multi-industry, not yet full place test |
| place | Place problem | `placeTest` true — gold attention |

Require: legend on Today and Hearing Place; county click still opens Hearing Place for that county; labels suitable for a non-technical board; county officer still never sees other counties’ speaker **names**.

## D3. Commodity / area / percentage views

On Hearing **Industry**: full issue×commodity matrix or meters from `industryRows`, not honey-only.

On Hearing **Market**: full `marketRows` plus special narratives (europe certification, gulf∩cold) as callouts on top of the matrix, not instead of it.

On Hearing **Place**: map + `placeReadings` + `localityRows` for the selected county + % shares.

On **Briefing**: auto-assemble top place problems, top unused codes only as secondary, with live fractions.

On **Reports**: remain the printable/deep atlas; do not gut it to fix Hearing — lift Hearing up to Reports’ density where the nested tab’s job requires it.

## D4. What must never appear where

- Public directory / public business / buyer business view: no quotes, no complaint text, no speaker identity from voice.
- Buyer Discover map: supply density yes; hearing risk only if it does not leak speech content — prefer county-level place-problem flags already used for trade blockers, not quotes.

---

# Part E — Heavy demo data (explicit ask)

## E1. Target volumes (sensible presentation scale)

| Entity | Target order of magnitude |
| --- | --- |
| Members (published + unpublished mix) | ~100,000 |
| Buyers | ~2,500 |
| Investors | ~4,500 |
| Partners | ~400 |
| Requirements | proportional to buyers (many active) |
| Intro requests | thousands across pipeline statuses |
| Recordings / sections | scale with members so hearing maps and matrices are dense (not stuck at 35 sections) |
| Gazetteer | all 47 counties; localities enough for place drill-down |
| Stands / events | enough to make Floor and Events feel busy |
| Walkthrough cast | keep Amina, Mutua, Jane, Isiolo, Elena, Yusuf, Wanjiku, Peter, national, Machakos, Kitui Blossom scores, DIS-1 |

Browse depth: presenters must be able to **search and open** real rows (paginated), not only see a dashboard number. Compact index rows plus detail-on-demand is acceptable if full 100k nested objects cannot live in React state.

## E2. Hard constraints of today’s architecture

- `lib/store.tsx` imports `docs/soko-seed.json`, clones into React state, persists **entire** state to `localStorage` key `soko:v1` after hydration.
- `localStorage` ≈ 5MB. ~100k members alone will not fit.
- `projectState` and many desks `filter`/`map` **all** members; directories render full lists.
- Acceptance tests lock exact small-seed totals and IDs (`lib/__tests__/accept.test.ts`). Do not break them; keep small seed for CI and generate heavy data for demo.

## E3. What Claude must prescribe

- Generator approach (script, deterministic PRNG, Kenyan names/sectors/counties).
- Storage: IndexedDB and/or compact indexes; what still uses `localStorage` (session, small overlays).
- Pagination, search, and pre-aggregated county/sector/issue indexes for Today / Hearing / Discover.
- How `rankFor` / `coverage` avoid scoring 100k members on every keystroke (sector prefilter, indexed shortlist, worker — pick one buildable approach).
- How hearing sections are generated so place-test and risk bands actually light up across many counties — not only Machakos/Baringo/Kisumu story counties (those story counties must remain true).
- Sign-in chooser: still the named cast; do not force picking among 100k users.

---

# Part F — Empty/scam feeling: the standard to meet

A page fails this brief if a presenter would feel any of:

1. **Words alone** — a tab that is mostly a paragraph or pad-note with no live structure.
2. **Numbers alone** — a StatCard or mean with no sentence, comparison, or visual context.
3. **Structural emptiness** — primary queues at zero with a one-line empty state and no skeleton of the working desk.
4. **Broken promise** — Chamber claims national hearing/supply, but Industry/Market/Place look blank for most selections.
5. **Scale denial** — UI that only works for 20 rows when the story is a national Chamber.

A page passes when: the locked tab’s purpose is obvious in under five seconds; live aggregates and at least one honest visualisation or structured table support the decision; empty states still show the shape of the tool; heavy data is browsable without freezing.

---

# Part G — File map for implementers (after your blueprint)

Claude should name these when recommending work:

| Area | Paths |
| --- | --- |
| Chamber layout / pages | `app/kncci/layout.tsx`, `app/kncci/*/page.tsx` |
| Member | `app/member/layout.tsx`, `app/member/*/page.tsx` |
| Market | `app/market/layout.tsx`, `app/market/*/page.tsx` |
| Public | `app/page.tsx`, `app/about/page.tsx`, `app/directory/page.tsx`, `app/business/[id]/page.tsx`, `app/contact/page.tsx`, `app/signin/page.tsx` |
| Map / atlas UI | `components/kenya-map.tsx`, `components/brief.tsx` |
| Counting rules | `lib/hearing.ts`, `lib/atlas.ts`, `lib/match.ts`, `lib/placement.ts`, `lib/access.ts`, `lib/invest.ts` |
| Store / seed | `lib/store.tsx`, `docs/soko-seed.json`, `lib/types.ts` |
| Tests to protect | `lib/__tests__/accept.test.ts`, `lib/__tests__/seed.test.ts`, `lib/__tests__/access.test.ts` |

---

# Closing instruction to Claude

The tabs are the product architecture. They are intentional and **must stay**.

The interiors are not yet presentation-grade. Make them consumable and flowing: data, visualisations, risk-mapped hearing, APIs worth using, and a heavy but buildable demo-data path.

Return the full **Soko desks and data blueprint** as specified in Part A. Do not stop at a summary.
