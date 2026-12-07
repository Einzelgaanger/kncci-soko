# Soko — full product brief and review brief for Claude

This file is the whole assignment. Read it from the top. Part A is the job. Parts B through E are the product as it actually runs: pages, controls, rules, and the gaps already visible. Part F is the model, the records, and the jobs that stop. Part G is the speech in the members’ own words, who may see each field, and the components a design change has to reuse. Do not invent a different product and then review that. Do not review from the screen map alone. A chart of issue codes, drawn without the sentences in Part G, will miss what the hearing is about.

The people, businesses, buyers, and voice notes in the seed are **fictional sample data**. The institution copy about the Kenya National Chamber of Commerce and Industry (address, mission, membership, county chapters) is meant to be the real public institution. Soko is a presentable marketplace prototype: the chrome should feel like a product, and only the records are sample.

---

# Part A — Master prompt

You are four reviewers at once, and you must not let any one of them flatten the others.

1. **Senior software engineer.** Assess architecture, data integrity, access control, what is computed versus stored, what will break if the seed changes, client-only persistence, and what a real deployment would have to add. Name files and functions. Do not propose a rewrite that throws away `lib/hearing.ts`, `lib/match.ts`, `lib/atlas.ts`, `lib/placement.ts`, or `lib/access.ts`. Those functions are the product’s counting rules. New analysis should call them or sit beside them.

2. **Top UI/UX designer.** The visual language is already chosen: forest `#0E1F1A`, lime `#D3F36B`, gold `#F0C419` only for waiting or attention, Plus Jakarta Sans in the desks, Space Grotesk and Inter on the public site, dense operational panels, no glassmorphism, no purple SaaS, no cream-and-serif editorial kit. Judge hierarchy, density, whether a president can see a pattern in one glance, whether a member on a phone can complete the one action that matters, and where the hearing desk still looks like a different product from the rest of the portal. Propose specific layout, type, and component changes. Do not restyle the product into a new brand.

3. **Top analyst.** For each role, list the decisions that person is supposed to make, the data points required to make them, which of those points the seed already stores, which are computed, which are shown, and which are missing. Missing means either not collected or collected but not visualised. Be concrete: field name, where it would live on which page, and what sentence or chart it would support. Do not ask for vanity charts. Every visualisation must answer a decision.

4. **Product designer.** For each person (member, buyer, investor, partner, national secretariat, county officer, and the anonymous public visitor), say whether the current desks are actually the best product for that job, where the roles fail to meet, and what the smallest change is that would make an introduction, a document, a voice section, and a map agree with each other. The product promise is: a member publishes, a buyer searches, the Chamber introduces, the deal continues off the platform, and the Chamber can hear a pattern in what members said. Judge the product against that promise, not against a generic marketplace with a cart.

## What you must return

Write **one markdown blueprint**, as long as it needs to be. Do not shorten it to a summary. Save it, in your reply, as a single document titled **Soko blueprint**. A later engineer will implement from it, so every recommendation must be buildable.

Use this structure, and do not stop early:

1. **Verdict.** In one page: does this solve the problem for each person, and where the three sides fail to sync.
2. **Engineering assessment.** What is sound, what is demo-only, what is a defect. Include security. Separate “acceptable in this prototype” from “must exist before real members use it”.
3. **Data we do not collect, and data we collect but do not show.** A table: decision, role, field or event, status (missing / stored / computed / shown), where it should appear.
4. **Visual and analytical changes, role by role, page by page.** For every existing route, say keep, change, or add. For each change: what the person sees, which live function or new field feeds it, and why it is better than what is there. Include new charts, matrices, maps, and timelines only when they earn a decision.
5. **External services worth using.** The map is the example, not the end of the list. We replaced a drawn blob with Leaflet, Esri World Street Map tiles (no API key), and geoBoundaries Kenya ADM1 polygons. Consider, and accept or reject with a reason: geocoding of localities, routing or drive-time to a fair, cold-chain or road layers, weather or season, trade statistics, certificate registries, translation, speech-to-text, satellite or land use, identity or business-registry lookup, notification (SMS, WhatsApp, email), and any Kenyan or East African source that fits this Chamber. For each accepted service: which page, what it answers, whether it needs a key, and what fails closed if the service is down. Do not add a service that puts private contacts on a public page.
6. **Security and trust.** Session, role separation, county masking, consent flags, document files, the contact form, localStorage, and what an officer must never see. Propose the control, not a slogan.
7. **Satisfaction, per person.** The one job of each desk, the friction, and the change that would make that person trust the next step.
8. **Sequence.** A build order: what to do first because other pages depend on it. Mark each item S (small, one page), M (a shared component or a new field used in several desks), or L (a new service or a new object in the model).

Rules for your blueprint:

- Do not hardcode hearing results. Shares, scores, coverage, and map colours must keep coming from the records. If you name an example number, label it as a seed example, not as a constant to paste into the UI.
- Do not put a cart, a checkout, a price-as-purchase, or an in-app negotiation thread into the product. After introduction, the parties continue off the platform.
- Do not put “reset demo”, “fictional”, “sample”, or “for the presentation” on a live screen. The seed may stay fictional. The chrome is the product.
- Gold is pending or attention. Lime is selection and success-soft. Forest is structure and primary actions. Do not use gold as the active navigation colour.
- A county officer sees speaker names only inside their own county. Other counties stay counts. Call out every screen that currently violates that, and every screen that correctly follows it.
- Voice (quotes, recordings, complaints) never appears on the public directory or on a buyer’s view of a business.
- The brand mark is Soko’s stall roof, not another product’s monogram. Do not propose replacing it.
- Prefer fixing a page that already exists over adding a new route. Propose a new route only when the job cannot live on the current one.
- When two roles look at the same introduction, say what each is allowed to see at each status, and whether the current screens agree.

You may be as long as the work requires. A short memo is a failed review.

---

# Part B — The product

## B1. What Soko is

Soko is the public floor and the working desks of the Kenya National Chamber of Commerce and Industry.

A member publishes a business: product, monthly volume, place, and the status of each document. A buyer, investor, or partner searches that published file. They cannot see the phone number or the email. They ask the Chamber for an introduction. The Chamber reviews the request. The member accepts. Only then do the two sides see each other’s contacts, and the commercial conversation continues in their own channels. The site does not take an order, hold a price, or host the negotiation.

Beside that marketplace, the Chamber hears members. A voice note, given with consent, is cut into sections: identity, fact, complaint, or ask. Each section carries an industry, a place, sometimes a market, sometimes an issue. Officers count those sections so that a roads problem shared across industries in one county is not mixed up with a certificate problem inside one trade.

The promise, in the product’s own words: the fair ends, and the introduction should not.

## B2. Who it is for

| Person | Role id | What they are trying to do |
| --- | --- | --- |
| Public visitor | none | Find a published Kenyan business and understand that contact goes through the Chamber. |
| Amina Hassan, Mutua Ndeti, Jane Mwende, Isiolo Drylands | `member` | Publish a true file, see demand without giving away the buyer’s name, accept or refuse an introduction, and speak to the Chamber. |
| Elena Vogt (Nordic Pantry), Yusuf Al-Farsi (Gulf Fresh) | `buyer` | Search, understand why a business is or is not a fit, and ask the Chamber to introduce them. |
| Wanjiku Mwangi (East Africa Growth Fund) | `investor` | See who is raising, on what instrument, and ask for an introduction. She uses the same market desk as buyers, plus an investment tab. |
| Peter Njoroge (Enterprise Guild) | `partner` | Find businesses that asked for a mentor and offer help through the Chamber. Same market desk, plus mentorship. |
| National secretariat | `kncci_national` | See the whole floor: supply, demand, introductions, documents, consent, and what members said, including names. |
| Machakos county officer | `kncci_county`, `county: machakos` | The same desk as the secretariat, but speaker names from outside Machakos must collapse to counts. |

Sign-in is a role chooser, not a password. One click enters Investor or Partner, because each role has one person. Member, Buyer, and Chamber open a second compact list. There is no email field and no password field.

Accounts in the seed, for anyone walking the prototype:

| Chooser label | User id | Lands on |
| --- | --- | --- |
| Amina Hassan · Savanna Gold | `u-amina` | `/member/home` |
| Mutua Ndeti · Kitui Blossom | `u-mutua` | `/member/home` |
| Jane Mwende · Mwala Hives | `u-jane` | `/member/home` |
| Isiolo Drylands · Honey | `u-isiolo` | `/member/home` |
| Elena Vogt · Nordic Pantry | `u-elena` | `/market/discover` |
| Yusuf Al-Farsi · Gulf Fresh | `u-yusuf` | `/market/discover` |
| Wanjiku Mwangi | `u-wanjiku` | `/market/discover` |
| Peter Njoroge | `u-peter` | `/market/discover` |
| National secretariat | `u-kncci` | `/kncci/home` |
| Machakos chapter | `u-machakos` | `/kncci/home` |

## B3. The story the seed is built to tell

These are sample records, not constants to hardcode into the interface. They exist so a presenter can walk one true path.

- **Savanna Gold** (Amina, Wamunyu, Machakos). About 1,020 kg of honey a month. KEBS and HACCP verified. Organic in progress. Fairtrade not started. She speaks about roads and about certificates. A buyer asking for organic Fairtrade honey should see her as a partial fit, not a finished export file.
- **Kitui Blossom** (Mutua). About 1,580 kg. Organic and Fairtrade verified. On a 2,000 kg organic Fairtrade ask she ranks first.
- **Isiolo Drylands.** About 280 kg. Flagged `mentoring_route`. Export introduction is closed until the Chamber finishes supporting them. Peter, the partner, is the person who can offer that mentorship.
- **Jane / Mwala Hives.** The profile says livestock. The note says bees. That is the open disagreement (`DIS-1`). Confirming the speech sets the sector to honey. Keeping the form confirms the profile.
- **Elena / Nordic Pantry.** Requirement `R-ELENA`: about 2,000 kg a month of organic, Fairtrade honey for Sweden, year-round, `showAnonymised: true`. Members may see the ask as “Northern Europe food importer”, not as Elena, until an introduction is made.
- **Yusuf / Gulf Fresh.** Requirement `R-YUSUF`: fisheries, about 5,000 kg, and cold chain matters. Kisumu speakers who name refrigeration also name the Gulf.
- **Uhuru Gardens**, 7–9 October 2026, status past. Stands have a three-day contact count and a distance band (near, middle, far). The product is explicit that mixing placement, readiness, and sector does **not** prove that a stand near the entrance is a better business. The exact sentence that must stay on the Chamber events page is: “Nine stands. Placement, readiness and sector are mixed together here. This does not show that entrance stands are better businesses.”
- **Mombasa Trade Week**, 18–20 November 2026, upcoming. Stands exist. Contact counts do not, because the floor has not closed.
- The hearing’s place test, applied to the notes, is built so Baringo roads and Kisumu refrigeration can qualify as place problems, while Machakos honey roads do not, because they do not cross industries. Do not freeze those fractions in the UI. `hearingReport` computes them.

Published businesses in the seed cover honey, dairy, horticulture, fisheries, cereals, coffee, nuts, spices, livestock, textiles, packaging, and leather. Not every sector has volume. The registry counts whatever is published at the moment the page opens.

`introRequests` starts empty. Introductions appear only after someone asks.

## B4. How the pieces sync

This is the object the four reviewers should keep in mind.

