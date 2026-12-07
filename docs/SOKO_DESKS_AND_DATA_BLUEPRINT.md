# Soko desks and data blueprint

## How to read this

This blueprint answers *Soko — desks, data density, and hearing analytics brief*. It treats *Soko — full product brief and review brief* as its companion evidence. Where the two briefs disagree, this blueprint follows the newer one and says so. Section 2 lists the places they disagree.

**Scope.** Navigation is locked: tab names, tab order and which role sees which tab do not change anywhere below. Everything here happens inside existing pages:
- layout and hierarchy;
- the data each page shows, and which function feeds it;
- visualisations;
- states for empty, loading and error;
- a demo dataset at national scale that still tells the walkthrough story.

**Evidence and limits.** I could not open the repository. This document is built from the two briefs, and from the first *Soko blueprint* that your team has since implemented. Where a recommendation depends on a pixel I cannot see, it says *verify on the running desk*.

**Names.** Two kinds of function name appear below:
- Names from the briefs, which exist in the code: `issueIndex`, `countyRows`, `industryRows`, `marketRows`, `localityRows`, `placeReadings`, `corpusShape`, `hearingReport`, `placeTest`, `rankFor`, `coverage`, `scoreBusiness`, `readinessStage`, `stageThree`, `placementMeans`, `thesisFit`, `projectState`, `partyLabel`, `canAdvance`, `speakerName`.
- Names from the first blueprint, which I assume the implementation kept: `monthlyVolume`, `familyMatches`, `readyForAsk`, `waitingOn`, `contactOpen`, `MIN_CELL`, `viewerOf`, `withHeardSections`, `eventStatus`, `expireDocuments`, plus store actions such as `holdIntro`, `publishBriefing` and `recordStandContacts`.

If a name changed in the implementation, map it to the equivalent. Every *new* function is defined once, with its signature, in 3.0.4 (page-level helpers), section 4 (risk and briefing) or section 7 (the floor data layer).

**Numbers.** Any figure written as *seed example* describes the small seed. It is never a constant to paste into a component. Wireframes use placeholders such as `{n} of {N}`.

**Sizes.** S is one page. M is a shared component or a field used on several desks. L is a new service or a new object in the model.

---

## 1. Verdict

### 1.1 Desks that already feel like a product

- **Chamber Counterparties.** Coverage percentages, blockers and top-5 scores explain why a party can or cannot be served. At 20 rows it reads as a real desk. At about 7,400 parties it becomes a wall of sections (section 3).
- **Chamber Reports.** `AtlasView` sets the density standard for the whole product. Hearing should rise to it, not the other way round.
- **Market Assistant, for a buyer.** Ask, shortlist, coverage and compare form the strongest flow in the market desk.
- **Member Today and Member Demand.** `ScoreParts` and the reason sentences explain themselves.
- **Chamber Members.** The stage-by-sector matrix plus a searchable file table reads like a registry at seed scale. It is also the page that freezes first at 100,000 files.
- **Hearing, Sections and review; Hearing, Beside demand.** Operational lists that hold up once they are seeded.

### 1.2 Desks that feel empty or scam-thin

Each item is tagged with the failure modes it hits from the brief's Part F: **words alone**, **numbers alone**, **structural emptiness**, **broken promise**, **scale denial**.

| Page | What a presenter feels | Failure |
| --- | --- | --- |
| Hearing **Industry** | Honey gets fractions. Every other industry gets a speaker count. | Broken promise |
| Hearing **Market** | Europe and the Gulf get a sentence each. Everything else says "No speaker named this market." | Broken promise |
| Hearing **Briefing** | Three frozen labels and a save button | Words alone |
| Hearing **Place** | A map coloured hot or not, plus a list. No grade, no locality matrix. | Numbers alone |
| Chamber **Today** | The map only flips `hot`. Demand rows are text without coverage. The intro pipeline is empty at start. | Numbers alone, structural emptiness |
| Chamber and Market **Introductions** | "No introduction is on file." / "None yet." | Structural emptiness |
| Member **Preview**, buyer and after tabs | Pad-note sentences describing a view that is never rendered | Words alone |
| Member **Voice**, Briefings | Empty until something is published | Structural emptiness |
| Public **business file**, Place tab | One line | Words alone |
| Public **Directory** | No map, first-product volume only | Scale denial |
| Chamber **Events** | Three band means and three tables, no picture | Numbers alone |
| Market **Floor** | Raw contacts, no band context, no hall plan | Numbers alone |
| Market **Discover**, map | `speakers: 0`. A national floor drawn as published counts only. | Broken promise |
| Chamber **Verification** and **Governance** | Dense tables that read as spreadsheets | Numbers alone |
| Every directory | Renders every row | Scale denial |

### 1.3 Why it happens

Five causes produce almost all of the thinness. None of them involves the tab structure.

1. **The hearing interior special-cases the story.** The general functions already exist: `industryRows`, `marketRows`, `localityRows`, `corpusShape`. The tabs call the story-specific fractions instead: `honeyRoads`, `europeBlocked`, `kisumuCold`. So any slice outside the story looks blank.
2. **The map speaks binary.** `hot` is one bit. The place test has three rules and a share, and the map throws all of that away.
3. **The store holds one small document.** `lib/store.tsx` clones a 20-member seed into React state and writes all of it to `localStorage`. So queues start at zero, and every list is built to render every row.
4. **Empty states are sentences.** "None yet." removes the shape of the tool at the moment a presenter most needs it.
5. **Some tabs describe a view instead of rendering it.** Preview's buyer and after tabs, Voice's Briefings and the public Place tab all do this.

### 1.4 The five changes that move consumability the most

None of these renames, merges, splits or removes a tab.

1. **One risk vocabulary for every map and matrix.**
   - `lib/risk.ts` grades every county-by-issue cell from the place-test rules and its share: *No signal*, *Watch*, *Mild risk*, *Elevated risk*, *Place problem*, plus *Not heard yet*.
   - `BandLegend` and a banded `KenyaMap` carry it, with issue and industry filters.
   - It lands on Chamber Today, Hearing Place and Reports.
   - The buyer's Discover map gets supply density plus county-level logistics flags, and no speech.
   - Sections 4.2–4.3.
2. **Hearing at matrix density.**
   - Industry, Market and Place call the atlas functions that already exist, in the same `Matrix` that Reports uses.
   - Place problem versus industry problem becomes explicit: a mirrored *industry test*.
   - Briefing assembles itself from live readings.
   - Section 4.
3. **The national floor.**
   - A deterministic generator runs at build time and writes compact indexes, pre-aggregated counts and lazily loaded shards. IndexedDB caches them.
   - *Story guards* keep Amina, Elena, Kitui Blossom, DIS-1 and the three story counties true.
   - Every queue, matrix and map is populated. The acceptance tests keep running on the small seed.
   - Section 7.
4. **Paginated, indexed lists wherever a list can pass 100 rows.**
   - Applies to Members, Counterparties, Introductions, the Verification queue, Directory, Discover and Investment openings.
   - Each gets a summary strip above the list and filter state in the URL.
   - Sections 3 and 7.4.
5. **No words-only tab and no one-line empty state.**
   - Preview renders the real buyer and after-introduction projections.
   - The public Place tab shows county context.
   - Voice Briefings lists published briefings.
   - Every empty queue draws its zero-state structure, names the next actor, and shows one live context number that is not zero.
   - Section 3.0.

If only one week is available: change 1, then the Place and Industry tabs from change 2, then the zero-state rules from change 5. That pass alone removes the hollow feeling from the Chamber desk.

---

## 2. Locked navigation confirmation

The tables below restate Part B of the brief. Nothing in this blueprint renames, reorders, merges, splits or removes any item in them. Nor does it change which role sees which item.

### 2.1 Chamber — `app/kncci/layout.tsx`

Same navigation for `kncci_national` and `kncci_county`. County redaction happens in the data (`projectState`), not in the navigation.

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

Hearing's nested tabs (`app/kncci/hearing/page.tsx`):

| Order | Label | id |
| --- | --- | --- |
| 1 | Place | `place` |
| 2 | Industry | `industry` |
| 3 | Market | `market` |
| 4 | Sections and review | `review` |
| 5 | Beside demand | `beside-demand` |
| 6 | Briefing | `briefing` |

### 2.2 Member — `app/member/layout.tsx`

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

The mobile primary strip stays **Today, Introductions, Profile, Voice**. This blueprint finds no consumability reason to change it. The one action a member must take on a phone (answer an introduction) already sits on the first two items.

### 2.3 Market — `app/market/layout.tsx`

| Role | Tabs shown |
| --- | --- |
| Buyer | Discover, Assistant, Requirements, Introductions, Floor |
| Investor | Discover, Introductions, Floor. Investment openings stays a tab **inside** Discover. |
| Partner | Discover, Mentorship, Introductions, Floor |

| Label | Route |
| --- | --- |
| Discover | `/market/discover` |
| Assistant | `/market/assistant` |
| Requirements | `/market/requirements` |
| Mentorship | `/market/mentorship` |
| Introductions | `/market/introductions` |
| Floor | `/market/floor` |

### 2.4 Public site — `components/site.tsx`

How it works (`/#steps`), Who (`/#who`), Directory (`/directory`), Contact (`/contact`), Sign in (`/signin`). About (`/about`) stays reachable. The business file stays at `/business/[id]`. No new public route is proposed.

### 2.5 Nested tabs inside pages, unchanged

Every nested tab below keeps its label and order. The last column says whether its content needs to be denser.

| Page | Nested tabs (unchanged) | Needs denser content? |
| --- | --- | --- |
| Chamber Hearing | Place · Industry · Market · Sections and review · Beside demand · Briefing | Yes: Place, Industry, Market and Briefing are rebuilt inside (section 4). Sections and review and Beside demand are densified. |
| Member Profile | Identity · Place · Products · Licences · Markets · Investment · Voice | Place is rebuilt inside. Licences, Markets, Investment and Voice are densified. |
| Member Preview | Public · Signed-in buyer · After introduction · Fit check | The buyer and after tabs are rebuilt inside to render real projections. |
| Member Voice | Record · My transcripts · My sections · Briefings | Briefings rebuilt inside; Sections densified |
| Market Discover | Browse · Map · Investment openings (investor only) | All three |
| Market Assistant | Ask · Shortlist · Coverage · Compare | Shortlist densified for scale. Non-buyer state rebuilt. |
| Market business file | Offer · Documents · Place · Fit · Events | Place rebuilt inside; Documents and Events densified |
| Public business file | Offer · Documents · Place · Events | Place rebuilt inside |

### 2.6 Controls this blueprint adds inside pages, which are not tabs

Engineers should build these as filters, selectors or segmented filters. They must not use the `Tabs` component, must not write `?tab=`, and must not appear in any navigation.

| Control | Page | Writes to URL |
| --- | --- | --- |
| Map layer (Risk · Supply · Heard) | Chamber Today, Hearing Place, Reports | `?layer=` |
| Issue filter, Industry filter | Chamber Today, Hearing Place | `?issue=`, `?industry=` |
| Hearing round (All rounds · each round) | Every Hearing tab, Reports | `?round=` |
| County selector | Hearing Place (also set by a map click) | `?county=` |
| Event selector | Chamber Events, Market Floor, Member Events | `?event=` |
| Party-type filter chips (All · Buyers · Investors · Partners) | Chamber Counterparties | `?type=` |
| Queue filter chips (Waiting on the Chamber · Overdue · Held · All) | Chamber Introductions | `?queue=` |
| Directory filters, sort and page | Members, Counterparties, Directory, Discover, Investment openings, Verification queue | `?q=&county=&sector=&stage=&sort=&page=` |

### 2.7 Where the companion brief is older than this one

The companion brief describes an earlier build. This blueprint follows Part B of the new brief wherever they differ:
- **Member navigation order.** The companion brief lists Today, Profile, Preview, Offerings, Demand, Peers, Events, Introductions, Voice, with a mobile strip of Today, Profile, Preview, Offerings. Part B has the order in 2.2 and the strip Today, Introductions, Profile, Voice.
- **Hearing tabs.** The companion brief lists eleven: map, industry, place, market, sections, disagreements, beside demand, relations, movement, review, briefing. Part B has six. The old map is inside Place. Disagreements and volume checks are inside Sections and review. Relations and movement have no tab. Section 4 shows where their jobs now live: linked sections in Place and Review, movement as a round-over-round line in Briefing and Reports.
- **Market navigation.** The companion brief shows every market tab to every role. Part B filters by party type.

---

## 3. Page-by-page consumability plan

### 3.0 Rules every page follows

#### 3.0.1 The whole plan on one table

Verdicts:
- **Keep shell.** The page's frame and job stay as they are.
- **Densify content.** Same layout, with more live structure in it.
- **Rebuild interior.** New layout inside the same route and tab.

Failure codes come from the brief's Part F: **W** words alone, **N** numbers alone, **E** structural emptiness, **B** broken promise, **S** scale denial.

| Route / nested tab | Verdict | Fails today | The fix in one line |
| --- | --- | --- | --- |
| Chamber Today | Densify | N, E, S | Attention strip with context; risk-banded map with legend and filters; demand rows with coverage meters; pipeline with ages; place problems with "closest to the test" |
| Chamber Members | Rebuild interior | S | Summary strip, densified stage × sector matrix, supply map, paginated file list with row mini-profile |
| Chamber member file | Densify | N | Readiness and ready-for-ask rules, expiry strip, hearing mini-profile, introduction timeline |
| Chamber Counterparties | Rebuild interior | S | Type strip, requirement board ranked least-served first, investor and partner views, party drawer |
| Chamber Introductions | Densify | E, S | Funnel with median days and overdue, filtered queue, aging bars, outcomes, door counts when empty |
| Chamber Events | Rebuild interior | N | Event selector, banner, band dot strip coloured by readiness, floor schematic, same-business comparison, floors awaiting counts |
| Hearing · Place | Rebuild interior | N, B | Banded map, county readings, locality matrix, industry mix, not-heard panel (section 4.5) |
| Hearing · Industry | Rebuild interior | B | Industry × issue matrix for every industry, industry test, where-in-Kenya mini map (4.6) |
| Hearing · Market | Rebuild interior | B | Market × issue matrix for every market, callouts on top, demand beside (4.7) |
| Hearing · Sections and review | Densify | — | Queue tiles with ages, correction control, codebook drawer, review progress (4.8) |
| Hearing · Beside demand | Densify | — | Requirement selector, ranked evidence, blocker counts from speech in scope (4.9) |
| Hearing · Briefing | Rebuild interior | W | Assembled from live readings; saved and published briefings listed with what changed since (4.10) |
| Chamber Reports | Keep shell, densify | — | Same atlas, banded; print layout; rounds; industry readings (4.12) |
| Chamber Verification | Densify | N, S | Status strip, sector × document heatmap with asked-but-unheld columns, expiry timeline, paginated queue |
| Chamber Governance | Rebuild interior | N | Who-sees-what rendered from the rules the tests enforce, consent funnel, naming map, audit summary |
| Member Today | Densify | E | Waiting-on-you first, context on every card, top asks with what is missing, latest briefing |
| Member Introductions | Densify | E | Request cards with path and history; empty state shows the path and what raises the file |
| Member Profile · Identity, Products | Keep shell | — | Completeness meter; season strip; one volume definition line |
| Member Profile · Place | Rebuild interior | W | County panel with map, path and peers count |
| Member Profile · Licences, Markets, Investment, Voice | Densify | N | What each certificate unlocks; markets against live asks; thesis-fit counts; own counting trail |
| Member Offerings | Densify | N | Share bars, season against asks, volume against live asks, aggregation line |
| Member Demand | Densify | E | Rank, coverage context, what would change the score; family history when empty |
| Member Preview · Public, Fit check | Densify | W | Real public render; rank strip |
| Member Preview · Signed-in buyer, After introduction | Rebuild interior | W | Render the actual projections with locked and unlocked rows |
| Member Peers | Densify | N | Sector peer map, combine-to-meet-an-ask list |
| Member Events | Densify | N | Your contacts against the band mean and range, member caveat, upcoming booth |
| Member Voice · Record, My transcripts | Keep shell | — | Status line for the last note |
| Member Voice · My sections | Densify | — | Where each section was counted |
| Member Voice · Briefings | Rebuild interior | E | Published briefings for county and industry; note status when none |
| Market Discover · Browse | Rebuild interior | S | Filters, paginated list with fit, sector table that follows the search |
| Market Discover · Map | Rebuild interior | B | Supply choropleth, county list, logistics flags (no speech) |
| Market Discover · Investment openings | Densify | N, S | Ranked by `thesisFit` with rule cards, paginated |
| Market Assistant (buyer) | Keep shell, densify | S | "Also scored" line with gated example, score distribution, coverage if certificates complete |
| Market Assistant (investor, partner by URL) | Rebuild interior | W | Their desk's equivalent with live counts |
| Market Requirements | Densify | E | Status controls, overflow-aware meters, supply map for the ask, paginated ranking |
| Market Mentorship | Densify | E | Expertise-matched seekers, Chamber referrals without speech, hours line |
| Market Introductions | Densify | E | Cards with path, contact after opening, outcome prompt |
| Market Floor | Rebuild interior | N | Floor plan with your matches, stands-to-visit list, band means across floors, no per-stand counts |
| Market business file · Offer, Fit | Keep shell | — | Season strip; reasoned mismatch instead of a dash |
| Market business file · Documents, Events | Densify | N | Issuer, number, expiry, "named in your ask" |
| Market business file · Place | Rebuild interior | W | County panel, no speech |
| Public home | Densify | W | Live floor pulse, sector tiles, county mini-map |
| Public About | Densify | W | County chapters map with live counts |
| Public Directory | Rebuild interior | S | Filters, sort, pagination, list or map, certificate chips |
| Public business file · Place | Rebuild interior | W | County panel and "Ask the Chamber about this business" |
| Public Contact, Sign in | Keep shell | — | Prefill business; named cast only |

