# Soko — build spec for Cursor

Put this file, `soko-seed.json`, and `soko-system-design.md` in the repo under `docs/`. Point Cursor at this file first. The design document holds the reasons. This file says what to build, in what order, and how to check it.

## 0. What you are building

Soko is a KNCCI (Kenya National Chamber of Commerce and Industry) marketplace with three role interfaces:

- **Member** (businesses and farmers) at `/member/*`
- **Counterparty** (buyers, investors, partners) at `/market/*`
- **KNCCI desk** at `/kncci/*`

There is also a public marketplace at `/` and `/business/[id]`. It is a presentation MVP: no backend, no real auth, no paid APIs. All data lives in browser `localStorage`, seeded from `docs/soko-seed.json`. An action taken in one role must be visible in the other roles after switching user or refreshing.

Replace the existing prototype's layout. Reuse its Next.js setup and any helpers that still fit.

## 1. Hard rules (do not break)

1. No cart, checkout, price-as-purchase or buy button anywhere.
2. Members never see a counterparty's name, organisation or country before KNCCI marks the introduction `introduced`. Show the region and organisation type only (e.g. "Northern Europe food importer").
3. Counterparties never see member contact details or document files before `introduced`, and never see any voice data.
4. No complaint audio or transcript appears on any public or counterparty page.
5. Every match score shows its reason lines. Every share shows its denominator ("3 of 5"), and clicking it opens the list of speakers behind it.
6. Every number on the hearing desk is **computed from `sections` at render time** using the counting rule in §5. No hardcoded totals or paragraphs.
7. Anything simulated carries a visible label (see §8).
8. All people are fictional. Keep the seed names.
9. Interface language is English. Swahili quotes are shown in the original with English beside them.

## 2. Stack and structure

- Next.js (App Router), TypeScript, client components for anything touching the store.
- No new UI framework is required. If the repo already uses Tailwind, keep it.
- Suggested folders:

```
app/
  page.tsx                      # P1 marketplace
  business/[id]/page.tsx        # P2 public business page
  signin/page.tsx               # P3 role + person picker, reset link
  member/{home,profile,preview,offerings,demand,peers,events,introductions,voice}/page.tsx
  market/{discover,assistant,business/[id],requirements,introductions,floor,mentorship}/page.tsx
  kncci/{home,members,members/[id],counterparties,introductions,events,hearing,reports,verification,governance}/page.tsx
lib/
  types.ts        # §3
  store.ts        # §4
  match.ts        # §6
  hearing.ts      # §5
  placement.ts    # §7
  access.ts       # visibility rules
  __tests__/      # §10 acceptance tests
components/
  Tabs.tsx, Fraction.tsx (clickable "n of N"), StatusChip.tsx, SpanPlayer.tsx, KenyaMap.tsx, FloorPlan.tsx, SimulatedBadge.tsx
```

Tabs are URL-addressable: `?tab=industry`, so the presenter can deep-link and refresh without losing place.

## 3. Types (`lib/types.ts`)

Match the seed's JSON shape exactly. Key types:

```ts
type DocStatus = 'verified' | 'submitted' | 'in_progress' | 'not_started' | 'missing' | 'expired';
type Market = 'domestic' | 'europe' | 'gulf' | 'eac' | 'comesa' | 'asia' | 'no_buyer';
type SectionType = 'identity' | 'fact' | 'complaint' | 'ask';
type IntroStatus = 'requested' | 'reviewing' | 'awaiting_member' | 'introduced' | 'continuing' | 'closed' | 'held';
type Role = 'member' | 'buyer' | 'investor' | 'partner' | 'kncci_national' | 'kncci_county';

interface Place { id: string; name: string; level: 'county'|'subcounty'|'locality'; parent: string|null }
interface Member {
  id: string; name: string; contact: string; sector: string; placeId: string;
  verified: boolean; published: boolean; held?: boolean; kncciFlag?: 'mentoring_route';
  products: { id: string; name: string; unit: string|null; monthlyVolume: number|null; minQty: number|null; seasonMonths: number[]; photos: string[] }[];
  documents: { type: string; status: DocStatus; expiry: string|null }[];
  targetMarkets: Market[]; exportExperience: string[];
  seekingInvestment: null | { band: string; instrument: string; useOfFunds: string; stage: string };
  mentorshipSought: boolean; aggregationOpen: boolean;
}
interface Counterparty { id: string; name: string; org: string; country: string; region: string; type: 'buyer'|'investor'|'partner'; orgType: string; cleared: boolean; thesis?: any; expertise?: string[] }
interface Requirement { id: string; counterpartyId: string; productFamily: string; monthlyVolume: number; unit: string; certificates: string[]; market: Market; text: string; status: 'active'|'paused'|'closed'; showAnonymised: boolean; needsColdChain?: boolean }
interface Section {
  id: string; recordingId: string; speakerId: string; speakerGroup: 'member'|'demand';
  type: SectionType; activity: string|null; industry: string; industrySource: 'speech'|'profile';
  product: string|null; placeId: string; placeSource: 'speech'|'profile'; otherPlaceId: string|null;
  market: Market|null; issue: string|null; ask: string|null; fact: any;
  quoteOrig: string; quoteEn: string; start: number; end: number; confidence: number;
  linkedSectionId: string|null; correctedFrom: Partial<Section>|null;
}
interface IntroRequest { id: string; counterpartyId: string; memberIds: string[]; requirementId?: string; purpose: 'buy'|'invest'|'partner'|'mentor'; message: string; status: IntroStatus; history: { status: IntroStatus; at: string; by: string }[]; kncciNotes: string[]; memberAccepted?: Record<string, boolean>; outcome?: string }
interface UsageEvent { id: string; at: string; actorId: string|null; kind: 'search'|'view_business'|'shortlist_add'|'compare'|'coverage_viewed'|'doc_status_viewed'|'fit_check_viewed'|'interest_signal'|'task_opened'; payload: any }
```