```
Public visitor
  reads a published Member (offer, documents as status, place, events)
  never reads contact, voice, score, or the buyer’s name

Member
  edits document status
  sees anonymised Requirement if showAnonymised and the product family matches
  sees their own Recording and Sections
  accepts an IntroRequest when status is awaiting_member

Buyer / investor / partner
  reads the same published Member, plus a score against their Requirement
  still does not read contact or voice
  creates an IntroRequest (purpose buy, invest, partner, or mentor)

Chamber
  sees both sides, the score, the speech, the consent, and the map
  advances IntroRequest one step at a time
  cannot move a mentoring-route member, or a member with no verified document, to awaiting_member
  cannot mark "introduced" in the UI until every named member has accepted
  after introduced / continuing / closed, both sides may see contact
```

Statuses, in order: `requested` → `reviewing` → `awaiting_member` → `introduced` → `continuing` → `closed`. `held` exists on the type and is not in that forward list.

Document statuses: `verified`, `submitted`, `in_progress`, `not_started`, `missing`, `expired`. Only `verified` counts as held for scoring and for readiness.

## B5. Counting rules the UI must not replace

These live in code. A blueprint may add a view of them. It should not replace the rule with a new silent formula.

**Readiness** (`readinessStage` in `lib/match.ts`):

- Stage 0: no document is verified.
- Stage 2: HACCP is verified, and the member either targets a market other than domestic or has export experience.
- Stage 1: everything else.
- `gated`: stage 0, or `kncciFlag === "mentoring_route"`. A gated business can be scored and shown, and cannot be introduced for export.

**Score** (`scoreBusiness`), only if the sector or a product name matches the requirement family. Otherwise the score is 0 and the reason is “Different product family.”

- 20 points for the family match.
- Up to 40 points from certificates: verified = 1, submitted = 0.5, in progress = 0.25, anything else = 0, averaged across the certificates the requirement names.
- Up to 20 points for volume: `min(1, offered / asked) * 20`. Offered volume is the first product’s `monthlyVolume`, not the sum. Some screens sum every product. That difference is real and should be reviewed.
- 5 if `verified` is true.
- 5 if readiness is stage 2.
- 10 if the sector is honey, or if the requirement is year-round and the product lists at least 6 season months.
- Reasons are sentences. The UI is supposed to show them, not only the number.

**Coverage** (`coverage`): among ranked, ungated businesses, strict keeps only those with every named certificate verified. Relaxed keeps the ranked list. Each line adds volume until the ask is met, then stops. The function also returns a sentence. Mentorship-gated businesses are off both bars.

**Place test** (`placeTest`): an issue is a place problem in a county only when at least 3 speakers name it, across at least 2 industries, and those speakers are at least half of everyone heard in that county. A complaint counts once per speaker.

**Hearing report** (`hearingReport`) returns sets and fractions for honey speakers, Machakos roads, honey roads, certificate-or-export complaints among honey speakers, Europe-facing honey, Europe-facing honey that also has that certificate complaint, Baringo roads and the industries inside them, Kabarnet roads, Kisumu refrigeration, which of those also name the Gulf, national roads, domestic speakers, domestic speakers who also name roads, and the section count. Fractions expose `.n`, `.N`, `.label`, and the speaker ids.

**Atlas** (`lib/atlas.ts`): issue index, county-by-issue rows, industry-by-issue, market-by-issue, locality-by-issue inside one county, place readings with the three rules marked met or open, and corpus shape (sections and speakers by type: identity, fact, complaint, ask).

**Placement** (`placementMeans`): for one event, mean three-day contacts in the near, middle, and far bands. The banner sentence above is part of the product, not a caption that can be softened.

**Access** (`lib/access.ts`):

- `partyLabel`: “{region} food {orgType}” for a buyer, so Elena is “Northern Europe food importer” until the introduction is open.
- Contact is visible only when intro status is `introduced`, `continuing`, or `closed`.
- `canAdvance` blocks `awaiting_member` when the member is on the mentoring route or has no verified document.

**County mask:** `speakerName` in `lib/read.ts`, and the same check copied in the hearing page and in `AtlasView`. If the signed-in user is `kncci_county` and the speaker’s county is not `user.county`, the name becomes “a speaker in another county”. This is applied on the hearing page, the reports atlas, the member file’s speech list, the verification quotes, and the governance recording table. It is **not** applied to the member registry, which lists business names in every county. Whether that is correct is a product question: published business names are on the public directory anyway. Speaker names inside a complaint are not.

## B6. What is stored, and what is only in the browser

There is no backend. `lib/store.tsx` loads `docs/soko-seed.json` into React state. After hydration it writes the whole state to `localStorage` key `soko:v1`. The signed-in user id is `localStorage` key `soko:session`. Any person at the computer can open the chooser and become the secretariat. `resetDemo()` still exists in the store and is not shown in the interface. Do not put it back on the screen.

Actions the store actually performs:

| Action | What it changes |
| --- | --- |
| `signIn(userId)` | Session only. |
| `signOut()` | Clears the session. |
| `setDocument` | One document’s status, and a file name if provided. The “file” is a string, not an upload. |
| `revealRecording` | Sets that recording’s status to `cut`. |
| `correctSection` | Stores the previous issue on `correctedFrom`, then sets the new issue and forces type `complaint`. The hearing UI does not currently expose a control that calls this. |
| `confirmIdentity(memberId, "bees")` | Sets sector to honey, stores the choice, marks the open disagreement confirmed. |
| `confirmIdentity(memberId, "profile")` | Stores the choice and confirms the disagreement without changing sector. |
| `requestIntro` | Pushes an introduction at `requested`, with a history line, and logs an `interest_signal`. |
| `advanceIntro` | Moves one step forward, or returns the mentorship sentence and does not move. |
| `acceptIntro` | Sets `memberAccepted[currentMember]` true. It does not itself change status. |
| `saveBriefing` | Appends a briefing (title, filter, lines, time). |
| `log` | Appends a usage event. Kinds used in the UI include search, view business, shortlist add, coverage viewed, document status viewed. |

Usage events and briefings start empty and grow only in that browser.

## B7. Stack and shape of the repository

- Next.js 15.5 App Router, React 19, TypeScript, Tailwind v4.
- Path alias `@/*`.
- Fonts, loaded in `app/layout.tsx`: Inter, Plus Jakarta Sans, Space Grotesk, IBM Plex Mono.
- Public marketing chrome: `components/site.tsx` (nav, footer, photo hero), `components/how-steps.tsx`, `components/stepper.tsx`, `app/marketing.css`.
- Desk chrome: `components/chrome.tsx` (`Desk`, sidebar, mobile tab bar, status chips, underline-style tabs via `?tab=`). Layouts: `app/member/layout.tsx`, `app/market/layout.tsx`, `app/kncci/layout.tsx`.
- Desk visual system: `app/brand.css`, `components/portal.tsx` (`PageHeader`, `StatCard`, `PortalSection`).
- Map: `components/kenya-map.tsx` and `components/kenya-map-canvas.tsx`. Leaflet. Tiles from Esri World Street Map. Polygons from `public/data/kenya-counties.geojson` (geoBoundaries Kenya ADM1, simplified, CC BY 4.0). Colours are data: gold if that county fails the place test as a place problem, forest if it has speakers, lime if it only has published businesses, pale if it has neither. The gazetteer has **no coordinates**. Bubbles are not used. The polygon is the county.
- Lenis smooth scroll is mounted globally. The sign-in page locks document overflow while it is open and restores it on leave, because Lenis otherwise lets that screen scroll.
- Tests that encode the counting rules: `lib/__tests__/accept.test.ts`. A later implementation must keep them passing against the unmodified seed.
- Production is `npm run build` then `npm start`. The dev server is not required to present it.

There is no authentication provider, no database, no email transport, no file storage, and no role check on the server. Desk layouts redirect to `/signin` in the browser if the session role is not allowed. A determined person can read `localStorage` or the seed JSON. Say so in the security section. Do not pretend the prototype is a secured production system, and do not ignore the gap.

## B8. Design language

Two surfaces. Do not mix their density.

**Public site.** Full-bleed photography of Kenyan trade, honey, and fairs (`public/images/hero-floor.jpg`, `auth-floor.jpg`, ribbon images). A 105-degree forest shade so type sits on the left. Bottom-aligned hero: kicker, one headline, one supporting sentence, one group of buttons. No cards on the hero. Sticky nav, about 84px, transparent over the hero and fading to white across the first 180px of scroll. Links: How it works, Who, Directory, Contact, and Sign in. Mobile: a menu button opening a full-screen sheet. Buttons are pills. Lime pill on the photo, forest pill for the main sign-in. Footer repeats the real national office line: Telkom Plaza–Orange House, 2nd Floor, Ralph Bunche Road, Nairobi, P.O. Box 47024-00100, +254 20 392 7000, info@kenyachamber.or.ke, and a link to kenyachamber.or.ke.

**Desks.** Ambient green-gray canvas `#EEF2EE`. Forest sidebar, active item a solid lime block with forest text, not an underline. White content sheet. Page title is a flat forest bar with a 4×16px lime tick, white title, muted subtitle. Stat cards have a 2px left bar, no drop shadow. Sections have a `#F7FAF6` head. Tables are dense, 13px and smaller, monospace for ids and counts. Primary actions are forest pills (`btn-pill`) or the same forest button. Status chips: verified / introduced / continuing in a green “lake” chip, in-progress and waiting in amber, missing and not-started in clay. The hearing and reports pages still use an older, larger display style (`kicker`, `figure`, big matrices) and do not yet share the compact page-hero used on the newer desks. That inconsistency is in scope for the design review.

Motion is small: page fade, button press scale, hero Ken Burns. Reduced motion should be respected. It is not consistently audited.

The mark is a stall roof in a forest tile, drawn in `components/mark.tsx`. It is not a letter U.

## B9. Public website, page by page

### Home — `/`

Nav as above. Skip link “Skip to main content”.

Hero. Kicker “KNCCI · Soko”. Title “Meet a Kenyan business.” Sub: Soko is the Chamber’s public floor; a member publishes; a buyer or investor searches; the Chamber introduces; the deal continues in the parties’ own channels.

Buttons:

- “See the directory” → `/directory`.
- “How it works” → `#steps` on the same page.

Then a two-column band, “Why this floor exists”, headline “The fair ends. The introduction should not.” Body explains that a card from a fair disappears, and that phone and email stay with the Chamber. No buttons.

Then “The institution behind the floor”, four cards, no buttons:

- National office and 47 county chapters, with the Telkom Plaza address.
- Trade missions and buyer meetings.
- Export documents and market information.
- What Soko adds: directory, Chamber-controlled introduction, hearing counted by industry, place, and market.

Then “How an introduction is made”, four static steps: Publish, Search, Introduce, Hear. No buttons. The stepper is not interactive.

Then “Who uses Soko”, three photo ribbons:

- Members → `/about#members`, “What a member publishes”.
- Buyers → `/directory`, “Browse published businesses”.
- Chamber → `/about#chamber`, “What the Chamber hears”.

Closing band “Request an introduction.” Buttons: “Sign in” → `/signin`, “Directory” → `/directory`.

Footer as in B8.

### About — `/about`

Hero “The Chamber’s public floor for Kenyan business.” Buttons: “The Chamber” → `#institution`, “The three desks” → `#members`.