#### 3.0.2 Loading, empty, error and scale states

Four components in `components/portal.tsx` carry these states on every desk.

**`DeskSkeleton` (loading).** It renders the page's own grid, not a spinner:
- stat-card frames with "—";
- section heads with their real titles;
- table headers, with eight grey rows under them;
- the map's 47 county outlines, drawn at once from the local `public/data/kenya-counties.geojson`.

The shell's "Opening Soko…" stays only for the time before the session is read.

**`EmptyShell` (empty).** It takes four things:
1. `structure`: the real component, drawn at zero. A funnel with every status at 0, a matrix with its axes and "—" cells, a map in its bands.
2. `next`: one sentence on what will appear here, and who acts next, with a link.
3. `context`: one live number that is not zero, from the same domain. For example "{k} active honey asks on the floor", or "{k} voice asks heard that could become requests".
4. `closest`: optional. The nearest thing to what is missing. For example "No county meets the place test. Closest: {county} · {issue}. Rule still open: {rule}."

A code-review rule: no page ships an empty state that is only a sentence.

**`ErrorState` (error).** "Counts could not be read just now. Showing the counts from {time}." with a Retry button. If nothing is cached, it shows the structure with a "Counts unavailable" chip. It is never blank.

**`ScaleLine` + `Pager` + `FilterBar` (scale).**
- `ScaleLine` reads like "Showing 51–100 of {N} files · {county} · {sector}".
- Page size is 50 on desktop and 25 below 640 px.
- Filter and page state live in the URL, so a presenter can deep-link a filtered list.
- No list puts more than 100 rows in the DOM.
- Sticky table headers.
- Counts use `font-variant-numeric: tabular-nums` and the existing mono for ids.

**Two bans, enforced in review:**
- **Words alone.** Every tab renders at least one live structure fed by records: a table, meter, matrix, map or timeline. Copy explains the structure. It never stands in for it.
- **Numbers alone.** `StatCard` gains a required `context` prop: a comparison, a denominator, an age or a change. "{n}" alone is not allowed. "{n} · oldest {d} days" is.

#### 3.0.3 Privacy and colour rules that bind every page below

These restate the visibility contract your team implemented from the first blueprint. Every new view in this document must pass them. Section 7.7 lists the tests.

**County officer.**
- Speaker names, quotes, spoken facts, asks and per-business speech counts appear only for their own county.
- Other counties appear as counts. A count below `MIN_CELL` (3) shows as "fewer than 3".
- A risk band for another county shows only when that county has at least `MIN_CELL` speakers heard. Otherwise it shows as "Too few heard to show" (section 4.2.6).
- Party names appear only on requests that name an own-county member.

**Voice** never reaches:
- the public directory or public business file;
- the market business file, Discover or Floor;
- Preview's buyer and after renders.

Logistics flags on Discover are county-level place-problem labels, never counts below 3, quotes or names (4.2.7).

**Colour.**
- Gold means attention only: the place-problem band, overdue, expiring, waiting on you, gated.
- Lime means selection: the selected county, cell or row, and the active nav block.
- Forest means structure.
- Charts that do not signal attention, such as placement means and supply, never use gold.

**Words never on a live screen:** "sample", "fictional", "demo", "reset", "for the presentation". The prototype's events screen titled Uhuru Gardens "business engagement (sample)". If that suffix is still in the event name or the page title, remove it. *Verify on the running desk.*

#### 3.0.4 New page-level helpers used below

Each one is a *view over* the existing counting rules. None of them replaces a rule, and none changes a locked test.

```ts
// lib/intro.ts (new)
export const INTRO_TARGET_DAYS = { requested: 2, reviewing: 5, awaiting_member: 7 } as const; // display targets, shown on Governance
export type IntroSource = "assistant" | "investment" | "mentorship" | "voice_ask" | "chamber";
export function introSource(i: IntroRequest): IntroSource;          // reads new optional IntroRequest.source, else infers from purpose + history[0].by
export function pipelineStats(intros: IntroRequest[], today: Date): {
  byStatus: Record<IntroStatus, { count: number; medianDays: number; overdue: number }>;
  outcomes: Record<"deal_started" | "no_fit" | "declined" | "withdrawn" | "closed_by_chamber" | "unknown", number>;
  waitingOn: { chamber: number; members: number; requester: number };   // from waitingOn()
  bySource: Record<IntroSource, number>;
};

// lib/supply.ts (new) — every kilogram goes through monthlyVolume(), every family through familyMatches()
export function supplyByCounty(members: Member[], o?: { family?: string; sector?: string }):
  { county: string; files: number; kg: number; stage: [number, number, number] }[];
export function demandSupply(reqs: Requirement[], members: Member[]):
  { family: string; asks: number; askedKg: number; supplyKg: number;
    strictMet: number; relaxedMet: number; topBlocker?: { certificate: string; verifiedHolders: number } }[]; // calls coverage() per ask

// lib/match.ts (additions; views, not formula changes)
export function scoreIf(m: Member, r: Requirement, change: { type: string; status: DocStatus }): ReturnType<typeof scoreBusiness>;
export function coverageIf(r: Requirement, members: Member[], promote: (d: ChamberDocument) => boolean): ReturnType<typeof coverage>;
// Both run the real function on a projected copy, e.g. "in-progress Organic becomes verified".

// lib/docs.ts (new)
export function docMatrix(members: Member[], o: { by: "sector" | "county" }):
  { rows: string[]; cols: string[]; cell(row: string, col: string): Record<DocStatus | "total", number> };
export function expiringWithin(members: Member[], days: number, today: Date): { memberId: string; type: string; expiry: string }[];
export function askedVerifiedByNone(reqs: Requirement[], members: Member[]):
  { certificate: string; asks: number; submitted: number; inProgress: number }[]; // e.g. Halal in the seed

// lib/placement.ts (additions beside placementMeans)
export function bandSummary(eventId: string, stands: Stand[], members: Member[]):
  { band: "near" | "middle" | "far"; mean: number; sumText: string;
    stands: { memberId: string; contacts?: number; stage: 0 | 1 | 2; sector: string; hall: string; code?: string }[] }[];
export function placementSwitchers(stands: Stand[]):
  { memberId: string; visits: { eventId: string; band: string; contacts?: number }[] }[]; // the same business in different bands

// lib/access.ts (addition)
export const VISIBILITY_RULES: { field: string; seat: Seat; rule: "yes" | "own" | "after" | "counts" | "no" }[];
// The contract as data. The projectState tests assert it; Governance renders it.
```

New optional fields used below. Every one is optional, so the small seed stays valid without edits:
- `IntroRequest.source`, of type `IntroSource`.
- `Recording.round` and `Recording.capturedAt` (section 4.4).
- `Place.lat`, `Place.lon` and `Place.pcode` (section 6).

---

### 3.1 Chamber desk

#### 3.1.1 Today — `/kncci/home` (`app/kncci/home/page.tsx`) — densify content, keep shell

**Decision it supports.** Where the Chamber must act first today:
- which requests wait on it;
- which counties are at risk, and of what;
- which live asks the floor cannot serve;
- what is waiting for review.

**What the person sees, in order.**

1. **Page header.** "National secretariat", or "{County} chapter" for a county officer (`viewerOf`). Subtitle: "As of {time} · {round label} · {speakers} speakers heard · {sections} sections" from `corpusShape`.
2. **Attention strip.** Five `StatCard`s, each with its `context` line:

   | Card | Value | Context line | Tone | Links to |
   | --- | --- | --- | --- | --- |
   | Waiting on the Chamber | intros where `waitingOn(i).owner === "chamber"` | "oldest {d} days · {k} overdue" (`INTRO_TARGET_DAYS`) | gold if > 0 | Introductions `?queue=chamber` |
   | Place problems | counties whose band is `place` | the two strongest, "{county} · {issue}" | gold if > 0 | Hearing Place |
   | Live asks served | active asks with strict coverage ≥ 100% | "{k} of {N} asks · {m} blocked by a certificate verified by none" | forest | Counterparties |
   | To review | low-confidence + open disagreements + volume checks + unreviewed machine cuts | "oldest {d} days" | gold if any is overdue | Hearing `?tab=review` |
   | Expiring within 90 days | `expiringWithin(…, 90)` | "{k} on files that rank for a live ask" | gold if > 0 | Verification |

3. **Risk map row.** Left: `KenyaMap mode="risk"` (V01) with the issue and industry filters and the layer switch Risk · Supply · Heard. Right: `BandLegend` (V07) with a live count per band. Under it, the county ranked list:
   - the top 12 by band, then share;
   - each row: "{county} · {top issue} · `formatShare(n, N)` · {k} industries";
   - a last line: "Not heard yet: {c} counties · {m} published files".

   Clicking a county opens `/kncci/hearing?tab=place&county={id}`, carrying `issue`, `industry` and `round`.
4. **What the floor named.** Issue meters from `issueIndex` (V04). Each bar is the share of speakers heard, with `formatShare` text, plus a right column "raised in {c} counties · place problem in {p}" from `countyRisk`. Clicking a bar opens Hearing Place filtered to that issue. A second link opens Hearing Industry with that issue's column highlighted.

   The three hard-wired fraction links go: Baringo roads, Kisumu refrigeration and national roads. In their place, "Strongest readings" lists the three highest `placeReadings` by band, then n, as `FractionButton`s. On the seed, Baringo roads and Kisumu refrigeration come first because the records put them there.
5. **Supply against live demand.** `demandSupply()` by family (V27).

   | Column | Source |
   | --- | --- |
   | Family | requirement family |
   | Active asks | count |
   | Asked kg/month | sum of asks |
   | Published kg/month | `monthlyVolume` with `familyMatches` |
   | Asks met strictly | meter, "k of N" |
   | Asks met relaxed | meter, "k of N" |
   | Most-blocking certificate | "{cert} · verified on {h} files" |

   Grouping by family keeps organisation names off this block, so it reads the same for national and county viewers. Clicking a family opens Counterparties filtered to it.
6. **Introductions pipeline.** `Funnel` (V10) from `pipelineStats`:
   - one segment per status from Requested to Closed, each with its count, median days and an overdue count in gold;
   - Held as a side bucket;
   - beneath, two splits: waiting on (Chamber, members, requester) and source (assistant, investment openings, mentorship, voice asks).
7. **Place problems.** Compact `RuleCard`s (V06) for the top six `place` readings. Each shows county, issue, `formatShare`, industry chips, and a "briefing published / not published" chip. Under them, **Closest to the test**: the three strongest `elevated` readings, each naming its open rule.

```
┌ National secretariat · as of {time} · {speakers} speakers · {sections} sections ─────────────┐
│ [Waiting on the Chamber {n}] [Place problems {p}] [Live asks served {k}/{N}] [To review {r}]   │
│  oldest {d} days · {o} overdue  {county}·{issue}…   {m} blocked by a cert    oldest {d} days    │
├──────────────────────────────────────────────────────────┬────────────────────────────────────┤
│ Counties   Layer: (Risk) Supply Heard   Issue ▾  Industry ▾│ ■ Place problem      {p} counties │
│                                                           │ ■ Elevated risk      {e}           │
│                (47 county polygons, banded)               │ ■ Mild risk          {m}           │
│                                                           │ ■ Watch · No signal · Not heard …  │
│                                                           │ {county} · roads · {n} of {N} (…%) │
├──────────────────────────────────┬────────────────────────┴────────────────────────────────────┤
│ What the floor named (meters)    │ Supply against live demand (family rows with two meters)    │
├──────────────────────────────────┴──────────────────────────────────────────────────────────────┤
│ Introductions: Requested ▸ Reviewing ▸ With members ▸ Introduced ▸ Continuing ▸ Closed   Held ◦ │
│ Place problems (rule cards) · Closest to the test                                               │
└──────────────────────────────────────────────────────────────────────────────────────────────────┘
```

**Feeds:** `viewerOf`, `waitingOn`, `pipelineStats`, `countyRisk` and `bandFor` (4.2), `issueIndex`, `placeReadings`, `corpusShape`, `demandSupply` → `coverage`, `expiringWithin`. Under the national floor every block reads from pre-aggregated counts (7.5). No list on this page is longer than 12.

**Empty, loading and error.**
- **Zero introductions.** The funnel draws every segment at 0 with its label. The strip card reads "0 waiting · queue clear". Context: "{k} active asks have no request yet".
- **No place problem.** "No county meets the place test", plus the closest elevated reading and its open rule.
- **No hearing at all.** The map opens on the Supply layer, with one line: "Hearing has not started. The map shows published supply."
- **Loading.** County outlines draw at once; stat frames show "—".
- **Error.** Cached aggregates with their time.

**County officer.**
- The title becomes "{County} chapter".
- The strip counts the officer's county, with a muted second line "Kenya: {n}".
- Their own county is pinned first in the ranked list.
- Other counties show bands only where at least 3 speakers were heard (4.2.6).
- Tooltips carry counts, never names.

**Why it stops feeling empty.** Every block is an aggregate that is non-empty as soon as any record exists. Zero states keep their shape and name the closest candidate. The map grades instead of flipping.

#### 3.1.2 Members — `/kncci/members` — rebuild interior, keep shell

**Decision it supports.** Who is on the floor, how ready, where; and which files need the Chamber: a document to verify, nobody heard yet, the mentoring route, a check open.

**What the person sees, in order.**

1. **Summary strip.**

   | Card | Value | Context line |
   | --- | --- | --- |
   | Files | published / unpublished / held, as a split bar | — |
   | Stage 2 | share of published files | "{k} ready for at least one live ask" (`readyForAsk`, counted at aggregation time) |
   | Not heard | published files with no recording | "in {c} counties" |
   | Mentoring route | count | "{k} with a mentor introduction open" |
   | Checks open | disagreements + volume checks | — |

2. **Stage × sector matrix, densified.**
   - Rows: sectors, ordered by published files.
   - Columns: Stage 0, Stage 1, Stage 2, Ready for a live ask, Not heard, kg/month (`monthlyVolume`).
   - Each cell: a count plus a thin share bar.
   - Clicking a cell writes `?sector=&stage=` and filters the list below.
3. **Show: List · Map.** A segmented filter writing `?view=map`; it is not a tab. Map shows `supplyByCounty` for the current filters (V02). Clicking a county adds `?county=`.
4. **File list.** Paginated at 50.

   | Column | Content |
   | --- | --- |
   | Name | link to the file |
   | Place | county · locality |
   | Sector | — |
   | kg/month | `monthlyVolume` |
   | Documents | a lake chip with the verified count, a clay chip with the not-verified count |
   | Stage | chip, plus "mentoring" where flagged |
   | Heard | sections count and top issue chip, own scope only; "—" outside it |
   | Last change | date |

   - Sort by name, kg, stage, documents verified, or recently changed.
   - Filter by county, sector, stage, published, heard, document type and document status.
5. **Row mini-profile.** Opened by the row's chevron.
   - Products with a `SeasonStrip`.
   - Documents with expiry.
   - In own scope only, the hearing mini-profile:
     - sections by type, from `corpusShape` on that speaker;
     - issues raised, each with that county's band for the issue, e.g. "roads · {county}: Mild risk";
     - consent flags;
     - open checks.
   - Introductions by status, and a link "Open the file".

**Feeds:** `repo.members.page(query)` (7.4), aggregates `supply` and `stageBySector` (7.5), `monthlyVolume`, `readinessStage`, `readyForAsk`, `countyRisk`.

**Empty, loading and error.** When nothing matches, the matrix and map stay. The line reads "No file matches {chips}." Under it, suggestions with live counts per dropped filter, for example "Remove *Stage 2* → {k} files". Loading shows the matrix axes and 10 skeleton rows.

**County officer.**
- Published business names appear for every county. They are public on the directory anyway.
- Unpublished files from other counties appear only as counts.
- Speech counts and the hearing mini-profile appear for the officer's county only.

**Why it stops feeling empty.** The registry now browses at national scale, and every row carries the facts that decide the Chamber's next step.

#### 3.1.3 Member file — `/kncci/members/[id]` — densify content

**Decision it supports.** Is this file true and ready, and what is the Chamber's next step for it?