Add `Stand`, `Event`, `Recording`, `Briefing`, `Disagreement`, `Correction` following the seed.

## 4. Store (`lib/store.ts`)

- Key `soko:v1`. On first load, if absent, copy `soko-seed.json` into it.
- `getState()`, `update(fn)` (immutable update + save), `resetDemo()` (reload seed).
- Fire a `window` `storage` listener and a custom `soko:change` event so open tabs re-render.
- `session` is stored under `soko:session` (the selected user from `seed.users`).
- Every mutating action also appends a `UsageEvent` or an `audit` entry where the design says so.
- A visible **Reset demo data** link on `/signin` and in every footer.

## 5. Hearing logic (`lib/hearing.ts`)

**Counting rule.** Identity, fact and ask sections are not complaints. A complaint counts once per speaker, per issue, per place. The denominator is distinct speakers in the slice. Industry = `section.industry` (from speech). A speaker belongs to a market slice if any of their sections has that market.

Implement:

```ts
countyOf(placeId): string                        // walk gazetteer to level 'county'
speakers(filter: (s: Section) => boolean): Set<string>
complaintSpeakers(issue, filter?): Set<string>   // type === 'complaint' && issue match
fraction(numer: Set<string>, denom: Set<string>) // { n, N, numerIds, denomIds }
dominantIssue(sliceFilter)                       // highest complaint-speaker count; ties returned together
placeTest(placeFilter, issue)                    // true if >= 3 speakers AND >= 2 industries AND >= 50% of place speakers
disagreements(members, sections)                 // sector: identity section industry (conf >= 0.8) != member.sector
```

Hearing desk tabs (`/kncci/hearing?tab=`): `map`, `industry`, `place`, `market`, `sections`, `disagreements`, `beside-demand`, `relations`, `movement`, `review`, `briefing`. A shared filter bar (industry, county/locality, market, issue) is kept in the URL and applies to every tab.

## 6. Matching (`lib/match.ts`)

A business is a candidate if its sector or product family equals `requirement.productFamily`. Score out of 100:

- Product family match: **20**
- Certificates: **40** split equally across required certificates. Each counts by status: `verified` 100%, `submitted` 50%, `in_progress` 25%, otherwise 0.
- Volume: **round(20 × min(1, offered / required))**. Offered = first active offer quantity, else first product's `monthlyVolume`.
- Trust: **5** if `verified` + **5** if readiness stage ≥ 2.
- Season: **10** if the requirement is year-round and the product covers ≥ 6 months, or the offer covers the months needed. (For the seed, give honey members 10.)

**Readiness stage.** 0 if no document is `verified`. 2 if HACCP is `verified` and the member names a non-domestic target market or has export experience. Otherwise 1. Stage 3 is per-requirement: stage 2 plus every required certificate `verified`.

**Gate.** If stage = 0 or `kncciFlag === 'mentoring_route'`, the business shows a grey band ("KNCCI is supporting this business through mentorship. Not available for export introductions.") and no request button. The KNCCI board also refuses to move it to `awaiting_member`.

**Reason lines.** Build them from the same numbers: certificates active/in progress/not started, percentage of volume covered alone, gate reason.

**Coverage.** Sort non-gated candidates by score. *Strict*: only candidates with every required certificate verified. *Relaxed*: all non-gated candidates. Add volumes until the requirement is met. Output, for example: "Kitui Blossom Cooperative and Savanna Gold Apiaries can together offer about 2,600 kg a month against a 2,000 kg requirement. Only Kitui Blossom holds both certificates today."