Institution section: KNCCI as a membership body, not-for-profit company limited by guarantee, micro through large enterprises, national office plus 47 counties after the 2010 Constitution. Four fact cards: what the Chamber already does, the office contacts (including membership@kenyachamber.or.ke), what Soko is for, what Soko does not do (no payment, no cart, no negotiation).

Three further bands, members, buyers, chamber, with links back into the directory or sign-in. Read `app/about/page.tsx` for the exact sentences. One line states the county rule in public: a county officer sees their own county in full, and other counties as counts rather than named speakers.

### Directory — `/directory`

Hero “Published Kenyan businesses.” Button “Search the list” scrolls to `#list`.

Controls:

- Search input. Filters published, non-held members by name, sector, or place name. Placeholder “Name, sector, or place”.
- Sector pills. “All”, then one pill per sector present on a published member. `aria-pressed` marks the active pill.

Each row: business name, locality and county, monthly volume of the first product that has volume (or the sector name if none), and a link “Open the file” to `/business/{id}`. The whole row is clickable via an overlay on that link. Empty state: “No published business matches that search.”

Held or unpublished members never appear. There is no sort, no certificate filter, no county filter separate from text search, and no volume filter.

### Public business file — `/business/[id]`

If the id is missing, unpublished, or held: “That business is not on the public marketplace.” Breadcrumb back to directory. No other data.

If published:

- Breadcrumb Home / Directory / name.
- Link “All businesses” → `/directory`.
- Sector as an eyebrow, name, place, approximate monthly kilograms.
- A paragraph that this is the public file and that introduction is the only way to get the phone and email.
- Tabs, via `?tab=`: Offer, Documents, Place, Events.

Offer: each product’s name, minimum quantity, monthly volume.

Documents: type and a status chip. No file, no expiry, no issuer.

Place: one line, locality and county. No map.

Events: event name, hall, and distance band (“near of the entrance” is the current grammar). Contact counts are not shown here. Whether a public page should show hall and distance is a product question.

There is no “request introduction” button on the public file. The visitor is told to sign in as a buyer.

### Contact — `/contact`

Hero. Button “Write a note” scrolls to the form.

Form fields: Name (required), Work email (required), Note (required, placeholder asks for the business, the place, and the introduction). Submit button. On submit the page sets local state and shows “Received. The Chamber will reply to that email.” **Nothing is sent.** No record is written into the store. The office address and phone sit beside the form.

### Sign in — `/signin`

Fixed to the viewport. It must not scroll the document. Photo plus forest shade. Left column, hidden on small screens: mark, “Open a desk”, headline “Choose who you are on this floor.”, one sentence on the three sides. Right card, white, about 380px wide.

Buttons on the first step: Member 4, Buyer 2, Investor, Partner, Chamber 2. Investor and Partner call `signIn` immediately. The others set the role and replace the list with people. A “Roles” button returns to the first step. Choosing a person calls `signIn` and `router.push(homeFor(role))`.

Also on the page: logo link home, and a Home link. No password, no error state other than a missing user id, which simply does nothing.

---

# Part C — Desks

Shared chrome on every authenticated page:

- Skip link.
- Sidebar: Soko mark linking to `/`, the person’s name and organisation split from `user.label` on ` · `, every nav item, Sign out. Sign out clears the session and returns to `/signin`. Active route is the lime block. There is no notification bell and no settings page.
- Below the `lg` breakpoint the sidebar hides. A bottom bar shows the first four nav items plus More, which opens the rest. Labels are text, not icons.
- If the session is missing or the role is outside `allow`, the layout says “Sign in to open this desk.” and redirects to `/signin`.
- Stat cards that have an `href` are links. They are not buttons with a separate action.

## C1. Member desk

Nav, in order: Today `/member/home`, Profile `/member/profile`, Preview `/member/preview`, Offerings `/member/offerings`, Demand `/member/demand`, Peers `/member/peers`, Events `/member/events`, Introductions `/member/introductions`, Voice `/member/voice`.

The mobile bar shows Today, Profile, Preview, Offerings, then More for the rest.

### Today — `/member/home`

Header: the business name, and a sentence that buyers read the file and contact opens only after introduction.

Stat cards, each a link:

- Monthly volume → Offerings. Sum of product volumes, unlike the match function, which uses the first product only.
- Introductions waiting → Introductions. Count of this member’s intros in `awaiting_member`.
- Documents verified → Profile licences tab. `verified / total`.
- Peers in county → Peers.

If an open disagreement exists, a callout links to Voice → sections. The wording is generic (“the note and the form disagree”), not only the bees case.

Then:

- “Your file against the sector”: share of published volume in the same sector, count of published businesses in it, markets named on the file, and a chip per document.
- “Demand you can see”: active requirements whose family matches the sector. Volume, certificates, market. No organisation name. No score on this particular block (the score is on Demand).
- “Introductions”: list, or “No buyer has asked for you yet.”

No buttons other than the links.

### Profile — `/member/profile`

Stats: volume, documents, readiness label, section count (links to Voice).

Tabs via `?tab=`: Identity, Place, Products, Licences, Markets, Investment, Voice.

- Identity: record id, contact (the member sees their own), sector, published / held.
- Place: gazetteer path (locality · sub-county · county) and place id.
- Products: table of name, kg, minimum, season months.
- Licences: each document, a status chip, and a `<select>` of verified / submitted / in progress / not started / missing. Changing it calls `setDocument`. If the new status is `in_progress`, the file name stored is the literal string `scan.jpg`. There is no file picker. `expired` is a real status in the type and is not in this dropdown.
- Markets: target markets and export experience. Read only.
- Investment: instrument, band, stage, use of funds, or “Not raising”. Read only. The member cannot edit the thesis.
- Voice: counts of sections by type (identity, fact, complaint, ask). Quotes are not printed here. A line says complaints stay with the Chamber.

### Preview — `/member/preview`

Purpose: show the member what a stranger, a signed-in buyer, and an introduced party see, plus where they rank.

Tabs: Public, Signed-in buyer, After introduction, Fit check.

- Public: name, sector, volume, verified-document count, and a line that contact, voice, and the buyer’s name are hidden.
- Signed-in buyer: one sentence. A buyer sees the offer plus a fit score, still not contact or the recording.
- After introduction: the member’s own contact is named as the line that opens.
- Fit check: finds the first **active** requirement whose `productFamily` equals the member’s sector. Shows the anonymised party label, the volume, rank among `rankFor`, and a table of up to 8 businesses. Other businesses are labelled “Another published business”, not by name. The member’s own row is named. Reasons for the member’s own score are listed. If no requirement matches, “No active requirement in your sector.”

There is no control that changes data.

### Offerings — `/member/offerings`

Stats: own volume (sum), published sector volume, share as a percent, product count.

Table: product, kg, share of the member’s own total, minimum, season months. Read only.

### Demand — `/member/demand`

Stats: count of visible asks, own volume, best score, and whether any of those fits is gated.

Visible means `showAnonymised`, `status === active`, and `productFamily === member.sector`. A requirement that uses a different family string than the sector will not appear, even if a product name would have scored.

For each ask: anonymised party label as the title, the requirement text, asked volume, certificates, market, score, and “closed” if gated. A one-column table lists every reason sentence from `scoreBusiness`. No button to accept anything. Acceptance lives on Introductions, and only after the Chamber has moved the request.

### Peers — `/member/peers`

Peers are other **published** members in the same sector or the same county.

Stats: peer count, same sector, same county, how many are `aggregationOpen`.

Table: name, whether the link is sector, county, or both, place path, kg, difference versus the member, verified docs, readiness stage, and notes (aggregate, seeking a mentor). Read only. Rows do not link to a public file.

### Events — `/member/events`

Stats: stand count, how many have a three-day contact count, the sum of those contacts, how many stands have no count yet.

Table: event name, dates, hall, distance band, the member’s contacts, the mean of that band on that event (from `placementMeans`, which includes this stand), and how many stands are in the band. Read only. The “entrance is not quality” warning is on the Chamber events page, not here.

### Introductions — `/member/introductions`

Stats: how many name this member, how many are `awaiting_member` and not yet accepted by this member, how many have contact open, how many are closed.

For each: the party is `partyLabel` until status is introduced, continuing, or closed; then the person’s name and organisation. A four-step indicator: Requested, Reviewing, Awaiting member, Introduced. Continuing and closed both sit on the last step. Purpose, linked requirement volume if `requirementId` matches, the message, whether this member has accepted, and whether contact is open.

Button, only when status is `awaiting_member` and this member has not accepted: “Accept the introduction”. It calls `acceptIntro`. It does not advance the status. There is no decline button, no reason field, and no way to withdraw.

### Voice — `/member/voice`

Tabs: Record, My transcripts, My sections, Briefings.

Record:

- Three checkboxes. “KNCCI may transcribe this and use the aggregate.” (starts checked). “KNCCI may quote me by name.” (starts unchecked). “A clip may appear on my public profile.” (starts unchecked).
- Button “Submit note”. If the hearing checkbox is off, an error summary points at `#hearing-consent` and nothing is saved. If it is on, and this member has a recording with `simulated: true`, the page animates Received → Transcribed → Cut, then calls `revealRecording`, which only sets `recording.status = "cut"`. The quote and name consents are **not written** onto the recording. The sections already exist in the seed. This is a demonstration of the pipeline, not a capture of new speech.
- The steps component shows Consent, Received, Transcribed, Cut into sections.

Transcripts: only after the recording is revealed. Original quote (often Kiswahili) and English. No audio.

Sections: if an open disagreement exists, a box says the note says bees and the form says livestock. Buttons: “Bees” (`confirmIdentity(..., "bees")`) and “Keep the form” (`confirmIdentity(..., "profile")`). Then, if revealed, each section’s type, issue, market, English quote, and “Play {start}s–{end}s”, which reveals the original quote on the page. It does not play audio. If not revealed: “Submit a note to see it here.”

Briefings: one sentence. “Published county and industry briefings appear here without other members’ names.” The saved briefings from the Chamber are not listed.

## C2. Market desk (buyer, investor, partner)

Nav: Discover `/market/discover`, Assistant `/market/assistant`, Requirements `/market/requirements`, Introductions `/market/introductions`, Floor `/market/floor`, Mentorship `/market/mentorship`.

All three roles use this nav. The investor sees an extra tab on Discover. The partner is the person for whom Mentorship is the job. A buyer can also open Mentorship and press the offer button. There is no role guard inside the page.

### Discover — `/market/discover`

Header names the organisation and says an introduction goes through the Chamber and the conversation continues off the site.

Stats: published businesses, this party’s active asks (links to Requirements), counties with at least one published file (links to `?tab=map`), this party’s introductions (links to Introductions).

Tabs: Browse, Map, and, only if `party.type === "investor"`, Investment openings.

Browse:

- Search input. Filters the list by name or sector and logs `search` on every keystroke.
- A table of published volume by sector (business count and summed kg). The search does not filter this table.
- A list of published businesses: name, sector, locality, first product’s monthly kg. Each row links to `/market/business/{id}` and logs `view_business`.

Map: the Kenya component. Speakers are passed as 0. Member counts are published businesses in that county. Counties with none are omitted, so the map still draws all 47 polygons, and only counties with a file are listed in the key. Points have no `href`. Gold is unused on this map because `hot` is false. Pan and the Leaflet zoom buttons work. Scroll-wheel zoom is off so the page can still scroll.