**What the person sees, in order.**
1. **Header chips:** stage, "Mentoring route" (gold), "{k} introductions waiting on this member" (gold), checks open.
2. **Readiness.** A `RuleCard` showing which stage rules are met and which are open. Beside it, **Ready for**: the top three active asks in the file's family, each with `readyForAsk` rules met or open.
3. **Documents.** The table with issuer, number and expiry. Above it, a 12-month expiry strip (V16) with one marker per document. Verify and Return stay Chamber-only actions.
4. **Supply.** Products with a `SeasonStrip`. A `ShareBar` (V20) compares this file's monthly kg with the county median and the national median for its family.
5. **Hearing mini-profile** (own scope).
   - Sections by type.
   - Each issue raised, with that county's band for it.
   - Spoken facts against the file. A volume check opens when they differ.
   - Each ask, and where it went: a linked introduction, or "not yet routed".
   - Consent flags.
   - Quotes.
6. **Demand and introductions.** `MemberEvidence` for the top linked asks, and a history timeline per introduction: status, date, who moved it.

**Empty.** If nobody has heard this business: "Not heard yet. {k} of {N} published files in {county} have been heard."

**County officer, another county's file.**
- Contact is hidden.
- The hearing block is replaced by "Speech for this file is visible to the {county} chapter and the national secretariat."

**Why it stops feeling empty.** The file answers "what next" with rules, dates and links, not a list of fields.

#### 3.1.4 Counterparties — `/kncci/counterparties` — rebuild interior

**Decision it supports.** Which demand is live and servable, and what blocks each ask. Which investors and partners have something to act on.

**What the person sees, in order.**

1. **Type strip.**

   | Card | Value | Context line |
   | --- | --- | --- |
   | Buyers | {n} | cleared %, active asks, introductions in flight |
   | Investors | {n} | theses on file; openings that fit at least one thesis (`thesisFit`) |
   | Partners | {n} | hours offered per month; mentor introductions open |
   | Searches this month | {n} | a sparkline from usage aggregates |

2. **Filter chips:** All · Buyers · Investors · Partners. Then family, market, coverage state (unserved, partly served, served) and region.
3. **Requirement board.** Shown by default for All and Buyers. Active requirements, paginated, ordered least-served first.

   | Column | Content |
   | --- | --- |
   | Party | name for national; `partyLabel` for a county officer unless the request names an own-county member |
   | Family, market | — |
   | kg/month | — |
   | Certificates | chips, each with its count of verified holders |
   | Strict, Relaxed | `CoverageMeter`s (V12) |
   | Blockers | `Blockers` |
   | Best match | score and stage |
   | Requests | introductions on this ask, by status |

4. **Requirement drawer.** Opened by clicking a row.
   - The coverage sentence.
   - The top five with `ScoreParts`.
   - `coverageIf`: "If files with these certificates in progress complete them: strict {x}%".
   - The party's usage funnel: searches → views → shortlist → coverage read → request (V28).
   - Introduction history on this ask.
5. **Investors view** (chip "Investors"). One row per investor: sectors, ticket, instruments, openings that fit (`thesisFit`), best fit, introductions open.
6. **Partners view** (chip "Partners"). One row per partner: expertise, hours per month, mentor introductions open, and seekers matching that expertise. A seeker matches when one of their documents that is not verified falls inside the partner's expertise.
7. **Parties with no requirement.** One grouped line per type instead of hundreds of empty sections: "{k} buyers have no active requirement · last active {date range}". It expands to a paginated list.

**Feeds:** `coverage`, `coverageIf`, `rankFor` (run on the worker, section 7.6), `scoreBusiness().parts`, `thesisFit`, `partyLabel`, `partyNameFor`, usage aggregates.

**Empty.** With no active requirement, the board's column structure stays. The line reads "No active requirement. Buyers state needs in the Assistant." Context: "{k} buyers searched this month".

**Why it stops feeling empty.** A presenter sees demand ranked by how badly it is served, not 7,400 identical panels.

#### 3.1.5 Introductions — `/kncci/introductions` — densify content

**Decision it supports.** Which introductions need the Chamber's step now, which are stuck, and how they end.

**What the person sees, in order.**
1. **Pipeline funnel** (V10) from `pipelineStats`:
   - count per status, median days in status, and an overdue count in gold;
   - a Held bucket;
   - Closed split by outcome: deal started, no fit, declined by the member, withdrawn by the party, closed by the Chamber.
2. **Queue filter chips:** Waiting on the Chamber (the default) · Overdue · Held · With members · With parties · All. Further filters: purpose, source, county.
3. **Queue table.** Paginated.

   | Column | Content |
   | --- | --- |
   | Age | days |
   | Status | chip |
   | Waiting on | `WaitingOn` |
   | Purpose, source | — |
   | Party | masked per viewer |
   | Members | names, with a gate icon and its reason where `canAdvance` fails |
   | Linked ask | kg and coverage |
   | Last note | — |

   - Row actions stay: advance, hold, resume, note, message to member.
   - Expanding a row shows `MemberEvidence` per member and the history timeline.
4. **Aging bars.** For each status, a stacked bar of age buckets: 0–2, 3–7, 8–14 and 15+ days. A bucket beyond the target is gold.
5. **Outcomes by month.** Closed requests per month, stacked by outcome. This uses dates already in `history`.
6. **Enquiries.** Notes from the public contact form (`submitEnquiry`): new or answered, the linked business if any, and age. The action is "Mark answered". The Chamber replies by email, off the platform.

**Empty.** The funnel stays at zero. The line reads "Requests arrive from four doors: the buyer Assistant, investment openings, partner mentorship, and members' voice asks." Each door shows a live count, for example "{k} voice asks heard and not yet routed" (ask sections with no linked introduction).

**County officer.** Requests that name a member in the officer's county appear in full. All others appear as counts by status.

**Why it stops feeling empty.** At thousands of requests the page reads like a control room: what is late, whose move, and how they end. At zero it still shows the four doors.

#### 3.1.6 Events — `/kncci/events` — rebuild interior

**Decision it supports.** Did placement shape outcomes at this event? Which floor plan should the next event use? Which closed floors still need their contact counts?

**What the person sees, in order.**
1. **Event selector.** Events are grouped past, live and upcoming by `eventStatus`. The default is the most recent past event that has counts. A gold chip marks a floor that closed without counts.

   The seed shows why this matters: by today's date (4 December 2026), Mombasa Trade Week (18–20 November) has closed, and its three stands have no counts.
2. **The banner.** For Uhuru Gardens it stays exactly: "Nine stands. Placement, readiness and sector are mixed together here. This does not show that entrance stands are better businesses."

   For other events, the same component renders "{n} stands." followed by the same two sentences, with n taken from the records.
   - If the brief's owner wants the Uhuru wording only on Uhuru, show the generic sentence only for other events. The Uhuru text must stay byte-identical either way.
   - Story guard G2 (7.3) keeps Uhuru at nine stands under the national floor, so the sentence stays true there too.
3. **Band dot strip** (V18) from `bandSummary`.
   - Three rows: near, middle, far.
   - One dot per stand at its three-day contacts, filled by readiness stage in three forest tints.
   - A mean marker labelled with `placementMeans` and the sum "a + b + c ÷ n stands".

   Readiness colouring makes the banner's warning visible. On the seed, the near band is also the band of stage-2 files.
4. **Floor schematic** (`FloorPlan`, V17).
   - The entrance on the left; three zones, near, middle and far.
   - Halls placed in their zone; stands drawn as cells with booth code and contacts.
   - Colour by sector, using muted sector hues that are never gold.
   - Clicking a stand opens a side panel: member, stage, documents, contacts, and a link to the file.
   - Caption: "Schematic: halls placed by distance band, not to scale."
5. **Same business, different place** (`placementSwitchers`). Members who stood in different bands at different events, with contacts at each. This is the only view that separates placement from the business.

   On the seed it fills once Mombasa counts are recorded. Until then it says so, naming the members who stood at both floors from the records.
6. **Band tables.** The existing near, middle and far tables, now linked to member files and showing readiness.
7. **Upcoming events.** The floor plan with booths assigned and unassigned, and the sector spread per hall. This supports "one sector in one cluster".
8. **Floors awaiting counts.** A gold list with a "Record contacts" action (`recordStandContacts`).

**Empty.** An upcoming event with no stands shows the plan skeleton with its halls and "No stand assigned yet."

**Why it stops feeling empty.** Means stop being three bare numbers. The page shows the dots behind each mean, where each band sits on the floor, and the one comparison that could isolate placement.

#### 3.1.7 Hearing — `/kncci/hearing` (six nested tabs)

Every Hearing tab shares one header, specified in 4.4:
- the county-officer scope bar;
- the round filter;
- the corpus strip, from `corpusShape`;
- the band legend.

| Nested tab | Verdict | What changes | Spec |
| --- | --- | --- | --- |
| Place | Rebuild interior | Banded map with filters; county readings as `RuleCard`s; locality × issue matrix from `localityRows`; industry mix inside the county; not-heard panel; complaint list in own scope | 4.5 |
| Industry | Rebuild interior | Industry × issue matrix for every industry (`industryRows`); industry test; where-in-Kenya mini map for the selected industry and issue; markets that industry faces | 4.6 |
| Market | Rebuild interior | Market × issue matrix for every market (`marketRows`); Europe and Gulf narratives as callouts above it; demand by market beside it | 4.7 |
| Sections and review | Densify | Queue tiles with counts and ages; `correctSection` control; codebook drawer; review progress per round | 4.8 |
| Beside demand | Densify | Requirement selector; ranked `MemberEvidence`; what members in scope said about the blocker | 4.9 |
| Briefing | Rebuild interior | `assembleBriefing` from live readings; saved and published briefings with what changed since | 4.10 |

#### 3.1.8 Reports — `/kncci/reports` — keep shell, densify content

Reports stays the full atlas (`AtlasView focus="all"`). It gains four things, all specified in 4.12:
- the banded map at its head;
- band tints on every matrix;
- the industry readings beside the place readings;
- a round filter and a print layout.

It does not lose anything to feed Hearing.

#### 3.1.9 Verification — `/kncci/verification` — densify content

**Decision it supports.** Which documents the Chamber verifies next, where document risk sits, and which checks to resolve.

**What the person sees, in order.**

1. **Status strip.**
   - A stacked bar of every document on published files, by status: verified, submitted, in progress, not started, missing, expired.

   | Card | Value | Context line | Tone |
   | --- | --- | --- | --- |
   | Waiting on the Chamber | submitted documents | "oldest {d} days" | gold |
   | Expiring within 90 days | count | — | gold |
   | Expired | count | — | — |
   | Open checks | count | — | — |

2. **Heatmap** (`docMatrix`, V15).
   - Rows: sectors. Columns: document types.
   - Each cell: verified share among files that carry the type, with "n of N".
   - An extra column: how many live requirements name each type.
   - Types that buyers ask for and nobody holds verified come from `askedVerifiedByNone` and appear as hatched columns. *Seed example:* Halal, asked by `R-YUSUF`.
   - Clicking a cell filters the queue.
3. **Expiry timeline** (V16). The next 12 months as bars of verified documents expiring each month. Bars within 90 days are gold. Clicking a month lists its documents.
4. **Queue.** Paginated; submitted documents first by age, then expiring ones.

   | Column | Content |
   | --- | --- |
   | Business, county | — |
   | Type, status | — |
   | Issuer, number | — |
   | Submitted | date and age |
   | Affects | "ranks for {k} live asks" |

   Actions: Verify and Return, both Chamber-only.
5. **Profile against speech.** Disagreements and volume checks, each resolved by `resolveDisagreement` with verbs that fit its kind:
   - for a sector check: "Use the speech" or "Keep the form";
   - for a volume check: "Use {speech kg}" or "Keep {file kg}".

   Confidence, timestamps and the quote show in own scope. The masked speaker name shows outside it.

**Empty.** "Nothing is waiting for verification." Context: "{k} documents were verified this month". The expiry timeline still renders.

**County officer.** The queue covers the officer's own county. Other counties appear as counts in the strip and heatmap.

#### 3.1.10 Governance — `/kncci/governance` — rebuild interior

**Decision it supports.** Is the hearing lawful and fair right now: consent, naming, who sees what? And can the Chamber show that to its board or to the Data Commissioner?

**What the person sees, in order.**
1. **Who sees what.** A matrix rendered from `VISIBILITY_RULES`, the same data the access tests assert.
   - Rows: fields. Contact, voice quotes, speaker names, party names, hearing counts, consent flags, document files, decline reasons, Chamber notes, usage.
   - Columns: seats. Public; member, own file; member, about others; party before contact opens; party after; secretariat; county officer, own county; county officer, other counties.
   - Cells: chips reading Yes, Own, After introduction, Counts ≥ 3, or No.

   Because the policy on screen is the policy the tests enforce, this is a product surface rather than a spreadsheet.
2. **Consent funnel** (V22). Recordings received → hearing consent → quote-by-name consent → transcribed → reviewed → counted.
   - Bars per county.
   - Consent withdrawals by month.
   - A checked line: "Notes counted without hearing consent: 0". This is `withHeardSections` made visible.
3. **County naming map** (V23).
   - For a county officer: their own county shows named, the others as counts.
   - For the national desk: speakers heard per county, hatched where fewer than 3.
   - One live sentence explains `MIN_CELL` with a real case from the records, for example "{county}: {N} speakers heard; other counties see 'fewer than 3'".
4. **What parties may see from hearing.** The logistics-flag rule that powers Discover (4.2.7): which issues are in the set, and which counties currently show a flag.
5. **Data protection.** Impact-assessment status and date, retention periods for recordings and sections, and cross-border processing for any transcription vendor. These are configured values with their dates.
6. **Audit summary**, national only. Contact reveals, document-file opens and consent changes, counted by week.

**Empty.** With no recordings, the funnel sits at zero. The who-sees-what matrix still renders, because it is policy, not data.

### 3.2 Member desk

The member works from a phone more often than any other role. Each page below puts the member's one action above the fold and stacks tables into rows below 640 px.

#### 3.2.1 Today — `/member/home` — densify content

**Decision.** Is anything waiting on me, and is there demand I can meet?

**In order.**
1. **Waiting on you.** If a request is at `awaiting_member` and this member has not answered, it comes first. The card shows the party label, purpose, kg asked, certificates asked and the Chamber's message, with Accept and Decline. Each answer goes through a `ConfirmSheet`.
2. **Stat cards, each with context.**

   | Card | Context line |
   | --- | --- |
   | Monthly kg | "{x}% of published {family} supply in {county}" |
   | Introductions | "{k} waiting on you · {m} with the Chamber" |
   | Documents | "{v} of {t} verified · {e} expiring within 90 days" |
   | Peers | "{p} in your county · {a} open to aggregate" |

3. **Your file against the sector.** A `ShareBar` comparing you, the county median and the national median, document chips, and a compact readiness `RuleCard`.
4. **Demand you can see.** The top three asks by score, each shown with:
   - the party label;
   - a `ScoreParts` mini bar;
   - kg asked;
   - certificates, with your status on each;
   - what is missing, e.g. "Fairtrade not started";
   - your rank, "{r} of {N} files".
5. **From the Chamber.** Either the latest briefing published for your county or industry (title and two lines), or the status of your own last note: received, cut, counted.
6. **Your next floor.** Your booth and hall, or "No stand booked" with the next Chamber event in your region.

**Empty.**
- **No ask:** "No active ask in {family} today." Below it: "In the last 90 days {k} asks named {family}. The certificate they named most: {cert} ({x} of {k})." This counts every requirement, open or closed. Party identities stay hidden, and the line shows only when k ≥ 3.
- **No request:** "No buyer has asked the Chamber about you yet." Below it: the path Requested → Reviewing → Waiting on you → Introduced, and the readiness rules still open, which are what raises the file.

#### 3.2.2 Introductions — `/member/introductions` — densify content

**Decision.** Accept or decline this request, and know where every request stands.

**In order.**
1. **Strip.** Waiting on you (gold) · With the Chamber · Contact open · Closed.
2. **One card per request.**
   - The path: Requested → Reviewing → Waiting on you → Introduced. Continuing and Closed sit on the last step.
   - The `WaitingOn` chip.
   - Purpose.
   - The party label until contact opens.
   - Structured fields of the ask: kg, months, certificates.
   - `messageToMember`.
   - Accept or Decline through a `ConfirmSheet`. The accept sheet says: "If you accept, {party label} will see your phone and email after the Chamber marks the introduction."
3. **After the introduction.**
   - The party's name, organisation and contact.
   - "Continue directly. The Chamber keeps the status only."
   - At Continuing, an outcome prompt (`reportOutcome`).
4. **History** for each card.

**Empty.** The path stays drawn, with zero counts. The text: "No buyer has asked the Chamber about you yet." Under it, the open readiness rules, such as "Verify HACCP to reach stage 2". If at least 3 searches were logged: "Buyers searched {family} {k} times this month."

#### 3.2.3 Profile — `/member/profile` — keep shell; nested tabs as follows