## 7. Placement (`lib/placement.ts`)

Group `stands` for `uhuru-2026` by `distanceBand` and return the mean contacts with n and member ids. Show this banner on the tab: "Nine stands. Placement, readiness and sector are mixed together here. This does not show that entrance stands are better businesses."

## 8. Simulated pieces and their labels

| Piece | Behaviour | Label on screen |
|---|---|---|
| Speech-to-text | "Use sample note" on `/member/voice` loads the prepared transcript for the signed-in member (R-001 for Amina). Status steps over ~2 s: Received → Transcribed → Cut into N sections. | "Live transcription is not connected in this demonstration. Prepared transcript." |
| Cut and labels | Sections already in the seed; reveal them on completion. | "Prepared cut, following the labelling rules in the design." |
| Audio | No audio files are required. `SpanPlayer` shows a playhead moving from `start` to `end`, with the quote highlighted. | "Sample playback" |
| Sentence parsing | Regex: number + kg/tonne → volume; certificate names from a list; product family from a list; country → market. | "Rule-based parser for the demo" |
| Sign-in | Person picker from `seed.users`. | none needed |

If a member records a new note without a prepared transcript, store the recording with status `awaiting transcription (not connected)` and show it on the KNCCI desk with that status. Never invent sections.

## 9. Build order (each milestone ends demoable)

**M1 · Store, sign-in, shells.** Store with seed/reset. `/signin` with three role cards and the people under each. Three interface shells with their page navigation. Shared `Tabs`, `StatusChip`, `Fraction`, `SimulatedBadge` components.

**M2 · Public marketplace + business pages.** `/` with tabs Businesses, Sectors, Map, Events. `/business/[id]` with tabs Offer, Documents (status only), Place, Events. "Honey" returns three cards. Mwala Hives is listed under livestock until verification is confirmed.

**M3 · Counterparty search.** `/market/discover` (Browse, Map, Investment openings for investors only). `/market/assistant` (Ask, Shortlist, Coverage, Compare). `/market/business/[id]` (Offer, Documents, Place, Fit, Events). Log usage events for searches, views, shortlists, compares and coverage views.

**M4 · Introductions loop.** `/market/introductions` (Request, In progress, Introduced, Closed). `/kncci/introductions` (Board, Request detail, Aggregations, Mentorships, Stalled). `/member/introductions` (Waiting for me, Live, Closed). Enforce the status machine and the identity rule.