Investment: members with `seekingInvestment` set. Link to the business file. Instrument, band, use of funds. No fit against the investor’s thesis. Wanjiku’s thesis (sectors, ticket, instruments) is stored on the counterparty and is not read on this tab.

### Assistant — `/market/assistant`

This is the explainable shortlist. It is also biased: the text box is seeded from `R-ELENA`, and `parseAsk` starts from that requirement and only overrides volume, unit scale, a small certificate list, honey-versus-fish family, and Europe-versus-the-base market. Yusuf does not land here on his fish requirement unless he types it. An investor has no thesis parser.

Tabs: Ask, Shortlist, Coverage, Compare.

Ask: a textarea “Requirement, in a sentence”. Button “Read the requirement” does not score by itself; it logs `search` and the other tabs already read the live text via `useMemo`. Submitting the form does not change tab.

Shortlist: top 3 of `rankFor` against the parsed requirement. Each row: score, rank and name, every reason, a link “Open the file”, and either a clay chip “Mentorship route. Export introduction is closed.” or a button “Shortlist” / “On the shortlist”. Shortlist calls `log("shortlist_add")`. It does not create an introduction yet.

Coverage: two figures, strict percent and relaxed percent, plus `coverage().sentence`. Button “Record that this coverage was read” logs `coverage_viewed` with requirement id `R-ELENA` even when the parsed text is about fish. That id is hardcoded on the log and on the later introduction.

Compare: if fewer than two businesses are shortlisted, “Shortlist two businesses first.” Otherwise a table: name, score, first product’s kg, stage, open or closed gate, and each certificate named on the parsed ask with the status on that file.

When at least one business is shortlisted and the user has a `counterpartyId`, a button requests introduction through the Chamber. It sorts the shortlist by score. It always creates one intro for the top member alone, purpose `buy`, `requirementId: "R-ELENA"`, message equal to the textarea. If two or more are picked, it also creates a second intro whose `memberIds` are the whole set, with an aggregation sentence. Purpose is always `buy`, even for the investor and the partner. There is no confirm step.

### Business file, signed in — `/market/business/[id]`

Header, place path, and a reminder that contact is hidden until introduction.

Stats: summed volume, verified documents, readiness stage (gold and “Export introduction closed” when gated), and a fit score.

The fit requirement is this user’s first active requirement, otherwise `R-ELENA`. `scoreBusiness` returns 0 with “Different product family” when the sector does not match, and the stat shows an em dash when score is 0. So a fish file opened by Elena shows no fit number rather than a reasoned mismatch. Worth reviewing.

Tabs: Offer, Documents, Place, Fit, Events.

- Offer: product table, kg, minimum, season.
- Documents: type, expiry if any, status chip. Hovering a row logs `doc_status_viewed`.
- Place: path and target markets. No map pin.
- Fit: the score and the reason list, or the mentorship sentence on a gold wash if gated.
- Events: event, hall, distance, contact count if the floor has closed. A line repeats that contact stays hidden.

No shortlist button on this page. The person goes back to the assistant to ask.

### Requirements — `/market/requirements`

Stats: asks on this desk, how many are active, published count (links to Discover), and a card “Ask” linking to the assistant.

One section per requirement belonging to this counterparty, including paused or closed if any exist. Props: strict coverage, relaxed coverage, how many businesses scored above 0, whether `needsColdChain` is set. The coverage sentence. A table of up to 8 ranked businesses: rank, name linking to the market file, score, stage, open or closed, and the reason sentences joined.

No button to edit the requirement, pause it, or turn it into an introduction. Creation happens only through the assistant, and only as an introduction, not as a new Requirement object. The Requirement rows in the seed are not updated when someone types a new sentence.

### Introductions — `/market/introductions`

Stats: count, how many are introduced or continuing (“Contact open”), the rest (“Still with the Chamber”), and a link card to the assistant.

For each intro: id, status, purpose, message, linked requirement volume if the id matches, and a table of members with sector, whether that member has accepted, and contact or the word “Hidden”. A line after the table, when contact is open: “Continue directly. The Chamber keeps the status only.”

Empty: “None yet.” There is no cancel button.

### Floor — `/market/floor`

Every event that has at least one stand. Stats: events, stands, distinct halls, how many stands have a contact count.

Per event: a table of stand code, business (link), sector, hall, distance, summed kg, readiness stage, contacts or an em dash. No map of the hall. No filter. A buyer sees every exhibitor, not only their sector.

### Mentorship — `/market/mentorship`

Header uses the partner’s expertise and `hoursPerMonth` when the signed-in counterparty has them. A buyer without those fields gets a generic sentence.

Stats: members with `mentorshipSought`, members on `mentoring_route`, how many seekers are stage 0, hours on this desk’s file.

For each seeker: id, county, stage, mentoring flag, name, sector, kg, place path, and the list of documents that are not verified. Button “Offer mentorship through the Chamber” calls `requestIntro` with purpose `mentor`, that one member, and a message naming the unverified document types. It does not check that the user is a partner. It does not pass a `requirementId`.

## C3. Chamber desk (national secretariat and county officer)

Nav: Today `/kncci/home`, Members `/kncci/members`, Counterparties `/kncci/counterparties`, Introductions `/kncci/introductions`, Events `/kncci/events`, Hearing `/kncci/hearing`, Reports `/kncci/reports`, Verification `/kncci/verification`, Governance `/kncci/governance`.

Both roles see every item. The difference is the name mask described in B5, and only on the pages that call it.

### Today — `/kncci/home`

Header: “National secretariat”, even for the county officer. Subtitle about supply, demand, introductions, and what members said.

Stats:

- Published businesses → `/kncci/members`.
- Introductions waiting (requested, reviewing, or awaiting_member) and a detail of how many exist at all → Introductions. Gold.
- Speakers heard, from `report.nationalRoads.N`, and section count → Hearing.
- Open disagreements → Verification. Red if the tone is red.

“Counties on the floor”: the real map. A county is included if it has speakers or a published member. `hot` is true when `placeReadings` marks a place problem there. Link target for a county is `/kncci/hearing?tab=place`. The list beside the map shows speakers, then published count. Caption states the colour rule and the geoBoundaries / Esri attribution.

“What the floor named”: top 6 issues from `issueIndex`, each a bar of speaker share, linking to `/kncci/hearing?tab=industry`. Then three links that are live fractions, not typed numbers: Baringo roads (`report.baringoRoads.label`) to the place tab, Kisumu refrigeration (`report.kisumuCold.label`) to the place tab, and roads among every speaker (`report.nationalRoads.label`) to Reports.

“Published supply”: summed monthly kg by sector, bars.

“Demand against that supply”: each active requirement, the counterparty’s **organisation name** (the Chamber may see it), family, asked volume, and published volume in a sector whose name contains the family or the other way around. This match is string inclusion, not `scoreBusiness`.

“Introductions”: a pipeline row per status except held is included in the constant used on the page (requested through closed). Width is count over the busiest status. If none are waiting, “No introduction is waiting.”

“Place problems”: each `placeReadings` row that passed the place test, with the label and the industries, linking to the place tab.

### Members — `/kncci/members`

Stats: files on record, how many of the published are stage 2, mentoring-route count, open disagreements (link to Verification).

A matrix: each sector that has a published business, counts at stage 0, 1, and 2, and summed kg.

Search input. Filters name, sector, id, and place path. It does not log a usage event.

Table: name (link to `/kncci/members/{id}`), unpublished noted in the same cell, sector, place path, summed kg, verified/total documents, stage label including “mentoring” when flagged, speech-section count, record id. All members, not only published.

### Member file — `/kncci/members/[id]`

Stats: summed kg, stage label, verified documents, speech-section count (link to Hearing).

“Object”: id, **contact** (the Chamber sees it), markets, export experience, aggregation open or not, mentorship sought or not, investment instrument and band or “Not raising”, count of other members in the same county.

Documents table: type, chip, expiry, file name string.

Products table: name, kg, minimum, season months.

“Linked demand”: active requirements whose family equals the sector or is contained in a product name. Columns: organisation (link to the counterparties page, not to an anchor), ask, score, open or closed gate, reasons. This uses `scoreBusiness`.

“Speech behind the file”: every section for this speaker. Id, type, industry, confidence, start and end seconds, English quote, masked speaker name, place path, issue. County officers see the mask. National sees the name.

“Introductions and disagreements”: message and status, or “None linked.” Profile value versus speech value for disagreements. No advance button on this page.

If the id does not exist: “No member file.”

### Counterparties — `/kncci/counterparties`

Stats: parties, how many are `cleared`, active asks, introduction count (link), usage-event count.

One section per counterparty. Description line: person, country, type, cleared or not, and how many usage events belong to a user with that `counterpartyId`.

Props: region, organisation type, id, and if present the investment ticket and instruments, or expertise and hours per month.

For each of their requirements, any status: id, status, market, volume, the requirement text, strict and relaxed percents and volumes, the coverage sentence, and the top 5 ranked **published** businesses with rank, link to the Chamber member file, score, open or closed, reasons.

No button to clear a party, edit a thesis, or pause an ask.

### Introductions — `/kncci/introductions`

Stats for the first four statuses: requested, reviewing, awaiting_member, introduced.

If `advanceIntro` returns a string, it is shown in a callout. That string is the mentorship sentence from the store.

“Queue”: empty state “No introduction is on file.”

For each intro: id, status, purpose, organisation → member names, message, who has accepted, linked requirement volume, history as a single meta line, any `kncciNotes`. If `savanna-gold` is among the members, a sentence points at Hearing `?tab=beside-demand` (“Amina’s certificate span”). If any member fails `canAdvance` for `awaiting_member`, their names are listed in the mentoring warning.

Button “Mark {next status}” when `nextStatus` exists and, if the next status is `introduced`, only when every member has accepted. The button calls `advanceIntro`. There is no note field, no hold button, no reject button, and no way to add `kncciNotes` even though the field exists.

### Events — `/kncci/events`

This page is about **Uhuru Gardens 2026 only**. It does not list Mombasa. The market Floor page lists every event. That split is easy to miss.

Header uses the event name, formatted dates, venue, and a subtitle that placement is not quality.

The exact banner sentence in B3 is rendered in a callout. Do not rewrite it.

Three stat cards: mean contacts near, middle, and far, with the sum written as “a + b + c ÷ n stands”.

Then one table per band: business, sector, hall, three-day contacts, “Stage n”. Read only. No link to the member file.

### Hearing — `/kncci/hearing`

This page is the analyst’s desk and it does not use the compact page-hero. Title “What members said”. A line says every share is counted when you open the tab, and one complaint counts once per speaker.

Tabs: map, industry, place, market, sections, disagreements, beside demand, relations, movement, review, briefing.

A right-hand column, “Span”, shows the selected section’s masked speaker name, id, English quote, and Play, which reveals the original wording. Default selected span is `A3`.

Map tab: five county tiles only (Machakos, Kitui, Isiolo, Baringo, Kisumu), not all 47. Each tile shows the dominant issue, the fraction, and whether `placeTest` passes. Clicking a tile sets the county used on the place tab. Under the tiles, `AtlasView` with `focus="county"` shows the issue meters and the county-by-issue matrix, not the full report.

Industry tab: a button per industry found on sections. If the industry is honey, it prints honey speakers, honey roads, Machakos roads, and certificate-or-export complaints, each fraction as a button that expands the masked names. Buttons: “Play Amina’s road span” (selects `A3`), and a link to Verification. Any other industry prints only the speaker count.