- **Identity: keep.** Add a completeness meter ("{k} of {n} fields") and say what published or held means for visibility.
- **Place: rebuild the interior** as a `CountyPanel` (shared with the market and public files). It shows:
  - the county outline, highlighted on a small Kenya map;
  - the locality · sub-county · county path;
  - the member's own locality point, when the gazetteer has coordinates (section 6). Only the member sees it; public pages stay at county level.
  - two short lines, "What buyers see: county and locality" and "What the Chamber sees: your full place";
  - peers in the county, as a count;
  - the county chapter name.

  No hearing figures appear here, apart from a link to published briefings in Voice.
- **Products: keep.** It is editable already. Add a `SeasonStrip` per product and one definition line: "Monthly kg counts every product in kg. A buyer's ask counts the products in its family."
- **Licences: densify.** One card per document: status, issuer, number, and an expiry countdown that turns gold within 90 days. Add **What this unlocks**: "Verifying {type} would add up to {p} points on {k} live asks." The figure comes from `scoreIf` over the asks in this family that name the type. It is the real score function, run on a projected copy.
- **Markets: densify.**
  - The member's target markets set beside live asks per market, as counts.
  - Chamber market notes for this family and market, from the first blueprint's `MarketNote`, with their "checked on" dates.
- **Investment: densify.** The member's own terms, which they can edit. Add "Investors whose thesis fits your raise: {k}". It is a count from `thesisFit`, shown only at 3 or more, and never with a name.
- **Voice: densify.**
  - Own sections by type.
  - Consent, which the member can edit.
  - For each of the member's complaints, "Counted under {issue} in {county}". The member sees only their own trail.

#### 3.2.4 Offerings — `/member/offerings` — densify content

**Decision.** Is my volume enough for the asks in my family, and in which months am I short?

**In order.**
1. **Strip.** Your monthly kg · your share of county supply in your family · your share of national supply · how many live asks your volume fills alone.
2. **`ShareBar` per family.** Your kg against the county and national medians.
3. **Product table.** It stays editable. Each row gets a `SeasonStrip`. The months that live asks in the family need are overlaid, and missing months show gold.
4. **Volume against live asks.** Each anonymised ask: its kg, your kg, and % filled. Then "With {k} peers open to aggregate: {combined} kg", linking to Peers.

**Empty.** With no products, the structure stays, with the existing Add action and live family supply as context.

#### 3.2.5 Demand — `/member/demand` — densify content

**In order.**
1. **Strip.** Asks visible · best score · your rank on the best ask · how many are closed to you while you are gated.
2. **One card per ask.**
   - The party label.
   - kg asked and the months it needs.
   - Certificates, with your status on each.
   - `ScoreParts`.
   - Your rank: "{r} of {N} files".
   - Coverage context: "{x}% of this ask is already covered by files holding every certificate". Strict coverage, with no names.
   - What is missing (`Blockers`).
   - **What would change your score**: the top two `scoreIf` changes.
3. The reason table stays.

**Empty.**
- The family history line from Today.
- A second line: "Your products would also match asks in {family}". This comes from `familyMatches` on product names.

#### 3.2.6 Preview — `/member/preview` — rebuild the buyer and after tabs; densify the other two

Each tab renders what the other side actually sees. None of them describes it in prose.

- **Public.**
  - `<BusinessFilePreview viewer={{ kind: "public" }} />`: the real public file, its four tabs laid out as one page, in a frame titled "What anyone sees".
  - A strip beneath: "Hidden from the public: contact · voice · score · buyer names".
- **Signed-in buyer.**
  - `<BusinessFilePreview viewer={previewParty} requirement={topAsk} />`. This is the market business file (Offer, Documents, Place, Fit) exactly as `projectState` returns it to a buyer whose active ask matches. The fit block uses that ask's party label.
  - Locked rows, with a lock glyph:
    - "Phone and email: opens after the Chamber introduces you";
    - "Voice: never shown to buyers".
  - With no matching ask, the render still shows. The Fit block is replaced by "No live ask in your family. This is what a buyer sees without a requirement."
- **After introduction.**
  - The same render with contact unlocked. Newly visible fields carry a lime-soft highlight.
  - A list, "What stays private": voice, consent, your other introductions.
  - The status path.
- **Fit check.** Keep it. Add:
  - `ScoreParts` for you against the top-ranked file, shown unnamed;
  - a rank strip: every ranked file as a dot, yours in lime.

`BusinessFilePreview` is built once and reused here, on the market file and on the public file. That is why the three views can never drift apart.

#### 3.2.7 Peers — `/member/peers` — densify content

**Decision.** Who could I aggregate with, and who is near me?

**In order.**
1. **Strip.** Same sector · same county · both · open to aggregate.
2. **Map.** Published supply in your family by county (V02), with your county outlined. This is public data.
3. **Combine to meet an ask.** Peers open to aggregate, sorted by the combined kg they would reach with you against the top live ask in your family. The ask stays anonymised; peers are named, because published names are public.

   *Seed example:* the collaboration ask in A5 names Kitui. Its routing status shows here: proposed by the Chamber, accepted, or not yet routed. This is `proposeConnection` in the first blueprint.
4. **Peer table.** The existing table, paginated.

**Empty.** "No published peer in {sector} or {county} yet." With national supply in the family as context.

#### 3.2.8 Events — `/member/events` — densify content

**In order.**
1. **Each of your stands**, as a horizontal bar:
   - your three-day contacts;
   - the band mean, from `placementMeans`;
   - the band's range (minimum to maximum), shown only when the band has at least 3 stands.

   Other members' individual counts are never drawn.
2. **The member version of the caveat.** "Stands near the entrance usually get more contacts. That says where you stood, not how good your business is."
3. **Upcoming booths.** A small `FloorPlan` snippet with your booth highlighted.
4. **Report leads** (`reportStandLeads`), offered after a floor closes.

**Empty.** Upcoming Chamber events in your region, plus "Ask the Chamber about a stand". The link opens Contact with your business prefilled.

#### 3.2.9 Voice — `/member/voice` — nested tabs as follows

- **Record: keep.** Consent persists, as already built. Add one status line for the last note: received → transcribed → cut → reviewed → counted.
- **My transcripts: keep.**
- **My sections: densify.**
  - Group sections by type.
  - Each complaint reads "Counted under {issue} in {county}", plus whether a briefing for that county or industry has been published.
  - The disagreement box stays.
- **Briefings: rebuild the interior.**
  - List the published briefings (`publishBriefing`) whose scope is this member's county or industry.
  - Each briefing shows its date, a scope chip and its lines as published, with fractions. Lines below 3 never publish.
  - A small marker on lines the member's own note contributed to. Only the member sees it.
  - **Empty state:** "No briefing has been published for {county} or {industry} yet." Then the member's own note timeline (consent → received → cut → reviewed → counted), and the sentence "When the Chamber publishes one, it appears here without anyone's name."

### 3.3 Market desk

#### 3.3.1 Discover — `/market/discover`

**Browse: rebuild the interior.**

*Decision:* which published businesses can meet my need, and where are they?

1. **Strip.** Published files · counties covered · files in your ask's family · files ready for your ask (`readyForAsk`).
2. **`FilterBar`.** Search over name, sector and place. Filters: sector, county, verified certificate, volume band, "matches my ask". Sort: relevance, kg, certificates verified, name.
3. **Sector volume table.** It now follows the search and filters. Today it ignores them.
4. **Paginated list.**
   - Name, sector, place.
   - kg per month (`monthlyVolume`).
   - Verified certificate chips.
   - Fit against the party's first active ask: a `ScoreParts` mini bar, or the sentence "Different product family". A bare dash is not used.
5. **Empty.** "No published business matches {chips}." Under it, a relaxation suggestion with live counts for each filter dropped.

**Map: rebuild the interior.**
- **Layer:** files, or kg in your family.
- **Map:** `KenyaMap mode="supply"` (V02) with its legend and a county list. A county click filters Browse.
- **Logistics flags** (4.2.7).
  - Shown on counties where a place problem stands on a logistics issue: roads, refrigeration, power, storage or water.
  - The marker carries only the issue name, e.g. "Chamber note: cold chain".
  - No counts, no quotes, no names.
  - Governance shows the rule.
- Counties without files read "No published business yet". Investors and partners see the same map.

**Investment openings (investor): densify.**
1. **Strip.** Openings · fitting your thesis · by instrument.
2. **List**, ranked by `thesisFit` and paginated. Each row: business, sector, instrument, band, stage, use of funds.
3. **A thesis-fit `RuleCard` per row.** Rules: sector, ticket, instrument, stage.
4. **"Request an introduction"** with purpose `invest`, through a `ConfirmSheet`.
5. **Map** of openings by county.
6. **Empty.** "No opening fits your thesis today." Below it, the nearest misses, each with its open rule, such as "ticket outside your band".

#### 3.3.2 Assistant — `/market/assistant`

**Buyer: keep the shell; densify.**
- **Ask.** Keep. The requirement picker and `saveRequirement` are already built.
- **Shortlist.** The top three stay. Add the line "Also scored: {N} files in {family}. {g} are on the Chamber's mentoring route and closed to export introductions, for example {first gated name}."
  - At seed scale that example is Isiolo Drylands.
  - At national scale Isiolo may fall below the top three. This line keeps the gate visible anyway.
  - Add a small score histogram (0–100 in bins) with the shortlist marked.
- **Coverage.**
  - Strict and relaxed meters, with an overflow marker above 100%.
  - The `coverageIf` line.
  - A supply map for this ask.
- **Compare.** Keep.

**Investor or partner reaching this URL: rebuild the interior.** A structured panel instead of a redirect sentence:
- "The assistant reads buying requirements. Your desk works from:"
- For an investor, a button: "Investment openings: {k} fit your thesis".
- For a partner, a button: "Mentorship: {k} businesses asked for a mentor, {m} match your expertise".

#### 3.3.3 Requirements — `/market/requirements` — densify content

For each requirement:
- **Status controls.** Pause, close and reactivate, through `setRequirementStatus`.
- **Strict and relaxed `CoverageMeter`s.** A marker shows where coverage passes 100%, so 130% is never drawn as a full bar with nothing to say.
- **The `coverageIf` line.**
- **A supply map for this ask.** Matching kg by county among ranked files that are not gated. A click filters the ranking.
- **The ranking**, paginated, with `ScoreParts`, stage, gate and blockers. Where this party has already made a request, a request-status chip.
- **Blockers.** Certificates verified by no one; cold chain where the ask needs it.

**Empty.** "No requirement yet." Then three families with their live supply counts, and a link to the Assistant.

#### 3.3.4 Mentorship — `/market/mentorship` (partner) — densify content

**Decision.** Where do my hours help most?

**In order.**
1. **Strip.** Asked for a mentor · match your expertise · referred by the Chamber · hours offered per month, beside mentor introductions open.
2. **Seekers**, ranked by expertise match: documents not yet verified that fall inside the partner's expertise, then stage.
   - A seeker from a voice ask carries a "Referred by the Chamber" tag and the structured need, such as "export documents".
   - The quote is never shown. Partners are parties, and parties never see voice.
3. **The offer action.** Purpose `mentor`, through a `ConfirmSheet`.

**Empty.** "No business has asked for a mentor." Then a count line: "{k} published files have documents not yet verified in your areas ({areas}). The Chamber can refer them." Only counts and document types are shown. Both are public facts.

#### 3.3.5 Introductions — `/market/introductions` — densify content

- **Strip.** In flight · waiting on you (gold, e.g. an outcome to report) · contact open · closed.
- **One card per request.**
  - The path.
  - The `WaitingOn` chip.
  - Members: labels until contact opens, then names and contacts.
  - The outcome prompt.
  - History.

**Empty.** The path, plus where requests start for this role (Assistant, Investment openings or Mentorship), with a live count.

#### 3.3.6 Floor — `/market/floor` — rebuild interior

**Decision.** Which stands should I visit at the next floor, and what did past floors show?

**In order.**
1. **Event selector.**
2. **Upcoming or live event.**
   - The `FloorPlan` with booths.
   - The party's matches highlighted. For a buyer, a fit above 0 on an active ask. For an investor, thesis fit. For a partner, a mentorship seeker.
   - **Your stands to visit**: a printable list grouped by hall. It is not a cart.
3. **Past event.**
   - The exhibitors' names only, per the contract.
   - Band means across past Chamber floors, with a buyer-facing line: "Stands far from the entrance received about {ratio} of the contacts near it. The businesses there are not weaker. Walk the back halls." The ratio comes from `placementMeans` and is never typed.
   - Counts for individual stands are not shown to parties.

This turns the original Uhuru problem, the stand that felt invisible, into a nudge for buyers. Without it the Floor page ranks members by a number that mostly measures where they stood.

**Empty.** "No Chamber floor is scheduled yet." With a summary of past floors.

#### 3.3.7 Business file — `/market/business/[id]` — nested tabs as follows

- **Offer: keep.** Add a `SeasonStrip`.
- **Documents: densify.** Issuer, number, expiry, status. Highlight "Named in your ask". Add the registry link-out from the first blueprint.
- **Place: rebuild the interior** as a `CountyPanel`:
  - the county highlighted;
  - published files in the county by sector;
  - the logistics flag, where the rule allows it;
  - the locality as text.

  No voice.
- **Fit: keep** (`ScoreParts`). For a different family, show "Different product family" and the families this file would match. Not a dash.
- **Events: densify.** Upcoming booths. Past events by name only.

### 3.4 Public site

Public pages show live counts and published facts only. No hearing figure, quote, score, readiness label or contact reaches them.

- **Home `/`: densify.** Under the hero, add a live floor pulse:
  - published businesses;
  - counties with a published file;
  - sectors;
  - introductions made this year (introduced or later);
  - the next Chamber floor.

  Then sector tiles with counts that link to `/directory?sector=`, and a small county map of published supply. The hero stays exactly as specified.
- **About `/about`: densify.** A county chapters map with published-file counts per county, beside the existing institution copy. Keep the public line about county naming.
- **Directory `/directory`: rebuild the interior.**
  - Filters: sector, county, verified certificate, volume band.
  - Sort and pagination.
  - A list or map switch (`?view=map`).
  - Each row shows verified certificate chips and total monthly kg (`monthlyVolume`). This replaces "first product with volume".
  - The readiness label stays off the public page, as the first blueprint's contract says. Certificate chips carry the same facts without the Chamber's judgement.
  - Empty: "No published business matches that search." with relaxation counts.
- **Business file `/business/[id]`: Place rebuilt; the other tabs kept.** Place becomes the `CountyPanel`:
  - the county highlighted;
  - the locality as text;
  - published businesses in the county by sector;
  - upcoming floors where this business has a booth;
  - a button, "Ask the Chamber about this business", which opens `/contact?business={id}` and becomes an enquiry.

  Documents keep status, expiry, issuer and number.
- **Contact `/contact`: keep.** Prefill the business when arriving from a file.
- **Sign in `/signin`: keep.** Only the named cast. With the national floor loaded, the chooser still lists the cast and never a generated person. Nothing on it says demo.

---

## 4. Hearing and risk map depth

### 4.1 What Today, Hearing and Reports each answer

The three surfaces stop feeling redundant once each one owns a different question.

| Surface | The question it owns | Grain | Controls | Names and quotes | What it never does |
| --- | --- | --- | --- | --- | --- |
| Chamber **Today** | What needs attention now, and where? | Aggregates; no list longer than 12 | Layer, issue and industry on the map only | Never. Counts and bands only. | Hold a working queue or a quote |
| **Hearing** | What did members say, what kind of problem is it, what must be reviewed, and what should be published? | Slices by county, industry, market and round, down to the section | Round, county, issue, industry and market filters; review actions; briefing compose and publish | Own scope only (the national desk sees everything) | Print as the record of a date |
| **Reports** | What is the full record as of a date, for a board pack or an archive? | Every matrix and reading at once, in a fixed order | Round filter and print only | Drawers with masked names, as today | Take an action |

These rules hold the split:
- Today links into Hearing and Introductions and never duplicates them.
- Hearing's matrices are the same `Matrix` component Reports uses, so Hearing can never look weaker.
- Reports gains bands and industry readings, and keeps everything it has.

### 4.2 Risk bands

#### 4.2.1 The rule

`placeTest` stays exactly as it is. The bands sit beside it and reuse its three thresholds. Export them from `lib/hearing.ts` if they are not exported yet. `placeTest`'s body does not change, and neither do the acceptance tests.