**M5 · Member desk.** `/member/home` (Today, Visibility, Tasks), `/member/profile` (Identity, Place, Products, Licences & certificates, Markets & readiness, Investment, People & seasons, Voice & what's public), `/member/preview` (Public, Signed-in buyer, After introduction, Fit check), `/member/demand` (Requirements, My fit, By market, What blocks me), `/member/offerings`, `/member/peers` (Near me, Aggregation, Mentorship, Circles), `/member/events` (Upcoming, My stand, Day log, After).

**M6 · Voice and hearing.** `/member/voice` (Record with the three-switch consent card, My transcripts, My sections with label correction and identity confirm, Briefings). `/kncci/hearing` with all tabs in §5. `/kncci/verification` (Documents, Profile claims, Speech vs profile, Label corrections, Holds).

**M7 · KNCCI operations.** `/kncci/home` (Today, Queues, Pulse), `/kncci/members` + member file tabs, `/kncci/counterparties` (Organisations, Requirements, Search trail, Shortlists and views, Countries), `/kncci/events` (Events, Floor plan with "cluster by sector", Placement vs outcome, Clusters, Reflections), `/kncci/reports`, `/kncci/governance`. Add a county-officer scope for `u-machakos`: other counties' speaker names are replaced by counts.

**M8 · Polish and demo pass.** Empty states as written in the design doc. Run the demo scripts in §11 end to end after a reset.

For each page and tab, the design doc gives Sees / Does / Logic / Writes / Reads from / Hidden / Empty / Presenter. Implement those literally. Page codes in the doc map to routes: P1 `/`, P2 `/business/[id]`, M1–M9 `/member/*`, B1–B8 `/market/*`, K1–K10 `/kncci/*`.

## 10. Acceptance tests (`lib/__tests__`)

These must pass against an unmodified seed. They are the check totals from the brief, recomputed and confirmed against `soko-seed.json`.

| Test | Expected |
|---|---|
| Honey speakers (speech industry) | 5: savanna-gold, kitui-blossom, mwala-hives, isiolo-drylands, tugen-gold |
| Sector disagreements | 1: mwala-hives (livestock vs honey) |
| Machakos honey speakers mentioning roads | 2 of 2 |
| Honey speakers mentioning roads | 3 of 5 (savanna-gold, mwala-hives, tugen-gold) |
| Honey: open certification or export-document complaint | 2 of 5 (savanna-gold, isiolo-drylands) |
| Europe-facing honey speakers | 2 (savanna-gold, kitui-blossom) |
| …of those, certification complaint | 1 of 2 (savanna-gold) |
| Baringo speakers mentioning roads | 4 of 5, across 4 industries |
| Kabarnet locality, roads | 3 of 4 |
| Kisumu speakers mentioning refrigeration | 4 of 5, of which 2 have Gulf-labelled sections |
| National roads | 6 of 14 speakers |
| Domestic-market speakers / roads among them | 10 / 6 |
| Section totals | 35 sections; 17 complaints; 2 asks |
| `placeTest(Baringo, roads)` / `placeTest(Kisumu, refrigeration)` / `placeTest(Machakos, roads)` | true / true / false |
| Match R-ELENA | kitui-blossom 96, savanna-gold 55, isiolo-drylands 38 (gated) |
| Readiness stages | kitui-blossom 2, savanna-gold 2, isiolo-drylands 0 |
| Coverage R-ELENA | strict 1,580 kg = 79%; relaxed 2,600 kg = 130% |
| Placement means, uhuru-2026 | near 23, middle 9, far 3 |

## 11. Demo scripts (end-to-end acceptance)

Run after **Reset demo data**.

**Member.** Sign in as Amina → Home shows counters → Profile › Licences: set Organic "in progress" with an upload → Voice › Record: consent card, "Use sample note" → My transcripts: Swahili and English → My sections: 5 sections (roads, certification Europe, collaboration ask) → Preview › Fit check: "Northern Europe food importer… you rank 2 of 3; Fairtrade not started", with no buyer name. Switch to Jane → Home task "Your note says you keep bees" → answer "Bees".

**Buyer.** Sign in as Elena → Assistant › Ask: "2,000 kg a month of organic Fairtrade honey for Sweden" → Shortlist 96 / 55 / 38 with Isiolo gated → Coverage strict 79%, relaxed 130% → open Kitui › Documents → Introductions › Request Kitui, plus an aggregation request with Savanna → status "requested". Switch to Wanjiku → Discover › Investment openings shows Thika Grove Nuts.

**KNCCI.** Sign in as national secretariat → Home shows 2 introductions waiting → Introductions › open Elena→Kitui (detail shows Amina's interest signal and section A4) → move to "awaiting member" → switch to Mutua, accept → back, mark "introduced" → Elena now sees Kitui's contact; Mutua sees Elena's name. Hearing › Map: Baringo roads 4/5, Kisumu refrigeration 4/5 → Industry › Honey: 5, roads 3/5; play A3; click Mwala → Disagreements → confirm (the public honey count becomes 4) → Place › Baringo: four industries, "place problem" → Market › Europe: 1 of 2 → Beside demand: Kitui 1,580 ready, Savanna ~1,000 not ready, Isiolo → mentorship → Briefing: save. Events › Placement: 23 / 9 / 3 with the banner.

## 12. Visual direction (a proposal; the previous look was rejected)

- **Subject.** A chamber's operating desk and a trade floor, not a SaaS dashboard. Spend the boldness in one place: the hearing map and the coloured transcript spans. Keep everything else quiet.
- **Palette.** Cool paper `#F6F7F4` background; ink `#1A2420` text; acacia green `#2F6B4F` primary actions; honey amber `#B7791F` used only for the "in progress" status; lake blue `#2C5C88` for links and the "verified" status; clay red `#A8432F` for "missing" and "expired". Each issue gets a fixed hue across the map, chips and transcript spans (roads, refrigeration, certification…).
- **Type.** Atkinson Hyperlegible for the interface: it is legible on low-end phones and for low-vision readers. One serif (Literata) only for page titles and quotes. Sentence case throughout. No all-caps labels.
- **Layout.** Left-aligned. On desk pages the data object (map, board, transcript, floor plan) dominates, with the filter bar above it. Do not chop pages into identical rounded cards.
- **Quality floor.** Usable at 380 px width, visible keyboard focus, colour never the only signal (every status chip has text), reduced motion respected.

## 13. Do not

- Add a backend, auth provider, analytics SDK or paid API.
- Hardcode any hearing number or briefing sentence.
- Let a member see a buyer's identity before `introduced`, or a buyer see voice data at any point.
- Add messaging between parties. After introduction, show "Continue directly. KNCCI keeps the status only."
- Use real people or real KNCCI officials.