Place tab: buttons for the same five county ids. Baringo, Kisumu, and Machakos have hand-written sentences that **call the live fractions**. Other counties say “Open the sections below.” Then a list of complaint sections in the selected county. Each row selects that span. Names are masked for the county officer.

Market tab: Europe, Gulf, Domestic. Europe uses `europeHoney` and `europeBlocked`. Gulf is one sentence about fish and refrigeration, not a fraction. Domestic uses `domestic` and `domesticRoads`.

Sections tab: every section. Button selects the span. Id, masked name, type, issue.

Disagreements tab: the same disagreement as Verification, with a “Confirm bees” button. There is no “keep the form” button here.

Beside demand: prose that names Elena, Kitui’s offered volume from `offeredVolume`, Savanna’s fact value on section `A2`, and Isiolo as a mentor case rather than a match. Button “Play the certificate span” selects `A4`. This tab uses names because it is the Chamber. A county officer still sees masked names only where `nameOf` is called. This prose types Elena’s name directly, so the mask does not apply to that sentence.

Relations: one sentence. Kabarnet Milk names roads and spoilage in the same note, and the spoilage section is not a second road vote. There is no diagram.

Movement: one sentence. Notes are the current record, and a rare issue can be watched as new notes arrive. Nothing is plotted over time. There is no time field on sections beyond recording order.

Review: count of sections whose `correctedFrom` is set. No button to correct. `correctSection` is unused by the UI.

Briefing: live labels for Baringo roads, Kisumu refrigeration, and Europe honey certification. Button “Save briefing” calls `saveBriefing("Hearing", { county, industry, market }, three labels)`. A count of saved briefings. Saved text is not listed back.

### Reports — `/kncci/reports`

Renders `AtlasView` with `focus="all"`. This is the long brief.

- Mast: every place problem in a sentence (county, issue, fraction label, industries, “the place test holds”).
- Stats: section count, speaker count, complaint-section count.
- A strip of identity / fact / complaint / ask, each with section count and speaker count.
- Issue meters. Clicking a meter opens a drawer with the masked names. Button “Close” on the drawer.
- Matrix “County by issue”. Clicking a cell opens the same drawer. Denominator is speakers heard in that county. Numerator is speakers who complained about that issue there.
- “The place test, rule by rule”: a card per reading. Clicking the title sets the county and opens names. Each of the three rules is a chip, Met or Open, with the detail.
- “Inside {county}”: chips for every county that has speakers, then a locality-by-issue matrix. The note says Kabarnet can move without the rest of Baringo.
- Matrix “Industry by issue”.
- Matrix “Market joined to the issue”. A speaker is in the market row if any section names that market. The issue may sit on a different section. The note calls this the domestic-roads rule applied to every market.
- “Supply set against a live requirement”: for every active requirement, strict and relaxed meters (capped at 100% width even if coverage exceeds 100), the names used in the sum, the top 5 scores with stage or “mentorship route”, and the coverage sentence. Organisation names are visible. No buttons.

County officers get masked names in the drawer and still see organisation names on the supply block.

### Verification — `/kncci/verification`

Stats: published honey count, open disagreements, confirmed count, number of distinct document types on published files.

Document matrix: one row per published, non-held member, one column per document type that appears on any of them. Cell is a status chip or an em dash if that business does not carry the type. Names link to the Chamber file.

“Profile against speech”: each disagreement. Id, kind, status, section id, profile value, speech value, the English quote, confidence, timestamps, masked speaker name. Button “Confirm the speech” when open, calling `confirmIdentity(memberId, "bees")`. No “keep the form” button on this desk. Confirming bees changes the sector to honey for whoever the row points at. In the seed that is the Mwala file. If a future disagreement is not about bees, this button is the wrong verb. That is a defect to review.

### Governance — `/kncci/governance`

Stats: recording count, how many consented to hearing, how many consented to quote-by-name (and how many withheld it), how many consented to a public clip, speaker count linking to Hearing.

Table of every recording: id, masked speaker name, language, and yes/no for hearing, quote by name, and public clip. The `tie` field and `simulated` flag are not shown. The checkboxes on the member Voice page do not update this table.

“Who can be named”: every county in the gazetteer, speaker count, and either the names or, for a county officer looking outside their county, “{n} speakers”. Counties with no speakers show an em dash. This is the clearest statement of the county rule in the product.

No edit controls. Consent cannot be changed by an officer in the UI.

---

# Part D — Known tensions, already visible without a new review

These are here so the blueprint starts from the truth. Add to them. Do not stop at them.

1. **Two volume definitions.** Match scoring and coverage use the first product’s `monthlyVolume`. Most new desks sum every product. A multi-product business will not agree with itself across pages.
2. **The assistant is Elena-shaped.** The parser, the coverage log, and both `requestIntro` calls pin `requirementId` to `R-ELENA` and purpose to `buy`. Yusuf’s fisheries requirement is real on the Requirements page and ignored by the assistant unless the typed sentence happens to override family. The investor and the partner get a buy introduction.
3. **Requirements cannot be created or edited.** Typing a sentence does not store a Requirement. The score is ephemeral. The introduction points at the seed requirement even when the sentence changed the volume.
4. **Introductions have no decline, no hold, no officer note, and no outcome.** The fields `kncciNotes`, `outcome`, and status `held` exist. The UI does not fill them. Members cannot refuse. Buyers cannot withdraw.
5. **Voice capture does not capture.** Submit animates and marks the seed recording as cut. The three consent checkboxes do not persist. There is no audio, no upload, and no new section.
6. **`correctSection` is unused.** The review tab only counts past corrections. The seed starts with none.
7. **Hearing still names five counties and, on the honey industry tab, Amina’s span.** Other industries get a count. The map on Today shows all 47. The hearing “map” tab does not use that map. Two maps, two meanings.
8. **Beside-demand types Elena’s name in prose**, so the county mask does not cover it. Reports show buyer organisation names to a county officer. Decide whether organisation names are in the same class as speaker names.
9. **The public events tab shows hall and distance.** Contact counts stay off that page. Confirm this is intended.
10. **Contact form and document “files” are not real.** The form does not send. `scan.jpg` is a string written when a member sets a document to in progress. `expired` cannot be chosen.
11. **Session is the chooser.** Security work has to imagine a real officer login, a real member login, and audit, without adding a “reset demo” button back onto the screen.
12. **County officer and national secretariat share one home title**, “National secretariat”.
13. **Investor thesis is stored and not used** on the investment tab. Partner hours are used only as a number on the mentorship header.
14. **Empty introductions are the start state.** A reviewer who does not click “request” will think the pipeline is dead. The blueprint should say how a presenter, and later a real user, reaches a full loop: ask → chamber reviews → member accepts → both see contact.
15. **Localities have no coordinates.** The county polygon is real. Wamunyu, Kabarnet, and a fair ground are not on the map. A drive-time or “who is in this sub-county” view cannot be honest until places are geocoded or the gazetteer gains a geometry.
16. **Time is missing.** Sections have no date. Movement cannot be a trend. Events have dates. Recordings do not.
17. **The hearing desk and the new desks do not look like one product.** One is a large analytical broadsheet. The other is a compact operational portal. The design review should say which language wins, or how they share a shell without losing the matrices.
18. **Acceptance tests lock the counting behaviour** in `lib/__tests__/accept.test.ts`. A blueprint that changes a formula must say so explicitly and accept that the tests will change with it. Prefer a new view over a new formula.

---

# Part E — What the blueprint should be able to survive

A later engineer will implement the blueprint in this repository, on Windows, with the existing Next.js app. Write recommendations so they can be done without a new brand, without a cart, and without hardcoding the Baringo fraction or the Kitui score into a component. Where you propose a new external service, name the page that degrades cleanly when the service is absent. The map already does this kind of work: tiles can fail and the county polygons, which are local, still draw. Match that standard.

End the blueprint with a single prioritized list the engineer can start from on Monday.

The blueprint is not finished until it has used Part F. In particular it must say what to do with: the membership `verified` flag versus a verified document; speech volume versus file volume; `otherPlaceId` and linked sections; the sixteen issue codes of which seven never appear; the six published businesses with no recording; `stageThree`, which no page calls; the investor thesis that matches one business and is not used to rank it; and the fact that a county polygon exists for all 47 counties while the gazetteer only knows 11.

---

# Part F — The dossier under the screens

Parts B–E tell a reviewer what each page does. They are not enough, on their own, to design the best product. This part is the model, the records, the jobs that currently have no ending, and the fields that exist in the seed and never reach a screen.

## F1. Object model, field by field

The seed is one JSON document, `docs/soko-seed.json`, version 1. Its own note says the people are fictional. The TypeScript shapes are in `lib/types.ts`.

**Place.** `id`, `name`, `level` (`county` | `subcounty` | `locality`), `parent`. There is no latitude, longitude, polygon, population, road class, or market day. The Kenya map does not read this file for its shapes. It reads `public/data/kenya-counties.geojson`. The two geographies are joined only by matching a county name or id. A locality cannot be drawn.

**Product.** `id`, `name`, `unit`, `monthlyVolume`, `minQty`, `seasonMonths` (array of month numbers), `photos` (array of strings). Every `photos` array in the seed is empty. No page renders a photo of a product. There is no price, grade, pack size, moisture, residue test, or incoterm.

**ChamberDocument.** `type` (free string, not an enum), `status`, `expiry` (ISO date or null), optional `fileName`. Statuses: `verified`, `submitted`, `in_progress`, `not_started`, `missing`, `expired`. The member dropdown cannot set `expired`. No issuer, no certificate number, no scope (which product the certificate covers), no scan bytes.

**Investment.** `band`, `instrument`, `useOfFunds`, `stage`. Only one member has this object.

**Member.** `id`, `name`, `contact` (a private string the public and the buyer must not see), `sector` (free string), `placeId`, `verified` (boolean), `published`, optional `held`, optional `kncciFlag` (only `"mentoring_route"`), `products`, `documents`, `targetMarkets`, `exportExperience` (array of strings), `seekingInvestment` or null, `mentorshipSought`, `aggregationOpen`, optional `identityChoice` (`"bees"` | `"profile"`, set only after someone confirms the disagreement).

`verified` on the member is not “documents are verified.” Every member in the seed has `verified: true`, including Isiolo, whose four documents are `not_started` and whose readiness is stage 0. `scoreBusiness` adds 5 points and the sentence “Verified member.” for that flag. A reviewer who treats the word “verified” as one idea will misread the score.

**Counterparty.** `id`, `name`, `org`, `country`, `region`, `type` (`buyer` | `investor` | `partner`), `orgType`, `cleared`. Optional `thesis` (`sectors`, `ticket`, `instruments`) for the investor. Optional `expertise` and `hoursPerMonth` for the partner. No due-diligence file, no clearance date, no sectors-excluded list beyond the thesis.

**Requirement.** `id`, `counterpartyId`, `productFamily`, `monthlyVolume`, `unit`, `certificates` (strings), `market`, `text`, `status` (`active` | `paused` | `closed`), `showAnonymised`, optional `needsColdChain`, optional `months`. No incoterm, no price band, no delivery county, no deadline, no substitution rule. The assistant does not write a new Requirement. It clones `R-ELENA` in memory.