```ts
// lib/risk.ts — new, beside lib/atlas.ts. A view over the place test; no new counting.
import { PLACE_MIN_SPEAKERS, PLACE_MIN_INDUSTRIES, PLACE_MIN_SHARE } from "./hearing"; // 3, 2, 0.5 — the constants placeTest already uses

export type RiskBand = "unheard" | "none" | "watch" | "mild" | "elevated" | "place";
export const RISK_ORDER: RiskBand[] = ["unheard", "none", "watch", "mild", "elevated", "place"];

// The only two new constants.
export const MIN_VOICES = 2;    // no band above Watch rests on a single voice
export const MILD_SHARE = 0.25; // half of the place test's share rule

export interface Reading {
  n: number;      // speakers naming the issue in the slice, once per speaker (as countyRows counts)
  N: number;      // speakers heard in the slice
  spread: number; // distinct industries among the n speakers (place); distinct counties (industry test, 4.3)
}
export interface RuleState { id: "voices" | "spread" | "share"; met: boolean; detail: string }

export function rulesFor(r: Reading, kind: "place" | "industry" = "place"): RuleState[] {
  return [
    { id: "voices", met: r.n >= PLACE_MIN_SPEAKERS, detail: `${r.n} speakers; ${PLACE_MIN_SPEAKERS} needed` },
    { id: "spread", met: r.spread >= PLACE_MIN_INDUSTRIES, detail: `${r.spread} ${kind === "place" ? "industries" : "counties"}; ${PLACE_MIN_INDUSTRIES} needed` },
    { id: "share",  met: r.N > 0 && r.n / r.N >= PLACE_MIN_SHARE, detail: `${r.n} of ${r.N} heard; half needed` },
  ];
}

export function bandFor(r: Reading, kind: "place" | "industry" = "place") {
  if (r.N === 0) return { band: "unheard" as const, rules: [] as RuleState[], met: 0 };
  const rules = rulesFor(r, kind);
  const met = rules.filter((x) => x.met).length;
  if (r.n === 0) return { band: "none" as const, rules, met };
  if (met === 3) return { band: "place" as const, rules, met };    // identical to placeTest by construction (tested)
  if (met === 2) return { band: "elevated" as const, rules, met }; // two rules met always implies n >= 2
  if (r.n >= MIN_VOICES && (met === 1 || r.n / r.N >= MILD_SHARE)) return { band: "mild" as const, rules, met };
  return { band: "watch" as const, rules, met };
}
```

**Where the readings come from.** `countyRisk(input, opts)` builds a `Reading` for every county × issue cell. It takes:
- n and N from `countyRows`, which already counts once per speaker;
- `spread` from the distinct industries among the n speakers.

If `countyRows` does not return those industries, add them to its cell output. That is an additive change. `placeReadings` already lists industries for the readings it prints, so the sets exist. Then `countyRisk` calls `bandFor` and rolls up per county (4.2.4).

It also returns, per county, published files, speakers heard and files not yet heard. Those three numbers feed the *Not heard yet* state and the Heard layer.

#### 4.2.2 Why these thresholds

- **Place problem is the place test itself.** No new judgement sits at the top of the scale. A gold county on any map is exactly a county where `placeTest` holds.
- **Elevated means two of the three tests.** The shapes it catches are all worth a board's attention:
  - many voices across industries at a low share (widespread but diluted);
  - many voices at a high share in one industry (an industry problem that happens to sit in one county);
  - two industries at a high share in a small county (one more voice would complete the test).
- **Mild needs at least two voices.** One complaint, however large a share of a tiny county, stays at Watch. A single person never colours a county.
- **`MILD_SHARE` is 25%, half of the test's own 50% share rule.** It lets a quarter of a county naming something read as more than background without inventing a statistical claim. Change it in one place if the Chamber prefers another line. The tests in 4.2.9 pin it.

#### 4.2.3 The seed, banded

This table is a check that the rule behaves. The fractions are *seed examples*. The UI computes them.

| County · issue | n of N | Industries | Rules met | Band |
| --- | --- | --- | --- | --- |
| Baringo · roads | 4 of 5 | honey, dairy, horticulture, cereals | 3 | **Place problem** |
| Kisumu · refrigeration | 4 of 5 | fisheries, dairy, horticulture | 3 | **Place problem** |
| Machakos · roads | 2 of 2 | honey | share only | **Mild risk** |
| Machakos · certification | 1 of 2 | honey | share only | Watch (one voice) |
| Kitui · visibility | 1 of 1 | honey | share only | Watch (one voice) |
| Isiolo · export documents | 1 of 1 | honey | share only | Watch (one voice) |
| Baringo · finance | 1 of 5 | textiles | none | Watch |
| Bungoma, Nakuru, Mombasa, Kiambu, Nyeri | — | — | — | **Not heard yet** (published files, no speaker) |
| Nairobi and the other 36 counties | — | — | — | No members on the floor |

**County roll-up.** Baringo and Kisumu read *Place problem*. Machakos reads *Mild risk* (roads), which matches the story: it is not a place problem, because it does not cross industries. Kitui and Isiolo read *Watch*.

**Linked sections.** Kabarnet Milk's spoilage section is linked to its road section through `linkedSectionId`. It is drawn as a hatched consequence of roads ("↳ roads") and never adds a second issue vote (4.4.4).

#### 4.2.4 Rolling a county up, and what the filters do

- **All issues (the default).** A county takes its highest band across issues in `RISK_ORDER`. Ties go to the higher share, then the higher n, then the issue code alphabetically, so the result is stable. The label names the issue: "Baringo · Place problem · roads".
- **Issue filter.** The county takes its band for that issue only.
- **Industry filter** (the commodity view).
  - n and N are restricted to speakers of that industry, so spread is always 1.
  - The *Place problem* band cannot be reached inside one industry, so the legend reads "Within {industry}: Place problem needs two or more industries."
  - Counties that hold a place problem on the same issue overall keep a gold outline. The officer sees both facts at once.
- **Round filter.** Every count is restricted to recordings in that round (4.4.2).

#### 4.2.5 Legend, colours and drawing

| Band | Legend label | One line under it (legend and tooltip) | Fill | Text on fill |
| --- | --- | --- | --- | --- |
| `place` | **Place problem** | Three or more speakers, from two or more industries, and at least half of everyone heard in the county named it. | gold `#F0C419`, with a 2 px forest outline | forest, 10.3 : 1 |
| `elevated` | **Elevated risk** | Two of those three tests are met. | `#3F6F55` | white, 5.8 : 1 |
| `mild` | **Mild risk** | Two or more speakers named it, and one test is met or a quarter of the county named it. | `#8DB39A` | forest, 7.4 : 1 |
| `watch` | **Watch** | One speaker, or a small share of the county. | `#C5D9CB` | forest, 11.5 : 1 |
| `none` | **No signal** | Speakers were heard here; nobody named this. | `#E3ECE5` | forest |
| `unheard` | **Not heard yet** | Published businesses here; nobody heard yet. | `#EEF2EE` with a diagonal hatch | forest |
| (coverage state) | **No members on the floor** | No published business in this county. | `#F7F8F6` with a dashed outline | forest |

Contrast ratios are computed from the hex values with the WCAG formula.

**The three pale states are nearly identical in fill**, at 1.06–1.07 : 1 between neighbours. That is deliberate: they mean "nothing to see". They are told apart by pattern, not colour:
- a hatch for *Not heard yet*;
- a dashed outline for *No members on the floor*.

The hatch is an SVG `<pattern>` added to the map's overlay SVG in `KenyaMapCanvas`.

**Gold appears only on *Place problem*,** which keeps it rare and meaningful. Elevated, Mild and Watch run as a forest ramp from dark to light. Darker means stronger.

**Selection.**
- The selected county is drawn twice: a 5 px forest stroke under a 3 px lime stroke.
- Lime alone would vanish on gold, where the contrast is only 1.33 : 1.
- The county's row in the list takes the lime selection block.

**Labels on the map.**
- `place` and `elevated` counties carry a small label at their centroid: "{issue} · {n}/{N}".
- Tooltips use full sentences. *Seed examples:*
  - "Baringo — Place problem: roads. 4 of 5 speakers heard, across 4 industries."
  - "Machakos — Mild risk: roads. 2 of 2 speakers, all honey. Still open: three speakers; two industries."
  - "Bungoma — Not heard yet. 1 published business."

**Keyboard access.** The legend rows and the county list are buttons. Clicking a legend row filters the county list to that band. *Verify on the running desk* that the dashed outline and the hatch read at the map's 32 rem height.

#### 4.2.6 County officer

- The officer's own county shows its true band and full detail.
- Another county shows its band only when at least `MIN_CELL` speakers were heard there. Otherwise it shows a neutral hatch labelled "Too few heard to show".
- Tooltips for other counties carry counts. Below 3, a count shows as "fewer than 3". Names never appear.
- A county click on another county opens Hearing Place in counts-only mode (4.5).

#### 4.2.7 Parties and the public

- The public sees no band, ever.
- Buyers, investors and partners see one thing: a county **logistics flag**.

```ts
// lib/risk.ts
export const LOGISTICS_ISSUES = ["roads", "refrigeration", "power", "storage", "water"] as const;
export function logisticsFlags(risk: CountyRisk[]): { county: string; issues: string[] }[];
// band === "place" on an issue in LOGISTICS_ISSUES only
```

**Why only these issues, and only place problems.**
- A place problem already needs three speakers across two industries, so the flag can never point at one business.
- Logistics issues describe the county's infrastructure, not a member's quality.
- Certification, finance, prices and the rest describe businesses, so they never leave the Chamber.

**How the flag reads.** On Discover and on the market Place tab it is "Chamber note: cold chain". It never carries a count, a quote or a name. Governance shows the rule and a configuration switch, `shareLogisticsFlags`, on by default. When the Chamber turns it off, the flags disappear.

*Seed example:* Kisumu's refrigeration place problem sits beside `R-YUSUF`'s `needsColdChain`, so Yusuf's map shows the flag where his fish is.

#### 4.2.8 How percentages appear

```ts
// lib/risk.ts
export function formatShare(n: number, N: number) {
  const smallBase = N < 5;
  const pct = N > 0 ? Math.round((100 * n) / N) : null;
  return { text: smallBase ? `${n} of ${N}` : `${n} of ${N} (${pct}%)`, pct: smallBase ? null : pct, smallBase };
}
```

- Every share shows its denominator. The house rule, "every number shows its denominator", becomes code.
- Below 5 heard, the percent is hidden and a "small base" chip appears. "2 of 2" never becomes "100%".
- Matrix cells show `n/N` in mono, with the percent small beneath it when the base allows.

#### 4.2.9 Tests — `lib/__tests__/risk.test.ts`

1. **Parity.** For every county × issue cell in the seed, `bandFor(reading).band === "place"` exactly when `placeTest` holds.
2. **Seed table.** The bands in 4.2.3, asserted by county and issue.
3. **Monotone in n.** With N and spread fixed, raising n never lowers the band.
4. **Single voice.** No reading with n = 1 rises above Watch.
5. **Masking.** For a `kncci_county` viewer, other counties with N < 3 return "Too few heard to show", and no name appears in any tooltip payload.
6. **Logistics flags.** Only `place` bands on `LOGISTICS_ISSUES` produce flags. A Governance switch set to off produces none.

The acceptance tests do not change.

### 4.3 Place problem or industry problem: the mirrored test

**The decision.** The first decision in the brief's D1 is whether a problem belongs to a place or to an industry. The place test answers half of it: many industries, one county. The mirror answers the other half: one industry, many counties.

> **Industry test (proposed).** An issue is an industry problem for industry I when at least 3 speakers in I name it, those speakers sit in at least 2 counties, and they are at least half of everyone heard in I.

It reuses the same three constants through `bandFor(reading, "industry")`, with `spread` counting counties instead of industries.

```ts
// lib/risk.ts
export function industryReadings(sections: Section[], o?: { round?: string }):
  { industry: string; issue: string; reading: Reading; band: RiskBand; rules: RuleState[];
    overlap: { county: string; speakers: number }[] }[];
// overlap: speakers in this cell who sit in a county where the same issue is a place problem
```

For `kind: "industry"`, the top band is labelled **Industry problem** rather than *Place problem*. `RISK_LABELS` holds both label sets, and the gold fill still marks the top band.

**Seed check.** Honey · roads is 3 of 5 honey speakers, in Machakos and Baringo: an **industry problem**. One of the three, Tugen Gold, sits in Baringo, where roads is already a place problem.

The industry tab therefore shows the reading and its overlap together: "1 of these 3 speakers is in Baringo, where roads is a place problem." It does not net the overlap out, because netting would change counts the officer can verify by hand.

Honey · certification and honey · export documents are 1 of 5 each, so each reads *Watch*. Their union is the `hearingReport` fraction for certificate-or-export, 2 of 5. It stays a story fraction in the tests, and in the UI it is the two cells side by side.

**Adoption.** This is a new rule, so it needs the Chamber's sign-off and its own tests in `risk.test.ts`. If the Chamber does not adopt it, the Industry tab still works: its cells use the same bands with `spread` ignored, capped at Elevated.

### 4.4 The shared Hearing header

Every one of the six tabs opens under the same header, inside the compact portal shell. The old display styles (`kicker`, `figure`, oversized matrices) retire, as the first blueprint proposed.

#### 4.4.1 Scope bar

County officers only: "Machakos · names and quotes" | "Rest of Kenya · counts".

#### 4.4.2 Round filter

**The data.** A new object, `HearingRound { id, name, startedAt, endedAt?, counties: string[], eventId? }`. Recordings gain two optional fields, `round` and `capturedAt`.
- The small seed has no rounds, so the filter is hidden there and nothing changes.
- The national floor (section 7) gives every recording a round. The seed's 14 recordings sit together in the first round.

**What it gives.**
- **Time.** Rounds are the "time is missing" gap from the companion brief.
- **Movement.** Movement becomes a line per issue across rounds, in Briefing (4.10) and Reports (4.12).
- **Exact story fractions.** Selecting the first round on the national floor reproduces the seed's numbers exactly: 4 of 5, 2 of 2 and the rest. A presenter can therefore show the walkthrough's fractions and the national scale from the same desk, without a switch anyone can see.

#### 4.4.3 Corpus strip

From `corpusShape` on the current filter. "{speakers} speakers heard · {sections} sections: identity {a} · fact {b} · complaint {c} · ask {d} · a complaint counts once per speaker".

#### 4.4.4 Legend and linked consequences

The `BandLegend` from 4.2.5 sits in the header. One rule applies wherever a section carries a `linkedSectionId`: it is drawn as a hatched cell marked "↳ {cause issue}" under its cause and never adds a vote. That is the old Relations tab's job, now visible everywhere instead of in one sentence.

### 4.5 Place

**Decision.** Where is the problem, is it the place or one trade, and who here has not been heard?

```
┌ Hearing · Place ─ scope bar · round ▾ · corpus strip · legend ──────────────────────────────────┐
│ Map (Risk layer) [Issue ▾] [Industry ▾]              │ Counties by band (ranked; own county first) │
├──────────────────────────────────────────────────────┴──────────────────────────────────────────┤
│ {County} · {N} speakers heard of {P} published files · round {r}                                │
│ ┌ Readings (RuleCards, strongest first) ┐ ┌ Inside {County}: locality × issue (localityRows) ┐  │
│ │ roads   ■ Place problem  4/5 · 4 ind.  │ │            roads  refrig  finance  …            │  │
│ │ finance ■ Watch          1/5           │ │ Kabarnet    3/4     —      1/4                   │  │
│ └────────────────────────────────────────┘ │ Marigat     1/1     —       —                    │  │
│ ┌ Industry mix in {County} (industry × issue) ┐ ┌ Not heard yet: {k} of {P} published files ┐  │
│ └─────────────────────────────────────────────┘ └──────────────────────────────────────────────┘  │
│ Complaint sections in {County} (own scope) · span player                                         │
└──────────────────────────────────────────────────────────────────────────────────────────────────┘
```

**In order.**

1. **Map and county list.** The map (V01) uses the issue and industry filters from 4.2.4. A click sets `?county=`.

2. **The selected county's readings.**
   - One `RuleCard` per spoken issue, strongest band first.
   - Each card shows `formatShare`, industry chips, and each rule as Met or Open with its detail.
   - When every speaker on a reading shares one industry, a callout reads "One industry: this reads as a {industry} problem in {county}, not a place problem", with a link to Industry for that industry and issue.

3. **Inside {county}.**
   - A locality × issue matrix (`localityRows`). Cells are tinted by bands computed on locality denominators.
   - One general hotspot line: localities where n ≥ 2 and the locality share is at least the county share, written "Within {county}, {locality} carries {n} of {N}".
   - *Seed example:* Kabarnet roads, 3 of 4. This is `kabarnetRoads` reached through the general function, with no special case.
   - Where sub-county polygons exist (section 6), a small sub-county map sits beside the matrix.

4. **Industry mix in the county.** `industryRows` on this county's sections. It shows at once whether one trade carries the issue or many do.

5. **Not heard yet.**
   - "{k} of {P} published files in {county} have no recording", as a meter.
   - In own scope and on the national desk, the list of those businesses, paginated, with an "Invite to the next round" action that writes a usage event.
   - Outside own scope, counts only: naming the unheard would reveal by elimination who spoke.

6. **Complaint sections.** Own scope only. Each row shows issue chip, industry, locality, confidence and round. A row opens the span in `SpanPlayer`. Linked consequences sit under their cause.