**Section.** This is the hearing’s unit. `id`, `recordingId`, `speakerId`, `speakerGroup` (always `"member"` in the seed; `"demand"` exists in the type and is unused), `type` (`identity` | `fact` | `complaint` | `ask`), `activity` (a short trade phrase such as “bee farmer”, or null), `industry`, `industrySource` (`speech` | `profile`), `product` (always null in the seed), `placeId`, `placeSource`, `otherPlaceId`, `market`, `issue`, `ask`, `fact` (`value`, `unit`, `note`), `quoteOrig`, `quoteEn`, `start`, `end` (seconds), `confidence` (0–1), `linkedSectionId`, `correctedFrom`.

Almost none of the structural fields are on a screen. The hearing span shows speaker, id, English quote, and the original quote after Play. It does not show `activity`, `industrySource`, `placeSource`, `otherPlaceId`, `ask`, `fact`, `confidence` (confidence is on the verification disagreement, not on the span), or `linkedSectionId`. The relations tab describes one link in a sentence. It does not read `linkedSectionId`.

**Recording.** `id`, `speakerId`, `language` (all `sw-en`), `tie` (all `"business"`, never shown), `simulated` (all true, never shown), `consent` `{ hearing, quoteByName, publicClip }`, optional `status`. No audio URL, no duration, no date, no officer who received it, no device.

**Stand.** `eventId`, `memberId`, `hall`, `distanceBand` (`near` | `middle` | `far`), optional `contacts3Days`, `sector`, optional `opportunities`, optional `stand` (a booth code). `opportunities` is set on one stand and never rendered. Booth codes exist only on the Mombasa stands. Uhuru stands have no booth code. There is no booth polygon, no day-by-day count, no buyer identity behind “contacts”.

**ChamberEvent.** `id`, `name`, `dates` (`YYYY-MM-DD/YYYY-MM-DD`), `venue`, `status` (`past` | `upcoming` in the seed), optional `public`. No organiser, no sector halls, no registration list.

**UserAccount.** `id`, `role`, optional `memberId`, optional `counterpartyId`, optional `county`, `label`. No email is read by the chooser. No password hash.

**IntroRequest.** `id`, `counterpartyId`, `memberIds`, optional `requirementId`, `purpose` (`buy` | `invest` | `partner` | `mentor`), `message`, `status`, `history` of `{ status, at, by }`, `kncciNotes` (always empty; no writer in the UI), optional `memberAccepted`, optional `outcome` (never set). No decline reason, no SLA clock, no channel the two sides used after introduction.

**UsageEvent.** `id`, `at`, `actorId`, `kind`, `payload`. Kinds the UI writes: `search`, `view_business`, `shortlist_add`, `coverage_viewed`, `doc_status_viewed`, `interest_signal`. The Chamber counterparties page counts them. It does not chart them. Search logs fire on every keystroke.

**Briefing.** `id`, `title`, `filter`, `lines`, `at`. Saved from Hearing. Not listed on the member Voice briefings tab, and not listed back on the Hearing briefing tab beyond a count.

**Disagreement.** `id`, `memberId`, `kind`, `profileValue`, `speechValue`, `sectionId`, `status` (`open` | `confirmed`). One row. Kind is `sector`. The Chamber button always says “bees”, which only makes sense for this one row.

**Also on the seed, read by nothing in the interface:** `issueCodes` (16 strings), `askCodes` (4 strings), `lexicon` (Swahili and English words for honey, dairy, fisheries, horticulture, roads, refrigeration, certification, europe, gulf, domestic), `corrections` (empty array). `stageThree` in `lib/match.ts` returns true when readiness is stage 2 and every named certificate has weight 1. No page calls it. The lexicon was for cutting speech. The speech arrives already cut.

## F2. What the seed actually contains

These figures describe the unmodified sample. They are examples of the records, not numbers to paste into components. If a person confirms Jane’s bees, or requests an introduction, the live pages must move.

**Gazetteer, 20 places.** Counties: Machakos, Kitui, Isiolo, Baringo, Kisumu, Nairobi, Kiambu, Mombasa, Nyeri, Bungoma, Nakuru. That is 11 of Kenya’s 47. The map still draws all 47 polygons; 36 counties have no place record and no member. Sub-counties: Mwala (under Machakos), Mutomo (under Kitui). Localities: Wamunyu and Mwala town under Mwala; Kinna parented directly to Isiolo; Kabarnet and Marigat parented directly to Baringo; Manyatta and Kisumu town parented directly to Kisumu. The hierarchy is uneven. Some “localities” skip the sub-county. Kinna’s parent is a county while its level is locality.

**20 members, all published, none held.** Six have no recording: Elgon Dairy, Rift Harvest, Coast Spice, Thika Grove, Nyeri Coffee, Machakos Leather. They can be searched and scored. They cannot be heard. `exportExperience` is empty on every member, so the “export facing” half of stage 2 is coming only from `targetMarkets` that are not `domestic`. Product photos: none.

| Id | Sector | Place | Monthly kg (sum) | Documents | Markets | Flags |
| --- | --- | --- | --- | --- | --- | --- |
| savanna-gold | honey | Wamunyu, Mwala, Machakos | 1020 | KEBS verified, HACCP verified, Organic in progress, Fairtrade not started | domestic, europe | aggregation open. Speech fact on A2 says about 1000 kg, seasonal, not 1020. |
| kitui-blossom | honey | Mutomo, Kitui | 1580 | KEBS verified, HACCP verified, Organic verified to 2027-08-31, Fairtrade verified to 2027-05-31 | domestic, europe | Only member with expiry dates. |
| isiolo-drylands | honey | Kinna, Isiolo | 280 | KEBS, HACCP, Organic, Fairtrade all not started | domestic | `mentoring_route`, `mentorshipSought`, `verified: true` even so. Readiness 0. |
| mwala-hives | livestock on the form, honey in speech J1 | Mwala town, Machakos | 150 | KEBS not started | domestic | Open disagreement DIS-1. |
| tugen-gold | honey | Kabarnet, Baringo | 200 | KEBS submitted | domestic | Heard. Not in the strict coverage line. |
| kabarnet-milk | dairy | Kabarnet | 9000 | KEBS verified | domestic | Spoilage section D3 is linked to road section D2. |
| marigat-greens | horticulture | Marigat, Baringo | 3000 | KEBS not started | domestic | |
| kabarnet-cereals | cereals | Kabarnet | 12000 | KEBS verified | domestic | |
| kabarnet-tailor | textiles | Kabarnet | 0 | no documents | domestic | Finance complaint. No volume. |
| manyatta-fish | fisheries | Manyatta, Kisumu | 2500 | KEBS verified, HACCP in progress | domestic, gulf | |
| kisumu-dairy-fresh | dairy | Kisumu town | 6000 | KEBS verified | domestic | Refrigeration complaint. |
| kisumu-greens | horticulture | Kisumu town | 2000 | no documents | domestic | Refrigeration complaint. Readiness 0. |
| lake-trader | fisheries | Kisumu town | 3000 | KEBS submitted | gulf | |
| kisumu-pack | packaging | Kisumu town | 0 | KEBS verified | domestic | Packaging complaint. No volume. |
| elgon-dairy | dairy | Bungoma | 8000 | KEBS verified | domestic | No speech. Uhuru stand far, 1 contact, the only `opportunities` value (1). |
| rift-harvest | horticulture | Nakuru | 15000 | KEBS, HACCP, and GlobalGAP all verified | domestic, europe | No speech. Largest horticulture file. GlobalGAP appears on nobody else’s matrix as a shared type unless they have it. |
| coast-spice | spices | Mombasa | 1200 | KEBS and HACCP verified | domestic, gulf | No speech. |
| thika-grove | nuts | Kiambu | 4000 | KEBS and HACCP verified | domestic, asia | No speech. Seeking equity, KES 15–30 m, growth stage, use of funds “Cracking and drying line”. |
| nyeri-coffee | coffee | Nyeri | 5000 | KEBS verified | domestic, europe | No speech. |
| machakos-leather | leather | Machakos county, no locality | 0 | KEBS verified | domestic | No speech. No volume. Same county as Amina, so he counts as her peer. |

**Counterparties.**

- Elena Vogt, Nordic Pantry, Sweden, Northern Europe, buyer, importer, cleared. No thesis.
- Yusuf Al-Farsi, Gulf Fresh, UAE, Gulf, buyer, importer, cleared.
- Wanjiku Mwangi, East Africa Growth Fund, Kenya, investor, fund, cleared. Thesis: sectors nuts and processing, ticket KES 15–30 m, instrument equity. Thika Grove is the only member whose instrument and band match that ticket. Nothing ranks Thika against the thesis. “Processing” is not a member sector.
- Peter Njoroge, Enterprise Guild, Kenya, partner, business association, cleared. Expertise: export documents, certification, finance. 6 hours a month. The mentorship page shows the hours. It does not match expertise to the seeker’s open documents, except that the offer message lists unverified document types.

**Requirements, both active, both anonymised to members, neither paused.**

- `R-ELENA`. Honey, 2000 kg, Organic and Fairtrade, market europe, year-round. Text: “About 2,000 kg a month of organic, Fairtrade honey for Sweden.”
- `R-YUSUF`. Fisheries, 5000 kg, Halal and HACCP, market gulf, `needsColdChain: true`, year-round. Text: “Chilled tilapia or Nile perch, 5 tonnes a month, halal, cold chain from the lake.” No fisheries file has a Halal document. Cold chain is a boolean on the requirement and a complaint in speech. No member file has a cold-room field.

**Recordings.** 14. Languages all `sw-en`. All `simulated: true`. All consented to hearing. None consented to quote-by-name. None consented to a public clip. The member Voice checkboxes start as hearing on, quote off, clip off, which matches the seed, and then do not write back. Speakers are the first 14 members in the table above.

**Sections.** 35. Identity 14, fact 2, complaint 17, ask 2. Industries present in speech: honey 16, dairy 5, horticulture 4, fisheries 4, cereals 2, textiles 2, packaging 2. Issues actually spoken: roads 6, refrigeration 4, and one each of certification, visibility, prices, export documents, spoilage, finance, packaging. Issue codes that exist and are never spoken: power, water, storage, skills, security, weather, market information. Asks spoken: A5 collaboration (Amina, and `otherPlaceId` is the string `kitui`, not a gazetteer id), I3 mentor (Isiolo). Ask codes never used: finance, introduction. Markets on sections: domestic 12, europe 4, no_buyer 2, gulf 2. Market values that exist on the type and are not on any section: `eac`, `comesa`, `asia`. Asia is on Thika’s target markets only.

Facts: A2, Amina, value 1000, unit kg/month, note seasonal. The product file says 1020. K3, Kitui, fact value is the prose “Organic and Fairtrade held”, which does not match the numeric shape the type describes. Neither fact is a second disagreement. Only DIS-1 is.

Confidence is 0.97 and 0.90 and 0.92 and 0.94 and 0.85 on Amina’s five sections, and 0.92 on every other section. The spread is not visualised. A low-confidence cut is not a queue.

**Stands.** Uhuru Gardens, 9 stands, contacts filled: Rift Harvest hall A near 30; Coast Spice A near 20; Thika Grove A near 19; Kitui Blossom D middle 12; Nyeri Coffee C middle 9; Machakos Leather C middle 6; Elgon Dairy F far 1; Savanna Gold F far 3; Isiolo Drylands B far 5. Means the tests lock: near 23, middle 9, far 3. Mombasa Trade Week, 3 stands, all hall A, all near, booths A4 A5 A6, Savanna, Kitui, Isiolo, no contact counts. The three honey businesses that the hearing cares about are at the back of Uhuru and at the front of Mombasa. No page says that.

**Hearing totals the tests lock, as a check that the functions still work. Do not copy them into the UI.** Honey speakers: isiolo-drylands, kitui-blossom, mwala-hives, savanna-gold, tugen-gold. Machakos roads 2 of 2. Honey roads 3 of 5 (Mwala, Savanna, Tugen). Certificate-or-export among honey speakers: Isiolo and Savanna. Europe-facing honey: Kitui and Savanna. Europe-facing and blocked on certificates: Savanna only. Baringo roads 4 of 5, across 4 industries. Kabarnet roads 3 of 4. Kisumu refrigeration 4 of 5. Of those, 2 also name the Gulf. National roads 6 of 14. Domestic speakers 10, of whom 6 also name roads. 35 sections, 17 complaints, 2 asks. Place test true for Baringo roads and Kisumu refrigeration, false for Machakos roads. `countyOf("machakos.mwala.wamunyu")` is `machakos`.

**Match totals the tests lock, same warning.** Against `R-ELENA`, Kitui scores 96 and is stage 2, Savanna scores 55 and is stage 2, Isiolo scores 38 and is gated and stage 0. Strict coverage 1580 kg, 79%. Relaxed coverage 2600 kg, 130%, because the sum stops once Kitui plus Savanna have passed 2000, and Isiolo is excluded as gated. Tugen is honey and is not needed to fill the relaxed bar, so the sentence may not name Tugen. That is the stop-when-full rule, not a judgment that Tugen is irrelevant.

How those scores are built, so a chart does not hide the weights:

- Kitui: 20 family + 40 both certificates verified + 16 volume (1580/2000) + 5 member-verified flag + 5 stage 2 + 10 honey season = 96.
- Savanna: 20 + 5 certificate points (Organic in progress is 0.25, Fairtrade not started is 0, average 0.125, times 40, rounded) + 10 volume (1020/2000) + 5 + 5 + 10 = 55.
- Isiolo: 20 + 0 certificates + 3 volume (280/2000) + 5 member-verified flag + 0 stage + 10 honey = 38, then gated.

A reviewer should decide whether a stage-0 business should receive “Verified member.” The flag and the documents are different facts.

## F3. The jobs, and where each one dies

A good product lets each person finish one job. This is the job, the path that exists, and the place the path stops.

**Public visitor.** Job: decide whether a Kenyan business is worth asking the Chamber about. Path: home → directory search and sector pills → public file, four tabs. Stops: no certificate filter, no county filter, no volume filter, no “ask the Chamber about this business” on the file, the contact form does not store the note, and the events tab leaks hall and distance while still not explaining readiness. The visitor cannot tell Kitui from Isiolo except by reading chips one business at a time.

**Member.** Job: publish a true file, see whether a serious ask exists, accept the introduction, and tell the Chamber what is blocking them. Path: Today → Profile licences (status select) → Demand (reasons, no action) → Introductions (Accept) → Voice (submit the sample note, confirm bees or keep the form). Stops: cannot edit volume, place, markets, products, investment, or aggregation. Cannot decline an introduction. Cannot see the buyer’s name before acceptance, which is correct, and also cannot see whether the ask is still live after they accept. Voice does not record speech or persist the consent they just ticked. The briefings tab promises county briefings and shows none. Amina’s speech says about 1000 kg seasonal and her file says 1020; she is not asked which is true. Her ask names Kitui (`otherPlaceId`) as a collaboration; Peers does not surface that.

**Buyer.** Job: name a need, see who can fill it and why, ask the Chamber, then receive a contact only after the member has agreed. Path for Elena: Assistant already holds her sentence → Shortlist → Coverage → Compare → request introduction → wait on Introductions until status is introduced. Path for Yusuf: Requirements shows his real fish ask and the cold-chain flag; Assistant does not open on that ask. Stops: cannot save the parsed sentence as his requirement, cannot set purpose to anything but buy, cannot withdraw, cannot see member acceptance until the Chamber has moved the status, and the coverage log always records `R-ELENA`.

**Investor.** Job: find a business whose raise matches the fund’s ticket and sector, then ask for an introduction as an investor. Path: Discover → Investment openings, which lists anyone with `seekingInvestment`, currently only Thika Grove, with no comparison to Wanjiku’s thesis. The Assistant still offers a honey buy introduction. Stops: no fit score, no “processing” sector to match the second thesis sector, no data room, no use-of-funds test, purpose never `invest`.

**Partner.** Job: spend the six hours on the businesses whose missing documents match his expertise. Path: Mentorship lists seekers and offers an intro of purpose `mentor`. Isiolo is on the mentoring route. Other members with `mentorshipSought` are not in the seed beyond Isiolo; businesses with unverified documents who did not tick the flag do not appear. Peter’s expertise includes finance, and Kabarnet Tailor complained about finance, but the tailor did not set `mentorshipSought`, so Peter never sees that note. Speech and mentorship do not meet.

**National secretariat.** Job: see whether the county’s problem is a place, a trade, or a market; see whether supply can meet a live ask; move an introduction only when the member is ready and has accepted; keep consent. Path: Today map and issue bars → Members matrix → a member file → Counterparties coverage → Introductions advance → Hearing or Reports → Verification → Governance. This is the strongest desk. Stops: cannot hold, reject, or annotate an introduction; cannot correct a section; the hearing map is five hand-built counties while Today’s map is all 47; Mombasa is absent from the Chamber events page; briefings are a count; usage is a count; six silent members look as complete as members who spoke; GlobalGAP, Halal, and cold chain have no operational queue.

**County officer.** Job: act on Machakos, and see the rest of Kenya only as pressure, not as named people. Path: the same URLs. The mask works on hearing names, the atlas drawer, governance’s name column, verification quotes, and the member file’s speech list. It does not rewrite the Today subtitle “National secretariat”. It does not mask organisation names on Reports’ supply block. It does not mask the beside-demand sentence that types “Elena Vogt”. It does not stop the officer opening a Kitui member file and reading Mutua’s contact, because the member file shows `contact` to every Chamber role. Published business names in other counties are also public on the directory, so listing them in the registry is a different question from listing a speaker inside a complaint. The blueprint must separate those two.

## F4. One walk that must succeed, and what each side sees

If the blueprint proposes changes, this walk still has to be possible, with the same privacy at each step.

1. Visitor opens `/directory`, filters honey, opens Kitui, sees Organic and Fairtrade verified, sees no phone.
2. Visitor opens Isiolo, sees documents not started, still sees no phone, and is not told “mentorship route” in those words on the public file. Readiness is not on the public page. Whether the public should see “the Chamber is still supporting this business” is an open product decision. Today they only see weak document chips.
3. Elena signs in, reads the assistant, shortlists Kitui and Savanna, sees Isiolo gated, requests introduction. Two intros may be created if she shortlisted two: one to the top member, one aggregation. Both store `requirementId` `R-ELENA` and purpose `buy`.
4. Secretariat sees them as `requested`. Advances to `reviewing`, then `awaiting_member`. Advancing Isiolo to `awaiting_member` must fail with the mentorship sentence. Advancing Savanna or Kitui, who have a verified document and are not on the mentoring route, must succeed.
5. Amina sees “Northern Europe food importer”, the volume, and Accept. She does not see Elena. She accepts. Status does not change until the officer presses again.
6. Officer’s “Mark introduced” stays hidden until every member on that intro has accepted. After `introduced`, Elena sees Amina’s contact and Amina sees Elena’s name. Neither gets a message thread.
7. Throughout, Amina’s road section and certificate section stay on the hearing desk and off Elena’s business file.

Yusuf’s parallel walk is not the same product today. The blueprint should either make his walk as complete as Elena’s, or say plainly that the prototype only fully serves one buyer and the other is a fixture.

Wanjiku’s walk does not reach step 3 as an investor. Peter’s walk reaches a mentor intro and then uses the same officer queue, with no hours ledger.

## F5. Decisions the records could already support, and do not

The data is enough for these views. None of them exist. A new API is not required for any line in this list. Part A still asks for a judgment on external services; this list is the bar those services have to clear. If a service does not answer something this list cannot, say why it is worth the dependency.

- Speech kilograms versus file kilograms, for Amina (1000 seasonal versus 1020 on the file), as a second disagreement beside DIS-1.
- Amina’s collaboration ask pointing at Kitui, joined to Kitui’s file and to aggregation.
- Kabarnet Milk’s spoilage section linked to the road section, drawn as one note with two labels, so it cannot be counted twice. The relations tab says this in prose and does not use `linkedSectionId`.
- Issue codes with zero speakers (power, water, storage, skills, security, weather, market information), shown as a watch list rather than omitted. The movement tab says a rare issue can be watched. It does not list these.
- Members with no recording, as a coverage gap on the map and the registry, distinct from “no complaint”.
- Counties in the geojson with no gazetteer row, distinct from counties with a gazetteer row and no speakers.
- Certificate expiry. Only Kitui has dates. Nothing counts “expires inside twelve months”.
- Document types that a requirement names and nobody holds. Yusuf asks for Halal. The matrix’s columns are “types someone has”, so a missing type the market asked for never becomes a column.
- `needsColdChain` against refrigeration complaints in the same county as the fisheries files, which is Kisumu, which is already a place problem.
- Investor thesis against `seekingInvestment`: sector nuts, instrument equity, band KES 15–30 m. Thika matches. No score says so.
- Partner expertise against open document types and against complaint issues (`export_documents`, `certification`, `finance`), including speakers who did not tick `mentorshipSought`.
- Stand position at Uhuru versus Mombasa for the same three honey businesses.
- `opportunities` on Elgon’s stand, which is a different number from `contacts3Days` and is invisible.
- Usage as a sequence for one buyer: search, open file, read a document, shortlist, read coverage, request. The events exist after those clicks. They are not a funnel.
- Confidence below a threshold as a review queue. Amina’s ask is 0.85. Everything else is at least 0.90. The review tab counts corrections, of which there are none, and ignores confidence.
- Stage 2 is not “ready for this buyer”. `stageThree` is that test, and it is unused. Kitui would pass it for Elena. Savanna would not, because Fairtrade is not verified. The UI says both are stage 2.

## F6. What a later engineer must not break

`lib/__tests__/accept.test.ts` asserts the hearing totals, the single sector mismatch on `mwala-hives`, the three scores, the two coverage totals, the three placement means, and the Baringo roads cell. Changing a formula means changing those tests in the same change, and saying so in the blueprint. Adding a view does not.

`offeredVolume` reads `products[0]` only. In this seed every member has one product, so the sum and the first product currently match. The two code paths will diverge as soon as a second product exists. The blueprint should pick one definition before any new chart of “monthly kg”.

`canAdvance` blocks `awaiting_member` when the flag is mentoring **or** when every document is unverified. Isiolo fails both. A business with one verified KEBS and a mentoring flag still fails. A stage-0 business without the flag also fails. The button’s error string only mentions mentorship, so a stage-0 business without the flag gets the wrong sentence.

`nextStatus("held")` is null, because `held` is not in the flow. Nothing can enter `held` from the UI, and nothing can leave it.

County masking is a render helper. It is not a filter on the data passed to the page. A page that prints `member.contact` or `counterparty.name` directly will leak. The member file does the first. The beside-demand paragraph and the reports supply block do the second.