**Empty.** A county with no speaker shows the *Not heard yet* panel, its published files, and the nearest heard county in the same band of the map.

**County officer outside their county.** Readings and matrices show counts (fewer than 3 below the floor). The complaint list and the not-heard list are replaced by "Names and quotes for {county} are with the {county} chapter."

### 4.6 Industry

**Decision.** Which industries are speaking, what share of each raised what, and is any of it an industry problem?

**With no industry selected.**
- The national industry × issue matrix (`industryRows`).
- Rows are industries, ordered by speakers heard. Each row label carries "{speakers} heard of {files} published", so a silent trade is visibly silent rather than absent.
- Cells are tinted by the industry-test band from 4.3, or by the share band if the test is not adopted.
- Clicking a row selects the industry. Clicking a cell selects the industry and the issue.

**With an industry selected** (an industry chip list with speaker counts sits above):
1. **Issue meters** for that industry, as shares of its speakers, with `formatShare`.
2. **Industry-test `RuleCard`s** for each spoken issue, with the overlap line from 4.3.
3. **Where in Kenya.** A mini choropleth of the selected industry and issue by county, banded within the industry, plus a county list. A click opens Place for that county with the same issue and industry filters.
4. **Markets this industry faces.** `marketRows` on the industry's sections.
5. **Supply and demand context**, Chamber only.
   - Published files, kg and stage mix in the industry.
   - Active asks in the family, with strict coverage.
   - The certificate those asks name most, and its verified-holder count.
6. **Sections** for the industry and issue, own scope.

**What goes.** The honey-only bullets go:
- honey speakers, honey roads, Machakos roads, certificate-or-export.
- They are now ordinary cells and readings, so every industry gets the same depth.

"Play Amina's road span" goes too. It names one speaker, which is a latent leak for any officer outside Machakos. The sections list plays any span in scope.

**Empty.** An industry with published files and no speaker shows "{industry}: {files} published files, none heard yet". It keeps its supply and demand panels, which are never empty if files exist.

### 4.7 Market

**Decision.** Which markets are blocked by which issues, and where demand meets no voice at all.

**In order.**
1. **Callouts, generated.** One per market that passes n ≥ 2:
   - "Of {N} speakers facing {market}, {n} name {issue}." This is the top issue in the market row.
   - Two cross-cutting callouts, each computed for every family and every cold-chain ask, not just honey and fish:
     - certificate or export complaints among speakers facing Europe, per family;
     - refrigeration complaints among speakers facing a market where a live ask has `needsColdChain`.
   - *Seed examples:* the Europe honey certification fraction (`europeBlocked`), and the Kisumu refrigeration speakers who also name the Gulf.
2. **The matrix.** Every market: domestic, EAC, COMESA, Europe, Gulf, Asia, no buyer.
   - Rows with no speaker keep their place and read "No speaker named this market" in the row, not instead of the tab.
   - A note states the rule: a speaker counts in a market row if any of their sections names that market, even when the issue sits on another section. This is the domestic-roads rule, now applied to every market.
   - *Seed example:* domestic speakers who also name roads (`domesticRoads`) are simply the domestic × roads cell.
3. **Demand beside the matrix.** One row per market: active asks, kg asked, strict coverage, and the top blocker.
4. **Hearing gaps.** Markets with live asks and no speaker: "{k} active asks for {market}. No member has named {market} yet." It suggests where the next round should listen.

### 4.8 Sections and review

**In order.**
1. **Queue tiles**, each with count, oldest age, and gold when overdue:
   - low confidence, below 0.85, configurable;
   - open disagreements;
   - open volume checks;
   - machine cuts awaiting review (`reviewed === false`);
   - asks not yet routed;
   - linked consequences, shown for awareness only.
2. **A table filtered by the chosen tile.**
   - Columns: id, speaker (masked), county, industry, type, issue, confidence, round.
   - Actions:
     - `correctSection`, through an issue and type picker that shows the codebook definition;
     - `resolveDisagreement`, with verbs that fit its kind;
     - route an ask to an introduction.
3. **Codebook drawer.** All 16 issue codes and 4 ask codes, each with:
   - its definition;
   - its `ISSUE_HUE`, extended to all 16 as the first blueprint proposed;
   - its live count;
   - an example in scope;
   - the list of codes not yet used.
4. **Review progress.** Per round, the share of sections reviewed.

### 4.9 Beside demand

**In order.**
1. **A requirement selector.** All active asks. The default is the ask with the most ranked files in scope.
2. **Ranked `MemberEvidence`**, paginated.
3. **What members in scope said about this ask's blockers.** For example, certification complaints among the ranked honey files, as counts. Outside own scope, counts below 3 show as "fewer than 3".
4. **Coverage meters** and the `coverageIf` line.

The prose that typed a buyer's name goes. Party names follow `partyNameFor`, so a county officer sees a label unless the ask touches their county.

### 4.10 Briefing

**Decision.** What should the Chamber say, to whom, and has anything changed since the last time it spoke?

```ts
// lib/briefing.ts — new
export type BriefingLineKind = "place" | "elevated" | "industry" | "market" | "unheard" | "linked" | "not_raised" | "movement";
export interface BriefingLine {
  kind: BriefingLineKind; county?: string; industry?: string; market?: string; issue?: string;
  n: number; N: number; spread?: number; text: string; href: string; publishable: boolean; // false when n < MIN_CELL
}
export function assembleBriefing(state: SokoState, filter: { county?: string; industry?: string; market?: string; round?: string },
                                 viewer: Viewer): BriefingLine[];
```

**The order of lines:**
1. **Place problems**, strongest first. *Seed example rendering:* "Roads is a place problem in Baringo: 4 of 5 speakers heard, across 4 industries."
2. **Closest to the test.** Elevated readings, each with its open rule.
3. **Industry problems**, if 4.3 is adopted, with any overlap.
4. **Market blockers.** Market × issue cells with n ≥ 3, and the generated callouts from 4.7.
5. **Coverage gaps.** "Not heard yet: {c} counties, {m} published files."
6. **Linked consequences.** "{k} consequence sections counted under their cause."
7. **Not yet raised**, kept secondary. One line listing issue codes with no speaker in the filter. On the seed: power, water, storage, skills, security, weather, market information.
8. **Movement**, when rounds exist. Issues whose share moved 10 points or more since the previous round, with n ≥ 3 in both rounds.

**What the tab shows.**
- The assembled lines, live, under the header filters. Each line's fraction is a `FractionButton` that opens names in scope.
- **Save.** Stores the lines with their fractions and the date. A saved briefing is a dated record, so freezing its numbers is correct there. The live UI never freezes them.
- **Saved briefings**, listed with title, filter chips, date and author. Each has a "What changed since" view: it re-runs `assembleBriefing` now and marks changed fractions and new or dropped lines.
- **Publish** (`publishBriefing`), for county or industry scopes only.
  - Lines where `publishable` is false (n < 3) drop out.
  - No name is ever included.
  - Published briefings appear on member Voice → Briefings (3.2.9).

### 4.11 Today's map

Today uses the same `KenyaMap mode="risk"`, `BandLegend` and `countyRisk` as Place (3.1.1). Only the panel beside it differs: a ranked list instead of a county drill-down. One legend and one rule means the president and the analyst read the same colours.

### 4.12 Reports

Reports keeps `AtlasView focus="all"` and every block it has.

**Additions:**
- The banded map and legend at the head of the mast, beside the sentence for each place problem.
- Band tints on the county × issue, locality × issue, industry × issue and market × issue matrices. `AtlasView` gains a `bands` prop that the matrices pass to `Matrix`.
- Industry readings (4.3) beside the place readings.
- The round filter. When rounds exist, a small line per issue showing its share across rounds.
- **A print layout.**
  - `@media print`, A4 landscape.
  - One section per page.
  - "As of {date} · {round}" and the rule notes in the footer.
- The supply block keeps its strict and relaxed meters, with the overflow marker added.

### 4.13 Already computed, now shown

| Function or field | Where it lands | How it is generalised |
| --- | --- | --- |
| `industryRows` | Industry matrix (4.6); industry mix in Place (4.5); Today's industry filter; Briefing | It is called for every industry, never special-cased |
| `marketRows` | Market matrix and callouts (4.7); Briefing | Callouts are computed per market and per family |
| `localityRows` | Place, "Inside {county}" (4.5); Reports | Hotspot line by a general rule |
| `corpusShape` | Hearing header strip; Today subtitle; member file mini-profile; Governance's "counted" step | Called on the current filter |
| `kabarnetRoads` | The Kabarnet × roads cell in Baringo's locality matrix, and the hotspot line | The field stays for the tests. The UI reaches the same number through `localityRows`. |
| `domesticRoads` | The domestic × roads cell of the market matrix | Same: tests keep the field |
| `baringoIndustries` | The industry chips on Baringo's reading | Same: every reading shows its industries |
| `placeReadings` | Rule cards on Place, Today and Reports, and the source of every band | `bandFor` reads the same rules |
| `placementMeans` | Events dot strip; Member Events; Market Floor (aggregate only) | Through `bandSummary` |
| `stageThree` / `readyForAsk` | Members matrix column; member file; Discover strip | — |
| `thesisFit` | Investment openings ranking; investors view on Counterparties; member Investment count | — |
| `issueCodes`, `askCodes` | Codebook drawer; Briefing's "not yet raised" line | — |
| `linkedSectionId` | Hatched consequence cells everywhere | — |
| Section `confidence` | Review queue tile | — |
| `otherPlaceId` | Ask routing in Review; collaboration line in member Peers | — |

### 4.14 What must never appear where

| Surface | Never shows | Enforced by |
| --- | --- | --- |
| Public directory, public business file | Quotes, complaint text, speaker identity, any hearing count or band, score, readiness label, contact | `projectState(public)` and `access.test.ts`: the public projection has no `sections`, `recordings`, `disagreements` or `contact` |
| Market business file, Discover, Floor | Quotes, complaint text, speaker identity, hearing counts. Only `logisticsFlags` (4.2.7). | `projectState(party)` and a new test: the party projection carries `logisticsFlags` and no `sections` |
| Member Preview, buyer and after renders | Voice of any kind | Renders through `projectState(party)` |
| County officer, other counties | Names, quotes, spoken facts, asks, per-business speech counts, counts below 3, bands where fewer than 3 were heard | `projectState(county)` plus `risk.test.ts` case 5 |
| Member Voice → Briefings | Names, lines with n below 3 | `publishable` flag in `assembleBriefing` and a test on `publishBriefing` |

---

## 5. Visualisation catalogue

**No chart library is added.** The product already draws bars as CSS tracks, and that language prints cleanly, reads at 13 px, and costs nothing to load. The few shapes CSS cannot draw are small hand-written SVG components:
- the line per issue across rounds;
- the floor schematic;
- the dot strip.

Leaflet stays for maps. Every component below lives in `components/viz/` (new), or extends the file named.

| Id | Visualisation | Type | Pages | Data source | Interaction | Built from |
| --- | --- | --- | --- | --- | --- | --- |
| V01 | Risk map | Choropleth, 6 bands + coverage state | Chamber Today; Hearing Place; Hearing Industry (mini); Reports | `countyRisk` → `bandFor` | Hover: sentence tooltip. Click county: Hearing Place for it. Legend row: filter list. | `KenyaMap mode="risk"` (extend `kenya-map.tsx`, `kenya-map-canvas.tsx`) |
| V02 | Supply map | Choropleth, forest ramp | Chamber Members (map view), Today (Supply layer); Discover Map; member Peers; Requirements; Assistant Coverage; public Directory, home, About | `supplyByCounty` (files or kg via `monthlyVolume`) | Click county: filter the list beside it | `KenyaMap mode="supply"` |
| V03 | Heard map | Choropleth, share of published files heard | Today (Heard layer) | `countyRisk` published / heard | Click: Hearing Place, not-heard panel | `KenyaMap mode="heard"` |
| V04 | Issue meters | Ranked meters | Today; Hearing Industry (selected industry) | `issueIndex`; `industryRows` slice | Click: Place filtered to the issue | `MeterRow`, extracted from `AtlasView` |
| V05 | Matrix | n/N cells with band tint | Hearing Place (locality, industry mix), Industry, Market; Reports | `countyRows`, `localityRows`, `industryRows`, `marketRows` + `bandFor` | Click cell: names drawer in scope, or a filter. Linked consequence cells hatched. | `Matrix` (extracted from `AtlasView`, per the first blueprint) |
| V06 | Rule card | Rules met / open | Place readings; Today place problems; Reports; member file readiness; Investment openings | `placeReadings` / `rulesFor`; `readinessStage`; `readyForAsk`; `thesisFit` | Click title: county or drawer | `RuleCard` (existing) |
| V07 | Band legend | Legend with live counts | Wherever V01 appears | `RISK_LABELS`, `countyRisk` | Click row: filter by band | `BandLegend` (new) |
| V08 | Share text | Fraction, percent, small-base chip | Every fraction | `formatShare` | — | `ShareText` (new) |
| V09 | Corpus strip | Four counters | Hearing header; Today subtitle; member file | `corpusShape` | Click a type: Review filtered | `CorpusStrip`, from the `AtlasView` strip |
| V10 | Pipeline funnel | Segmented row, counts + median days | Chamber Today, Introductions; member and market Introductions (own) | `pipelineStats` | Click segment: queue filter | `Funnel` (new) |
| V11 | Aging bars | Stacked buckets | Chamber Introductions; Verification queue | `pipelineStats`; submitted dates | Click bucket: filter | `AgingBars` (new) |
| V12 | Coverage meter | Two meters, overflow marker above 100% | Today; Counterparties; Requirements; Assistant; Beside demand; Reports | `coverage`, `coverageIf` | Click: ranked list | Extend the Reports supply meter |
| V13 | Score parts | Six-slot bar | Assistant; Requirements; business Fit; member Demand and Preview; Counterparties; Discover list | `scoreBusiness().parts` | Hover: reason sentence | `ScoreParts` (existing) |
| V14 | Stage bar | Stacked 0/1/2 bar | Members strip and matrix; Industry supply panel | `readinessStage` aggregates | Click: filter | `StageBar` (new) |
| V15 | Document heatmap | Matrix, verified share | Verification | `docMatrix`, `askedVerifiedByNone` | Click: queue filter | `Matrix` variant |
| V16 | Expiry timeline | 12 monthly bars; per-file markers | Verification; Chamber member file; member Licences | `expiringWithin`, `expiry` | Click month: list | `ExpiryStrip` (new) |
| V17 | Floor plan | SVG schematic, zones by distance band | Chamber Events; Market Floor; member Events (snippet) | Stands (`hall`, `distanceBand`, `stand`), `bandSummary` | Click stand: side panel | `FloorPlan` (new) |
| V18 | Band dot strip | Dots + mean marker | Chamber Events (all dots); member Events (own bar, mean, range); Market Floor (means only) | `bandSummary`, `placementMeans` | Hover dot: stand | `DotStrip` (new) |
| V19 | Season strip | 12 cells | Products, Offerings, member file, market Offer | `seasonMonths` against `months` | — | `SeasonStrip` (new) |
| V20 | Share bar | You / county / national | Member Today and Offerings; Chamber member file | `monthlyVolume`, `supplyByCounty` | — | `ShareBar` (new) |
| V21 | Rank strip | Dots, own in lime | Member Preview Fit, Demand; Assistant histogram | `rankFor` | — | `RankStrip` (new) |
| V22 | Consent funnel | Steps with counts | Governance | Recording consent, `withHeardSections`, `reviewed` | Click step: table | `Funnel` variant |
| V23 | Naming map | Named / counts / fewer than 3 | Governance | `viewerOf`, `countyRisk` N, `MIN_CELL` | — | `KenyaMap mode="naming"` |
| V24 | Movement line | Polyline per issue across rounds | Briefing; Reports | `countyRows` per round | — | `Sparkline` (new, SVG) |
| V25 | Not-heard meter | Meter with count | Hearing Place; Today list; Members strip | `countyRisk` | Click: list | `ReachMeter` (new) |
| V26 | Visibility matrix | Fields × seats, chips | Governance | `VISIBILITY_RULES` | — | `VisibilityMatrix` (new) |
| V27 | Demand against supply | Table with two meters per family | Today; Counterparties | `demandSupply` | Click family: board | Table + V12 |
| V28 | Usage funnel | Steps | Counterparties drawer | Usage aggregates | — | `Funnel` variant |
| V29 | County panel | Small map + counts | Member Profile Place; market and public business Place | `supplyByCounty`; `logisticsFlags` for parties only | Click: directory filtered by county | `CountyPanel` (new) |
| V30 | File preview frame | The real file in a frame, with locked rows | Member Preview | `projectState(viewer)` | — | `BusinessFilePreview` (new) |

**Rules for every visualisation above:**
- Text always carries the meaning. A chip has a word, a bar has a number, a map has a list beside it.
- Gold appears only for attention. V01's place band, overdue buckets and expiring bars qualify. Means, supply and stages do not.
- No visual shows a share without its denominator (V08).
- On a county officer's desk, every visual receives redacted inputs from `projectState`. None redacts after drawing.