## F7. Standard the blueprint is held to

A recommendation earns its place only if it names:

- the person who acts,
- the decision they can make after the change that they cannot make now,
- the field or function that feeds it (an existing one, or a new one described precisely),
- the page and the control,
- what the other roles must still be unable to see,
- what happens when the list is empty, when the person is a county officer, and when the external service is down.

If a proposal does not change a decision, cut it. Density is already the house style. More boxes are not the product. The best product is the one in which Amina, Yusuf, Wanjiku, Peter, the secretariat, and the Machakos officer can each finish the job in F3, the walk in F4 still holds, and the hearing still counts from the records.

When two recommendations conflict, use this order:

1. A person must not see a contact, a quote, or another county’s speaker name that the rules withhold.
2. A number on screen must come from the records. A sentence in the hearing may quote a record. It must not freeze a fraction.
3. Finish a job in F3 before adding a route.
4. Reuse the components in Part G before inventing a new visual language.
5. Pick one definition of monthly volume and use it everywhere.

---

# Part G — Speech, visibility, and the parts a change must reuse

## G1. What members actually said

The hearing is these sentences, not the issue codes. English is what the desks show. The original is often Kiswahili, and sometimes it is the same English sentence again. Several recordings tagged `sw-en` have no Swahili at all. A bilingual product that only sometimes has two languages is part of the review.

Amina Hassan, Savanna Gold, one note cut into five sections:

- A1 identity. “I keep bees here in Wamunyu, Machakos. We have acacia honey and comb honey.” Original: “Mimi ni mfuga nyuki hapa Wamunyu, Machakos. Tuna asali ya acacia na comb honey.”
- A2 fact. “In a good month we reach about one tonne.” The fact object says 1000 kg/month, seasonal. The file says 1020. Original: “Kwa mwezi mzuri tunafika karibu tani moja.”
- A3 complaint, roads, domestic. “But the road from the packing shed is bad; buyers can't reach us.”
- A4 complaint, certification, europe. “Organic is still in progress, we haven't started Fairtrade, and a European buyer wants both.” That sentence is the same fact the score later turns into 55. The score never shows her words beside the points.
- A5 ask, collaboration, europe, other place `kitui`. “I've heard of a big honey cooperative in Kitui. We would join up if KNCCI connected us.” Kitui Blossom is that cooperative. No page joins this sentence to Mutua’s file.

Mutua Ndeti, Kitui Blossom:

- K1. “We are a beekeepers' cooperative in Mutomo.”
- K2 complaint, visibility, europe. “European buyers don't know us.” This is not a certificate complaint. Kitui already holds both certificates. The hearing and the score are about different problems.
- K3 fact. “We already have Organic and Fairtrade.”

Jane Mwende, Mwala Hives. The form says livestock. The note says bees.

- J1 identity, industry honey. “I have thirty hives here in Mwala.” Original: “Nina mizinga thelathini hapa Mwala.”
- J2 roads. “The road to the market is bad.”
- J3 prices. “The honey price at the market is low.” Price is a complaint with no number attached. There is no price field anywhere in the model.

Isiolo Drylands. Both languages are English.

- I1. “We harvest wild honey around Kinna.”
- I2 export documents, market `no_buyer`. “We have no papers for export yet.”
- I3 ask, mentor. “We need someone to guide us first.” Peter is the person built for this sentence. The mentorship page does not show it.

Tugen Gold, Kabarnet. “We keep bees in Kabarnet.” “The Kabarnet road is bad; we can't get honey to market.”

Kabarnet Milk. “We collect milk in Kabarnet.” “The road is very bad.” Then, linked to that road section: “Milk spoils on the way because of that road.” Counting spoilage as its own issue double-counts one cause. The relations tab says so. The atlas still has a spoilage column if the issue appears.

Marigat Greens. “We grow vegetables in Marigat.” “The road ruins vegetables before market.”

Kabarnet Cereals. “We buy and store maize in Kabarnet.” “Lorries won't come up the Kabarnet road in the rains.” Weather is an issue code in the lexicon list and is not the label on this section. The words are about rain. The code is roads. That choice is the product’s classification rule, and it is worth questioning.

Kabarnet Tailor. “I am a tailor in Kabarnet.” “I need a loan to buy machines.” Original of the ask-shaped complaint: “Nahitaji mkopo kununua mashine.” Issue code is finance. There is no loan product, no lender, and no link to Peter’s finance expertise.

Manyatta Fish. “We sell fish in Manyatta.” “Fish spoils without a fridge, and Gulf buyers want it chilled.”

Kisumu Dairy Fresh. “We make yoghurt in Kisumu.” “Power cuts kill our cold room.” The issue code is refrigeration. The words are also about power. Power is its own issue code and was not used.

Kisumu Greens. “We sell vegetables in Kisumu.” “We have no cold store; vegetables wilt.”

Lake Trader. “We trade Nile perch from the lake.” “Without reefer trucks we can't reach Gulf buyers.” Yusuf’s requirement asks for chilled tilapia or Nile perch, Halal, and a cold chain. This sentence is the supply side of that requirement. The two are not on one page.

Kisumu Pack. “We make cartons in Kisumu.” “Board costs keep rising.”

Six published businesses never speak: Elgon Dairy, Rift Harvest, Coast Spice, Thika Grove, Nyeri Coffee, Machakos Leather. Thika is the only business raising money. The investor cannot hear them because there is nothing to hear.

## G2. Who may see what

Rows are the object. Columns are the person. “After” means intro status `introduced`, `continuing`, or `closed`. “Before” means every earlier status, including no introduction.

| Field | Public | Member, own file | Buyer, investor, partner | National secretariat | County officer |
| --- | --- | --- | --- | --- | --- |
| Published offer, place, document status, hall and distance | Yes | Yes | Yes | Yes | Yes |
| Phone and email on the member | No | Own only | Only after, and only for members on that intro | Yes, on the member file, any county | Yes, on the member file, any county. This is the leak. |
| Buyer name and organisation | No | Only after | Own | Yes | Yes, including on Reports. Beside-demand also types Elena’s name in a sentence. |
| Anonymised party label | No | Before, when `showAnonymised` | N/A, they know themselves | Not needed | Not needed |
| Fit score and reasons | No | Own score, and other businesses unnamed | Yes, for their requirement | Yes, with organisation names | Yes, with organisation names |
| Voice quotes | No | Own, after the sample note is “cut” | No | Yes | Names masked outside the officer’s county. Quotes themselves still show. |
| Consent flags | No | Own checkboxes, not saved | No | Yes | Yes, names masked |
| Investment terms | No | Own, read only | Investor tab lists them for every seeking member, no thesis match | Yes | Yes |
| Usage events | No | No | No | Count only | Count only |
| Another county’s speaker name | No | No | No | Yes | Must be a count. Not consistently true. |

A county officer reading a quote from Kisumu, with the name replaced by “a speaker in another county”, still learns that someone in Kisumu said their cold room died. Decide whether the quote is as sensitive as the name. The current rule hides the name and shows the sentence.

## G3. Components, tokens, and files

Design changes should extend these, not sit beside them in a new style.

Tokens already in `app/globals.css`: forest `#0E1F1A`, forest hover `#1A3A2E`, lime `#D3F36B`, gold `#F0C419`. Portal canvas `#EEF2EE`. Selection is `#E6F7B0`.

Desk shell in `app/brand.css`: grid `15.5rem` sidebar plus the canvas, gap `0.75rem`, sidebar sticky, forest, radius `1rem`. At `860px` and below the sidebar is hidden and `.mobile-tabs` shows. Stat rows become four columns from `64rem`. The map row is content plus a `16.5rem` key from `64rem`. Leaflet map height is `32rem`.

Shared pieces:

- `SokoMark` in `components/mark.tsx`. Stall roof. Do not replace it.
- `Desk`, `StatusChip`, `Tabs`, `FractionButton`, `SpanPlayer` in `components/chrome.tsx`. Chip labels: Verified, Submitted, In progress, Not started, Missing, Expired, Requested, Reviewing, Awaiting member, Introduced, Continuing, Closed, Held. Lake tone for verified, introduced, continuing. Amber for in progress, submitted, requested, reviewing, awaiting member. Clay for missing, expired, not started. Closed and held fall through to ink.
- `ISSUE_HUE` in the same file: roads `#8C5A2E`, refrigeration `#2C5C88`, certification `#6B4C7A`, export documents `#2F6B4F`, spoilage `#A8432F`, visibility `#3E6B62`, prices `#8A6232`, finance `#3F4F6B`, packaging `#6B5A3E`. Power, water, storage, skills, security, and weather have codes and no colour, because they have no sections.
- `PageHeader`, `StatCard`, `PortalSection` in `components/portal.tsx`. Stat tones: `lime`, `gold`, `forest`, `red`.
- `KenyaMap` and `KenyaMapCanvas`. Points are `{ id, name, speakers, members, hot, href }`.
- `AtlasView` in `components/brief.tsx`. `focus="all"` on Reports. `focus="county"` inside the hearing map tab, which then hides the place-test cards, the locality matrix, the industry matrix, the market matrix, and the supply block.
- `PhotoHero`, `SiteNav`, `SiteFooter` in `components/site.tsx`.
- Tabs write `?tab=` with `router.replace`. They do not push history.

Status of the shell while data loads: “Opening Soko…”. Wrong role or signed out: “Sign in to open this desk.”, then a redirect to `/signin`. There is no skeleton and no error boundary copy beyond a missing business (“That business is not on the public marketplace.”, “No member file.”).

File index for recommendations. Name the file in the blueprint.

| Route | File |
| --- | --- |
| `/` | `app/page.tsx` |
| `/about` | `app/about/page.tsx` |
| `/directory` | `app/directory/page.tsx` |
| `/business/[id]` | `app/business/[id]/page.tsx` |
| `/contact` | `app/contact/page.tsx` |
| `/signin` | `app/signin/page.tsx` |
| Member desk | `app/member/**/page.tsx`, layout `app/member/layout.tsx` |
| Market desk | `app/market/**/page.tsx`, layout `app/market/layout.tsx` |
| Chamber desk | `app/kncci/**/page.tsx`, layout `app/kncci/layout.tsx` |
| Hearing | `app/kncci/hearing/page.tsx` |
| Reports | `app/kncci/reports/page.tsx`, body in `components/brief.tsx` |
| Counts | `lib/hearing.ts`, `lib/atlas.ts`, `lib/match.ts`, `lib/placement.ts`, `lib/access.ts` |
| State | `lib/store.tsx`, `lib/types.ts`, `docs/soko-seed.json` |
| Read helpers | `lib/read.ts` |
| Map | `components/kenya-map.tsx`, `components/kenya-map-canvas.tsx`, `public/data/kenya-counties.geojson` |
| Tests | `lib/__tests__/accept.test.ts` |

## G4. What this document still is not

It is not a screenshot of every breakpoint, and it is not a substitute for running the app. Spacing, the photograph, and the map’s tiles are only fully visible at `http://localhost:3000` after `npm run build` and `npm start`. Judge the written product from this file. If a visual claim would require a pixel you cannot see, say “verify on the running desk” instead of inventing the pixel.

Do not propose a second design system. Do not propose a cart. Do not hardcode a fraction. Do not restore a reset button. The blueprint is one markdown document, as long as the work requires, in the structure Part A sets, and it is not finished until it has used the sentences in G1 and the visibility table in G2.