---

## 6. External services and data sources

**The standard.** The first blueprint set it, and this section keeps it: a service earns a place only if it answers a decision the records cannot, and the page still works when it fails. Every page named here already exists; none of these adds a tab. Nothing below ever carries a member's contact or any speech to a public page.

### 6.1 Decisions

| Service or dataset | Verdict | Existing page | Decision it answers | Name and source | Key? | When it is missing or down |
| --- | --- | --- | --- | --- | --- | --- |
| Ward gazetteer | **Accept (M), at build time** | Hearing Place (locality points, drill-down); the generator (section 7) | Where localities are, and which ward a business sits in, so locality readings can be drawn and the national floor can spread members realistically | HDX, *Administrative Wards in Kenya 1450*, with DHIS2 ids for ward, county and sub-county; IEBC place codes | No | Localities fall back to their county polygon. Matrices render without points. |
| Sub-county boundaries | **Accept (S)** | Hearing Place (sub-county map beside the locality matrix) | Whether a problem moves inside a county (*seed example*: Kabarnet against the rest of Baringo) | HDX COD-AB Kenya, levels 0–2, sourced from IEBC; or the CC BY sub-county layer the first blueprint named | No | The matrix alone |
| Live geocoding | **Accept only as a one-off, officer-confirmed fill-in** for places the ward list lacks. **Reject for national-scale use.** | Hearing Place | Where an unlisted locality is | OpenStreetMap's public geocoder, under its usage policy (first blueprint) | No | County polygon |
| Routing or drive time to fairs | **Reject for now** | — | No page decision needs it. If the Chamber later allocates stands by travel time, self-host a router on an OpenStreetMap extract for Kenya. No third-party key. | — | — | — |
| Road or cold-chain layers | **Reject** | — | Complaints name roads, not segments, so a road layer would not change any decision. No reliable open layer of cold rooms exists to draw. Cold chain stays a requirement flag, a complaint, and the logistics flag in 4.2.7. | — | — | — |
| Weather or season | **Reject live weather.** Revisit rainfall seasons after 12 months of rounds. | — | Season fit already lives in `seasonMonths` against `months`. A rainfall series would only matter for testing whether roads complaints rise in the rains, and that needs a year of rounds first. | — | — | — |
| KNBS population | **Accept for the generator only. Reject on any screen.** | None (generator weights, 7.2) | Spreading 100,000 sample members across counties in proportion to population | KNBS, *2019 Kenya Population and Housing Census, Volume I: Population by County and Sub-County*; county and sub-county tables as CSV on census.ke | No | The generator ships a pinned copy of the table |
| Trade statistics | **Accept (M), as a monthly cached snapshot, Chamber desk only** | Hearing Market (demand beside the matrix); Counterparties drawer | Is a market worth pursuing for a family: Kenya's exports, and the partner's imports, by HS code | UN Comtrade: a free basic account plus a free API key | Yes, free | The panel hides. The "checked on" date shows when the snapshot is old. |
| Market prices | **Accept as a link-out, plus an optional monthly snapshot where the commodity is covered** | Hearing Industry, when an industry's speakers raise *prices* | Whether a price complaint matches market prices for that commodity and county | KAMIS, the Ministry of Agriculture's market information system: wholesale, retail and farm-gate prices across agriculture, livestock and fisheries | No public API found. Manual export. | The line hides. No price ever appears on a member-facing page. |
| Certificate registries | **Accept as link-outs** (unchanged from the first blueprint) | Verification; market Documents | Is this certificate real and current? | KEBS permit check; FLOCERT customer search; Fairtrade Finder; IAF CertSearch | No | The document stays submitted until it is checked by hand |
| Speech-to-text and translation | **Accept for the pilot's build phase, with human review.** Not used by the national floor. | Hearing pipeline | A draft cut for officers to correct | As the first blueprint: measure candidates on 50 hand-cut notes first | Depends on vendor | The recording stays received. Nothing is counted until reviewed. |
| Notifications | **Accept SMS and email; WhatsApp later** (unchanged) | Every waiting-on-you transition | Bringing the member back to the one action | Africa's Talking SMS; any transactional email | Yes | The in-app card remains; "not notified" shows and the job retries |
| Business-registry check | **Accept** (unchanged) | Chamber member file | Is this a registered business? | Manual eCitizen search, or an aggregator querying the Business Registration Service. Store the number, result and date only. | Aggregators: yes | Manual check; flag pending |
| Basemap | **Accept self-hosted OpenStreetMap tiles before real members** (unchanged) | Every map | Orientation under local polygons | Protomaps (PMTiles) | No | Polygons draw from the local file |
| Kenya open-data portal extracts | **Reject** | — | The agricultural market dataset found there lists its last update in 2016. KAMIS and Comtrade are current. | — | — | — |
| Satellite or land use | **Reject** (unchanged) | — | No page decision needs it | — | — | — |

### 6.2 Notes on the new acceptances

**Ward gazetteer.** Build it once with `scripts/floor/gazetteer.ts`. It turns the ward polygons into `public/data/kenya-wards.min.json`, one row per ward: id, name, county id, sub-county id, place code, `lat`, `lon`. The coordinates are polygon centroids. The file is roughly 100 KB.

`Place` gains three optional fields: `lat`, `lon` and `pcode`. The cast's localities join by hand through a small crosswalk, for example Wamunyu, Kabarnet, Marigat and Kinna to their wards, and an officer confirms each one. Public pages stay at county level, because a locality point beside a single named business is close to an address. Locality points appear only on Chamber pages and on the member's own Place tab.

**Trade statistics.** `scripts/floor/trade.ts` runs monthly in production, and once for the demo. It fetches Kenya's exports, and partner imports, for the HS headings of each requirement family. The results go to `public/data/trade-snapshot.json` with a `checkedOn` date.
- The free tier allows 500 calls a day, far above what one monthly job needs.
- The snapshot is shown only on the Chamber desk, as context beside demand. It never colours a band.

**Market prices.** KAMIS is useful only where it covers the commodity a complaint names, and only beside the complaint: "Members in {county} said {industry} prices are low; KAMIS wholesale for {commodity} in {county} markets, {month}". Without a documented public API, treat it as a manual monthly export kept by an officer.

If a commodity is not covered, which may be true of honey (*verify on KAMIS*), the line does not appear.

### 6.3 Sources

- HDX, Administrative Wards in Kenya 1450: https://data.humdata.org/dataset/e8d06ae7-740b-4491-8749-43f81700cf41
- HDX, Kenya subnational administrative boundaries (COD-AB): https://data.humdata.org/dataset/cod-ab-ken
- Kenya place codes for wards, constituencies and counties (IEBC): https://cloud.csiss.gmu.edu/uddi/dataset/kenya-p-codes
- KNBS, 2019 Census Volume I: https://www.knbs.or.ke/download/2019-kenya-population-and-housing-census-volume-i-population-by-county-and-sub-county/
- census.ke, Volume I tables (CSV): https://new.census.ke/groups/2019-kenya-population-and-housing-census-volume-i-population-by-county-and-sub-county
- UN Comtrade, subscriptions and free API access: https://comtradewiki.azurewebsites.net/?p=78
- comtrade R package documentation (free key, 500 calls a day): https://rdrr.io/cran/comtrade/man/ct_set_key.html
- KAMIS: https://kamis.kilimo.go.ke/index.php/site/about
- KALRO on KAMIS coverage: https://www.kalro.org/?p=9879
- openAFRICA, Agriculture Market Information System dataset (last updated 2016): https://openafrica.net/dataset/agriculture-market-information-system-amis
- MDN, storage quotas and eviction criteria: https://developer.mozilla.org/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria
- web.dev, storage for the web: https://web.dev/articles/storage-for-the-web
- The first *Soko blueprint*, section 5.3, for every other source in 6.1.

---

## 7. Heavy demo data plan

### 7.1 Target volumes

These are design targets for a presentation floor. They are not statistics about KNCCI.

| Entity | Target | Shape |
| --- | --- | --- |
| Members | 100,000 | 64,000 published, 34,500 unpublished, 1,500 held. Spread across all 47 counties (7.3). |
| Buyers | 2,500 | Regions: Northern and Western Europe, the Gulf, East Africa, Asia, domestic processors and retailers |
| Investors | 4,500 | Each holds a thesis: sectors, ticket band, instruments |
| Partners | 400 | Expertise areas and hours per month |
| Requirements | about 5,500 | About 2.2 per buyer. 65% active, 20% paused, 15% closed. Most `showAnonymised`. `needsColdChain` common for fish, dairy and horticulture. |
| Introduction requests | about 12,000 | Created January to 4 December 2026, across every status including held, with outcomes (7.3) |
| Hearing rounds | 11, plus the first round that holds the cast | 10 closed, 1 in progress. 4 counties never visited, so *Not heard yet* is real. |
| Recordings | about 31,000 | About 48% of published files in visited counties |
| Sections | about 85,000 | Identity about 31,000, fact 9,000, complaint 38,000, ask 7,000 |
| Disagreements | about 600 sector checks, about 1,200 volume checks | — |
| Places | 47 counties, about 300 sub-counties, 1,450 wards | From the ward gazetteer (6.2) |
| Events and stands | 14 events (the 2 cast events + 12), about 2,600 stands | Mix of past, live and upcoming by date |
| Enquiries | about 1,800 | — |
| Briefings | about 40 published, 60 saved | — |
| Usage | Funnel counts per party | Raw events only for the cast |

### 7.2 What stays hand-authored, and how the generator is built

**Hand-authored, unchanged.** All of `docs/soko-seed.json` is imported verbatim with its ids: members, counterparties, requirements, recordings, sections, stands, events, users, the disagreement and the gazetteer.

**The sign-in chooser.** It reads `users` and lists only the cast: Amina, Mutua, Jane, Isiolo, Elena, Yusuf, Wanjiku, Peter, the national secretariat and the Machakos chapter. No generated person can sign in.

**Generator files, in `scripts/floor/`.**

| File | Holds |
| --- | --- |
| `build.ts` | CLI: `npm run floor:build -- --seed 20261204 --scale 1`. Writes `public/floor/v{N}/` (7.4). |
| `params.ts` | Every volume, rate and propensity in one file, marked as sample design |
| `rng.ts` | A seeded `mulberry32`, with one stream per entity type so changing one count never reshuffles another. Helpers for weighted pick, normal, Poisson and beta. |
| `geo.ts` | County weights pinned from the KNBS 2019 Volume I table, with a modest uplift for the main commercial counties. County archetypes and the wards from 6.2. |
| `names.ts` | Business-name patterns ("{place} {product} {suffix}") and person-name pools. A Kenyan colleague reviews the pools for realism and against caricature. A collision check against the cast. |
| `speech.ts` | Section templates per type and issue, each an English and a Kiswahili pair, with code-switched variants. Slots for place, product, market and month. About 120 pairs. |
| `story.ts` | The story guards in 7.3. The build fails with a plain message when one breaks. |
| `aggregate.ts` | Runs the real `lib/` functions over the generated state and writes the aggregates (7.5) |
| `shard.ts` | Writes the indexes and shards (7.4) |

The generator runs only in Node, at build time, so its numbers do not depend on a browser engine.

**County archetypes.** The archetypes are sample design and are checked for plausibility by the Chamber. They decide sectors and issue propensities:
- highland dairy and tea;
- lake and coastal fisheries;
- arid and semi-arid livestock and honey;
- export horticulture;
- urban manufacturing and trade;
- grain basket.

A handful of illustrative rows:

| Archetype (examples) | Sector lean | Issue lean |
| --- | --- | --- |
| Lake and coast (Kisumu, Homa Bay, Kilifi) | Fisheries, horticulture, dairy | Refrigeration ×3 in perishable sectors, power ×1.5 |
| Hilly rural (Baringo, Elgeyo-Marakwet, West Pokot) | Honey, livestock, cereals, dairy | Roads ×2.2 in every sector |
| Arid and semi-arid (Isiolo, Marsabit, Turkana, Kitui) | Livestock, honey | Water ×3, export documents ×1.5 |
| Urban (Nairobi, Mombasa, Nakuru, Kiambu) | Processing, packaging, textiles, leather | Power ×1.5, finance ×1.2 |
| Export clusters (horticulture, coffee, tea) | — | Certification ×2 |

**The generation pass, in order.**

1. **The cast.**
2. **The gazetteer.**
3. **Members.**
   - Each gets a county by weight, a ward by sub-weight, and a sector from the county's archetype.
   - One or two products (20% have two). Volume is drawn log-normal by sector.
   - Documents follow sector rules:
     - KEBS is common;
     - HACCP for processed food;
     - GlobalGAP for export horticulture;
     - Organic and Fairtrade are rare;
     - Halal is constrained by guard G7.
   - Expiry dates spread over 24 months, so expiry views fill.
   - Flags:

     | Flag | Share of members |
     | --- | --- |
     | mentorship sought | 4% |
     | mentoring route | 1.5% |
     | aggregation open | 12% |
     | seeking investment | 5% |

   - Contact is `{slug}@example.org`, a domain reserved for documentation. There is no phone number, so nothing on screen can dial a real person.
4. **Counterparties and requirements.** Families are weighted by buyer region, and certificates by market.
5. **Rounds and recordings.**
   - Each round visits a cluster of counties.
   - Hearing consent 98%. The other 2% withdrew, and `withHeardSections` drops them, which exercises the rule.
   - Quote-by-name consent 12%.
6. **Sections.**

   | Type | Rule |
   | --- | --- |
   | Identity | The industry comes from the sector. In 2% of speakers it differs, which opens a sector check. |
   | Fact | 30% of speakers give one. In 8% of those, the kilograms differ from the file by more than 15%, which opens a volume check. |
   | Complaint | 1 + Poisson(0.4) per speaker, with the issue drawn by archetype × industry propensity. A quarter of spoilage sections are linked to a roads or refrigeration cause. |
   | Ask | About 20% of speakers: collaboration, mentor, finance, introduction |

   - Confidence is drawn from Beta(18, 1.5), so about 4% fall below 0.85.
   - In the round still in progress, 40% of sections are unreviewed.
7. **Introductions.** Arrivals are simulated day by day from 1 January to 4 December 2026, from four sources:
   - buyers' requirements, through `rankFor`;
   - investors, through `thesisFit`;
   - partners, through mentorship seekers;
   - voice asks the Chamber routes.

   Each request walks the state machine. `canAdvance` decides every move to `awaiting_member`, so gated files are held back by the real rule. Durations are drawn per step, and outcomes are drawn at close. The aging and outcome views therefore have honest shapes.
8. **Events and stands.**
   - Contacts for past floors: Poisson(λ), with λ = base × band × stage × sector × noise.
   - 20% of exhibitors appear at two or more floors in different bands, so "Same business, different place" has data.
9. **Enquiries, briefings and usage.** Briefings are assembled with `assembleBriefing` on the state as it stood at each publish date.
10. **Story guards, then aggregation, then sharding.**

### 7.3 Story guards

Each guard is checked at build time. Each is enforced by how the records are drawn, never by patching records afterwards. A failed guard means changing `params.ts`.

| Id | Guard | Why |
| --- | --- | --- |
| G1 | Every cast record is deep-equal to `docs/soko-seed.json`. The only additions are `round` and `capturedAt` on cast recordings. | The walkthrough and the deck |
| G2 | Uhuru Gardens keeps exactly its 9 cast stands. Its `placementMeans` equals the small seed's, computed rather than typed. | The locked banner sentence starts "Nine stands." |
| G3 | Mombasa Trade Week keeps its 3 cast stands, hall A, near, with no counts | The Chamber records them live (3.1.6) |
| G4 | Across all rounds: Baringo × roads and Kisumu × refrigeration pass the place test; Machakos × roads does not | The story counties stay true. In the national floor, Machakos roads can read *Elevated*, many voices across industries below half, and is still not a place problem. |
| G5 | The first round alone reproduces the small seed's `hearingReport`, field by field | Exact story fractions through the round filter (4.4.2) |
| G6 | Against `R-ELENA`, `rankFor` puts Kitui Blossom first and Savanna Gold second, with Isiolo Drylands gated. Strict coverage uses Kitui alone; relaxed coverage uses Kitui and Savanna. | The deck's 79% today and 130% once Savanna certifies. Enforced by drawing no generated honey file with both Organic and Fairtrade verified, and keeping generated honey files with any Organic or Fairtrade progress under 900 kg. Those certificates are rare among small Kenyan honey producers anyway. |
| G7 | No fisheries file holds Halal verified. A few are submitted or in progress. | "Asked, verified by none" stays the blocker on `R-YUSUF` |
| G8 | DIS-1 is open, and `mwala-hives` reads livestock | The verification walk |
| G9 | No generated request names a cast member. Cast parties may hold closed historical requests with generated members only. | The live walk creates the cast's requests, as in the seed |
| G10 | No generated name equals a cast name. Every generated contact is at `example.org`. | No collision, no real number |
| G11 | Every county has a place row, and every reference resolves (the seed validator, reused) | Map joins by id |
| G12 | At least 6 counties read *Place problem*, at least 8 *Elevated*, at least 4 *Not heard yet*; every band appears | The legend is exercised. The bands still come from records; this only checks the parameters produce variety. |
| G13 | The manifest's SHA-256 equals the value recorded for this generator version and seed | Determinism |

### 7.4 Storage and transport

**Why not `localStorage`.** It holds about 5 MB, it is synchronous, and today's code writes the whole document on every change. One national floor is tens of megabytes. National mode therefore stops writing `soko:v1`. `localStorage` keeps only `soko:session` and small interface preferences, such as the last filters.

**Static floor files.** They live under `public/floor/v{N}/`, and `next start` serves them compressed.

| File | Holds |
| --- | --- |
| `manifest.json` | Version, seed, counts, file list, hashes |
| `aggregates.json` | Every pre-aggregated count (7.5), roughly 1 MB |
| `index/members.chamber.json` | Compact rows as arrays, e.g. `[id, name, county, ward, sector, kg, stage, docsVerified, docsTotal, published, held, heard, sections, flags]` |
| `index/members.public.json` | Published, not held, public fields only |
| `match/{family}.json` | `MatchMember` rows per family for ranking (7.6) |
| `members/{county}.ndjson` | Full records. Large counties are split by id range. |
| `sections/{county}.ndjson`, `recordings/{county}.ndjson` | Loaded on drill-down only |
| `counterparties.ndjson`, `requirements.ndjson`, `intros.ndjson`, `stands.ndjson`, `enquiries.ndjson`, `events.json`, `places.json`, `briefings.json` | — |

**In the browser.** A Web Worker, `lib/floor/worker.ts`, owns the floor.
- It loads the manifest, the aggregates and the indexes.
- It answers queries: a page, a record, a ranking, a county's readings.
- It applies changes and updates aggregates.

IndexedDB database `soko-floor-v{N}` has three stores:
- `files`: fetched files, keyed by path and hash;
- `overlay`: patches from user actions, keyed by record id;
- `audit`: an append-only log.

Storage handling:
- The client asks for persistent storage with `navigator.storage.persist()` and reads `navigator.storage.estimate()`.
- On `QuotaExceededError` it keeps working from the network without caching.
- Browsers set quotas per origin and differ, and private windows usually discard stored data. A presenter should therefore open the floor once in a normal window before presenting.

**One interface, two implementations.**

```ts
// lib/floor/types.ts
export interface Page<T> { rows: T[]; total: number; facets?: Record<string, Record<string, number>> }
export interface FloorRepo {
  dataset: "story" | "national";
  aggregates(): Promise<Aggregates>;
  members: { page(q: MemberQuery): Promise<Page<MemberRow>>; get(id: string): Promise<Member | null> };
  counterparties: { page(q: PartyQuery): Promise<Page<PartyRow>>; get(id: string): Promise<Counterparty | null> };
  requirements: { page(q: ReqQuery): Promise<Page<Requirement>>; get(id: string): Promise<Requirement | null> };
  intros: { page(q: IntroQuery): Promise<Page<IntroRow>>; get(id: string): Promise<IntroRequest | null> };
  sections: { forCounty(county: string, o?: { round?: string }): Promise<Section[]>; forSpeaker(id: string): Promise<Section[]> };
  stands: { forEvent(eventId: string): Promise<Stand[]> };
  rank(req: Requirement): Promise<{ ranked: Ranked[]; total: number; gated: number; coverage: CoverageResult }>;
  apply(patch: Patch): Promise<void>; // every store action ends here in national mode
}
// lib/floor/seed-repo.ts   — wraps today's store state; synchronous underneath; used by tests and story mode
// lib/floor/static-repo.ts — talks to the worker
// lib/floor/use-floor.ts   — useFloorPage(), useFloorRecord(), useAggregates(): { data, loading, error }
```

**The switch.** `NEXT_PUBLIC_SOKO_FLOOR=story|national` at build time.
- `npm run build:national` runs `floor:build` and then `next build`.
- Story mode keeps today's behaviour exactly, including `soko:v1`.
- Nothing on screen reveals which dataset is loaded.

**A production note.** The static floor is a demo transport. Anyone can download it, just as anyone can read today's seed JSON. In production the same `FloorRepo` interface is served by an API that runs `projectState` on the server, so each viewer receives only their projection.

### 7.5 Pre-aggregation that stays equal to the rules

**Why the counts can be summed.** Every hearing count counts a speaker at most once per cell. So a national count is the sum, over speakers, of a 0-or-1 contribution.

**At build time** the aggregates come from running the real functions on the whole state. That makes them exact: `countyRows`, `industryRows`, `marketRows`, `localityRows`, `corpusShape`, `placeReadings`, `hearingReport`, `pipelineStats`, `docMatrix`, `bandSummary`, `demandSupply`.

**At run time** a change touches one speaker, for example a corrected section or a confirmed identity. The worker:
1. runs the same functions on that speaker's sections before and after the change;
2. takes the difference;
3. adds it to the cells.

Each cell stores `n`, `N` and a map of industry → n, so `spread` stays exact. Supply cells use the same method per member. A property test (7.7) checks that the base plus any sequence of changes equals a full recompute.

| Aggregate | Shape | Used by |
| --- | --- | --- |
| `countyIssue` | `[county][issue] → { n, N, industries }`, also per round | Bands, Today, Place, Reports |
| `countyIndustryIssue` | sparse | Industry filter on maps |
| `industryIssue`, `industryCountyIssue` | sparse | Industry tab, industry test |
| `marketIssue` | `[market][issue]` | Market tab |
| `localityIssue` | per county, inside the county shard | Place, "Inside {county}" |
| `corpus` | national, per county, per round | Header strip |
| `supply` | `[county][sector] → { files, kg, stage, ready }` | Members, Today, Discover, Peers, public pages |
| `heard` | `[county] → { published, heard }` | Not heard yet, Heard layer |
| `pipeline` | `pipelineStats` output | Today, Introductions |
| `docs` | `docMatrix` and expiring by month | Verification, Today |
| `events` | `bandSummary` per event | Events, Floor |
| `demand` | `demandSupply` output | Today, Counterparties |
| `usage` | funnel counts per party | Counterparties |

### 7.6 Directories, search and ranking without freezing

**Query.** `members.page({ q, county, sector, stage, published, heard, docType, docStatus, sort, page, size })` returns `{ rows, total, facets }`. It runs in the worker over the compact index, which is a few tens of megabytes of memory there and never in React state. The other directories follow the same shape.

**Search.**
- Lower-case, strip diacritics, collapse spaces.
- Prefix hits on name tokens come first, then substring hits on name, sector and place.
- At least 2 characters, debounced 200 ms.
- Results ordered by match quality, then kg.

**Pagination and facets.**
- 50 rows per page, 25 below 640 px, in the URL.
- Never more than 100 rows in the DOM.
- Facets give the counts that power "Remove {filter} → {k}" suggestions.

**Ranking.** `rankFor` and `coverage` never score 100,000 files on a keystroke.
1. **A family prefilter.** At build time, `familyMatches` writes `match/{family}.json`, covering sector *and* product names, the same test `scoreBusiness` applies. The worker scores only that family, thousands of files rather than the whole floor.
2. **`MatchMember`** is `Pick<Member, …>`, with exactly the fields `scoreBusiness` and `readinessStage` read. A type-level test fails if `scoreBusiness` starts reading a field the slice lacks.
3. **`rankFor` and `coverage` run unchanged** on those rows in the worker:
   - debounced 300 ms;
   - stale requests cancelled;
   - the last 20 requirements cached.

   The result carries the top 200, the total scored and the gated count. The "Also scored" line in 3.3.2 reads from it.

### 7.7 Tests

**Unchanged.** `accept.test.ts`, `seed.test.ts` and `access.test.ts` keep running on the unmodified small seed.

**New.**

| Test | What it checks |
| --- | --- |
| `risk.test.ts` | Section 4.2.9 |
| `briefing.test.ts` | Line order on the seed; `publishable` false below 3; no names in any line |
| `floor.story.test.ts` | Runs the generator at `--scale 0.05` (5,000 members) in CI and asserts every guard that holds at any scale. The full scale runs as `npm run floor:check` before a presentation build. |
| `floor.delta.test.ts` | For 200 random changes, base plus deltas equals a full recompute |
| `floor.projection.test.ts` | The public index has no Chamber-only field. The party projection has no sections and only logistics flags. County projections show "fewer than 3" below the floor. |
| `repo.contract.test.ts` | `SeedRepo` and a `StaticRepo` built from the small seed return identical answers |

### 7.8 Budgets

These are targets to verify on the presentation laptop, not measurements.

| Moment | Budget |
| --- | --- |
| First open of the national floor, on a good connection | Today interactive in under 3 s (manifest, aggregates and Chamber index, a few MB compressed) |
| Later opens, from IndexedDB | Today in under 1.5 s |
| A county shard on drill-down | Under 500 ms |
| A directory page query in the worker | Under 50 ms |
| A ranking for a family of up to 10,000 files, after debounce | Under 200 ms |
| A user change, with its deltas | Under 50 ms |
| Map render, 47 polygons with labels | Under 100 ms |

Ward points draw only on drill-down.

### 7.9 Presenter notes

**Build and first open.**
- Build with `npm run build:national`, then `npm start`.
- Open the floor once with a network connection, in a normal window, to fill the cache.

**Inside the demo.**
- To show the deck's exact fractions, set Hearing's round filter to the first round.
- The F4 walk still holds:
  1. Elena shortlists Kitui Blossom and Savanna Gold.
  2. Isiolo shows gated, in the "Also scored" line.
  3. The Chamber advances the request.
  4. Advancing Isiolo fails with the right reason.
  5. Amina sees "Northern Europe food importer" and accepts.
  6. The Chamber marks it introduced, and contacts open.
- On Events, record Mombasa Trade Week's contacts live. "Same business, different place" then lights up for the three honey businesses.

**Starting over.** Clear the site's data in the browser. There is no reset control on any screen.

---

## 8. Sequence

The order follows the brief:
- Shared visualisation components and the risk helpers come first, because every page depends on them.
- Page wiring follows, on the small seed, through `SeedRepo`.
- The heavy floor comes last, after the desks can paginate. It then drops in behind an interface the pages already use.

### 8.1 Build order

| # | Item | Size | Depends on | Files |
| --- | --- | --- | --- | --- |
| **Phase A — shared foundations** | | | | |
| A1 | Export the three place-test constants. Write `lib/risk.ts`: `rulesFor`, `bandFor`, `countyRisk`, `industryReadings`, `formatShare`, `logisticsFlags`, `RISK_LABELS`. Write `risk.test.ts`. | M | — | `lib/hearing.ts`, `lib/risk.ts`, `lib/__tests__/risk.test.ts` |
| A2 | Extract `Matrix`, `MeterRow` and `CorpusStrip` from `AtlasView`, if not already done, and add a `bands` prop | M | A1 | `components/brief.tsx`, `components/viz/*` |
| A3 | `KenyaMap` modes `risk`, `supply`, `heard` and `naming`; hatch pattern; double-stroke selection; `BandLegend`; `ShareText` | M | A1 | `components/kenya-map.tsx`, `kenya-map-canvas.tsx`, `components/viz/band-legend.tsx` |
| A4 | State components: `DeskSkeleton`, `EmptyShell`, `ErrorState`, `ScaleLine`, `Pager`, `FilterBar`. A required `context` prop on `StatCard`. | S | — | `components/portal.tsx` |
| A5 | Page helpers: `lib/intro.ts`, `lib/supply.ts`, `lib/docs.ts`; additions to `lib/placement.ts` and `lib/match.ts` (`scoreIf`, `coverageIf`); `VISIBILITY_RULES` in `lib/access.ts`. Each with a test on the seed. | M | — | `lib/*` |
| A6 | Further components: `Funnel`, `AgingBars`, `StageBar`, `ExpiryStrip`, `SeasonStrip`, `ShareBar`, `RankStrip`, `DotStrip`, `FloorPlan`, `Sparkline`, `CountyPanel`, `VisibilityMatrix` | M | A4 | `components/viz/*` |
| A7 | The `FloorRepo` interface, `SeedRepo` and the `useFloor*` hooks | M | — | `lib/floor/*` |
| **Phase B — hearing first, because it carries the brief's main promise** | | | | |
| B1 | The shared Hearing header: scope bar, corpus strip, legend; the round filter stays hidden while no rounds exist | S | A2, A3 | `app/kncci/hearing/page.tsx` |
| B2 | Hearing · Place (4.5) | S | B1 | same |
| B3 | Hearing · Industry (4.6). Delete the honey-only bullets and "Play Amina's road span". | S | B1 | same |
| B4 | Hearing · Market (4.7). Its callouts become generated. | S | B1 | same |
| B5 | `lib/briefing.ts` and Hearing · Briefing (4.10) | M | A1 | `lib/briefing.ts`, hearing page |
| B6 | Hearing · Sections and review, and Beside demand, densified (4.8, 4.9) | S | A2 | hearing page |
| B7 | Chamber Today (3.1.1) | S | A3, A5, A6 | `app/kncci/home/page.tsx` |
| B8 | Reports: bands, industry readings, print layout (4.12) | S | A2, A3 | `app/kncci/reports/page.tsx`, `components/brief.tsx` |
| **Phase C — the rest of the desks, on the small seed** | | | | |
| C1 | Chamber Members and member file, through `SeedRepo` with pagination | S + S | A7 | `app/kncci/members/**` |
| C2 | Chamber Counterparties, Introductions, Verification, Governance | S each | A5, A6, A7 | `app/kncci/*/page.tsx` |
| C3 | Chamber Events: selector, dot strip, floor plan, same-business comparison, floors awaiting counts | S | A6 | `app/kncci/events/page.tsx` |
| C4 | `BusinessFilePreview`, then member Preview (3.2.6) | M + S | A7 | `components/business-file.tsx`, `app/member/preview/page.tsx` |
| C5 | The other member pages: Today, Introductions, Profile tabs, Offerings, Demand, Peers, Events, Voice | S each | A4–A6 | `app/member/**` |
| C6 | Market pages: Discover, Assistant, Requirements, Mentorship, Introductions, Floor, business file | S each | A3, A5, A6, C4 | `app/market/**` |
| C7 | Public: home pulse, About map, Directory, business Place | S each | A3, A6, A7 | `app/page.tsx`, `app/about/page.tsx`, `app/directory/page.tsx`, `app/business/[id]/page.tsx` |
| **Phase D — the national floor** | | | | |
| D1 | The generator, with guards G1–G13; `floor.story.test.ts` at scale 0.05 | L | Phase C | `scripts/floor/*` |
| D2 | Static floor files, worker, `StaticRepo`, IndexedDB cache, changes and deltas; the delta, projection and contract tests | L | A7, D1 | `lib/floor/*`, `public/floor/` |
| D3 | `HearingRound` and the round filter; the movement line in Briefing and Reports | M | D1, B1 | `lib/types.ts`, hearing, reports |
| D4 | Ward gazetteer and sub-county map in Place | M | D1 | `scripts/floor/gazetteer.ts`, `public/data/` |
| D5 | Trade snapshot on Hearing Market and in the Counterparties drawer | M | — | `scripts/floor/trade.ts` |
| D6 | Performance pass against 7.8, and the presenter checklist | S | D2 | — |

### 8.2 Start here on Monday

1. Export the three place-test constants. Write `lib/risk.ts` and `risk.test.ts`. Assert the banded seed table in 4.2.3 and the parity with `placeTest`.
2. Add the risk mode, the hatch and `BandLegend` to `KenyaMap`. Switch Chamber Today's map and Hearing Place's map to bands.
3. Rebuild Hearing Industry and Market around `industryRows` and `marketRows` in the shared `Matrix`. The Europe and Gulf sentences become generated callouts above the matrix.
4. Write `assembleBriefing` and replace the three frozen Briefing labels.
5. Add `EmptyShell` and `StatCard`'s `context` prop. Fix the zero states on both Introductions pages and on member Voice → Briefings.
6. Build `BusinessFilePreview` and render it on member Preview's buyer and after-introduction tabs.
7. Introduce `FloorRepo` with `SeedRepo`. Paginate Chamber Members and the public Directory through it.
8. Start `scripts/floor/` with guards G1–G6 at scale 0.05, so the story is protected before the floor grows.

### 8.3 What this blueprint deliberately does not do

- It does not rename, reorder, merge, split or remove any navigation item or nested tab.
- It adds no route.
- It adds no cart, checkout or negotiation thread. The Floor's stands-to-visit list is a printable list, not a basket.
- It adds no chart library.
- It hardcodes no hearing result. Bands, shares, scores, coverage and map colours all come from records. The story guards constrain how sample records are drawn and never touch `lib/`.
- It puts no voice on a public or party page. Logistics flags are county labels, not speech.
- It writes "sample", "fictional", "demo", "reset" or "for the presentation" on no screen.

