# Soko — system design

**A KNCCI marketplace that makes Kenyan businesses visible to buyers and audible to their chamber.**

Version 1 · 13 November 2026 · Written for the MVP presenter, and then for the chamber.

---

## How to read this document

Every statement carries one of three marks.

- **[C] Confirmed.** In the brief, or in a public source named beside it.
- **[I] Inferred.** A reasonable reading. Labelled so it can be checked.
- **[P] Proposed.** Design. Mine to defend.

Pages are written with a fixed block: **Page / Why / Layout**, then each tab with **Sees · Does · Logic · Writes · Reads from · Hidden · Empty · Presenter**, then a **Connection** line. Page codes are used throughout: **P** = public, **M** = member (Interface 1), **B** = buyers, investors and partners (Interface 2), **K** = KNCCI desk (Interface 3). A reference like **K7·Place** means KNCCI desk, Hearing page, Place tab.

All people and businesses in the demo are fictional. No real member, official, or buyer appears as a user.

## Contents

1. Research memo
2. Problem, restated
3. Principles
4. People and jobs
5. The system in one picture
6. The voice corpus and the cut (shared by all interfaces)
7. Public pages
8. Interface 1 — Businesses and farmers
9. Interface 2 — Buyers, investors and partners
10. Interface 3 — KNCCI desk
11. Cross-role flows
12. Data catalogue
13. Voice logic, rules and check totals
14. Patterns and reports
15. Collaboration and learning
16. Trust, consent and access
17. Ideas this brief did not name
18. Comparable tools and what Soko does differently
19. MVP, then the real system (with demo scripts)
20. Open questions for KNCCI

---

## 1. Research memo

### 1.1 What KNCCI is

- **[C]** KNCCI describes itself as a not-for-profit, autonomous, private-sector, membership-based organisation, founded in 1965 when the Asian, African and European chambers merged. It reports 47 county chambers and an MOU with the Council of Governors to promote county-level trade and investment. *Source: KNCCI Newsletter, July–September 2023 (kenyachamber.or.ke, PDF).*
- **[C]** After the 2010 Constitution, the chamber amended its legal instrument to create a National Office and county chamber offices in all 47 counties. *Source: kenyachamber.or.ke/about-kncci; tharakanithi.kenyachamber.or.ke.*
- **[C]** Membership spans micro, small, medium and large enterprises. *Source: kenyachamber.or.ke posts.*
- **[C]** Stated services include: B2B matching sessions with trading partners and foreign chambers; advocacy at national and county level, including proposals to County Budget and Economic Forums; helping Kenyans register, incubate, mentor and expand businesses; county chambers running local trade fairs and sharing information on export markets. *Source: kenyachamber.or.ke/?p=22.*
- **[C]** KNCCI issues Certificates of Origin. A trade portal launched in 2016 with TradeMark Africa automated CoO issuance, online membership registration and verification, and was planned to integrate with the Kenya Electronic Single Window. *Source: trademarkafrica.com, "KNCCI digitizes its processes…", April 2016.*

### 1.2 How membership appears to work

- **[C]** Membership enrolment runs on a county-by-county ERP at erp.kenyachamber.or.ke. Each county chamber publishes its own plans (individual, company, sector, corporate, patron classes), billed as annual subscriptions, with an invoice issued on approval and sometimes a one-time registration fee. Public listings show amounts from about KES 1,000 to KES 500,000, and they differ by county. *Source: erp.kenyachamber.or.ke/kncci_nyeri/membership; erpstaging…/kncci_kisii/membership.*
- **[I]** "Approval" implies a human verification step at county level before a member is active. The county chamber is therefore the natural first verifier in Soko.
- **[P]** Soko never prices or sells membership. It reads membership status from the ERP (in the MVP: a sample field) and shows it as a badge.

### 1.3 Existing digital tools Soko must sit beside

- **[C]** iSOKO, launched in 2023 by TradeMark Africa with KNCCI and Global Affairs Canada, is a web and mobile platform for women traders with a marketplace to buy and sell, trade information, bookkeeping and networking. KNCCI reported 2,650 users at launch. *Source: capitalfm.africa, "Trademark Africa, KNCCI unveil online platform targeting women traders".*
- **[C]** A Trade Fair Digital Portal, announced with Nairobi City Hall, lets businesses register as exhibitors and see logistics online. *Source: capitalfm.africa, "City Hall, KNCCI Unveil Roadmap…".*
- **[C]** KNCCI has partnership MOUs with e-commerce platforms (Amanbo for China trade; DUBUY.com with DP World). *Source: kenyachamber.or.ke, 2021 and 2023 posts.*
- **[I]** KNCCI already has four systems touching the same member: the ERP (membership), the trade portal (CoO), iSOKO (women traders' marketplace), and event registration portals. Soko must not become a fifth silo. Its distinct job is the governed join of supply, demand, introductions, events and hearing.
- **[P]** The working name "Soko" is close to "iSOKO". See open question Q1.

### 1.4 How trade events and buyer meetings run

- **[C]** KNCCI runs B2B matching sessions with partner chambers and county trade fairs. *Source: kenyachamber.or.ke/?p=22.*
- **[C, brief]** At Uhuru Gardens, sectors were scattered across halls; outcomes ranged from about 1 to about 30 contacts per business.
- **[I]** B2B forums at chambers commonly use pre-scheduled appointment slots, a printed exhibitor list, and post-event headcounts. Follow-up data is usually lost after the event. I have not found a public KNCCI document describing its own appointment process. That stays an open question.

### 1.5 Law and trust

Not legal advice. These are the provisions the design must be checked against by KNCCI's data protection officer or counsel.

- **[C]** Kenya Data Protection Act, 2019 (No. 24 of 2019): s.31 data protection impact assessment; s.32 conditions for consent; s.35 automated individual decision-making; s.48–49 transfer of personal data out of Kenya; s.50 processing through a data server or centre in Kenya. *Source: odpc.go.ke, TheDataProtectionAct__No24of2019.pdf.*
- **[C]** Data Protection (General) Regulations, 2021 include transfers on the basis of consent (reg. 46) and activities requiring a DPIA (reg. 49). *Source: Legal Notice 263 of 2021.*
- **[C]** On 8 September 2026 the ODPC published Guidance Notes for Cross-border Data Transfers. They state that processing personal data in a cloud environment with servers outside Kenya is a cross-border transfer, and they expect explicit consent and confirmed safeguards for sensitive data. *Source: insideprivacy.com; afriwise.com.*
- **[C]** Kenyan courts have enforced s.48, including in the Worldcoin matter, where the findings included failure to conduct a DPIA before collecting biometric data and bundling several purposes into one consent. *Source: cms.law; nation.africa.*

What this means for Soko **[I/P]**:

1. **Unbundled consent.** Recording for KNCCI hearing, being quoted by name, and showing a clip on a public profile are three separate choices. Worldcoin is the cautionary case for bundling.
2. **DPIA before launch.** Voice capture, automatic labelling and profiling of members by issue are the kinds of "new technology" processing a DPIA exists for.
3. **Transcription vendor location is a legal choice.** A speech-to-text service hosted outside Kenya means a cross-border transfer under the 2026 guidance. The real system either uses Kenyan-hosted processing or documents the s.48–49 mechanism.
4. **Introductions move personal data abroad.** When KNCCI introduces Amina to Elena in Sweden, Amina's name and contact cross the border. She consents to that introduction specifically, at the moment of acceptance.
5. **Matching must not be a silent automated decision.** Soko ranks and explains. A human at KNCCI decides whether an introduction is made (s.35).
6. **Voice is not treated as biometric** because Soko never identifies speakers from their voiceprint. The audio is still handled as high-risk personal data: span-level playback only, inside the KNCCI desk.

### 1.6 Unknowns and who could answer

| # | Unknown | Who at KNCCI, as a role [I] |
|---|---|---|
| U1 | Exact rules for granting, pricing and renewing membership; whether the ERP has an API | Membership office; ICT |
| U2 | Who may verify a licence or export certificate; what documents the chamber already collects | County chamber CEOs; CoO/trade services desk |
| U3 | Whether a CRM, buyer-mission list or event tool exists beyond the portals above | ICT; events team |
| U4 | How introductions are made today; whether staff stay on the thread | Trade and investment / B2B team |
| U5 | What consent members give at joining; whether KNCCI is registered with the ODPC as controller | Data protection officer; legal |
| U6 | Languages beyond English and Swahili that priority members speak | County chambers |
| U7 | The place list KNCCI uses (county, sub-county, ward, trading centre) | Policy research; county chambers |
| U8 | What KNCCI will show a member about other members, and a foreign buyer before verification | Secretariat leadership |
| U9 | What counts as success | CEO's office; board |
| U10 | Whether a proposed statutory apex business council would change KNCCI's mandate over member data | Policy research; legal |

---

## 2. Problem, restated

Three gaps, one dataset.

**Visibility.** A Kenyan supplier exists for three days at a fair and then disappears. A buyer in Stockholm cannot find Kitui Blossom, and Kitui Blossom, holding both certificates, says exactly that: buyers cannot find them.

**Practical discovery.** A buyer wants a product, a volume, a certificate and a region. Today that means walking halls F, D and B for honey. Soko lets them ask once, see a ranked list with reasons, see whether several suppliers together cover the volume, and ask KNCCI to introduce them.

**Hearing.** KNCCI plans events, missions and advocacy on anecdote. A voice note from a member answers questions no form asked. Cut into labelled sections, it becomes rows that join by industry, place and market. The chamber can then say "4 of 5 Baringo speakers name roads, across four industries" and play the five spans that prove it.

The join is the product. The same member, in the same place, in the same industry, toward the same market, appears in the marketplace and in the hearing. Elena's 2,000 kg requirement sits next to Amina's certificate complaint.

---

## 3. Principles

Kept from the brief, in force on every page.

1. The front door is a marketplace of member profiles. **[C]**
2. No cart, no checkout, no buy button. Capacity, minimum quantity and season live on the profile. **[C]**
3. Hearing lives inside the member desk and the KNCCI desk. It is never the home page. **[C]**
4. KNCCI makes every introduction. Until then, the business does not see who the outside party is. Afterwards, both continue directly. **[C]**
5. Documents show as status. Files open only for KNCCI, or for a counterparty after introduction with the member's permission. **[C]**
6. Every match explains itself. Anything generative is labelled generative. **[C]**
7. Sample people are fictional. **[C]**
8. English interface; Swahili speech kept in the original with an English line beside it. **[C]**

Added:

9. **The work is the capture. [P]** No user fills in an analytics form. Searches, views, shortlists and requests are logged as they happen, and the person is told in the privacy notice.
10. **Every number has a denominator and a door. [P]** A share shows "of N", and a click opens the N.
11. **A disagreement is a work item. [P]** Profile versus speech, file versus claim: kept side by side, queued for a person.
12. **Hearing comes back. [P]** Every member who records sees their own themes and the published briefing for their industry or county.

---

## 4. People and jobs

| Person | Job | Will tolerate | Will not tolerate | Should see that they cannot see today |
|---|---|---|---|---|
| **Business or farmer** (Amina, Mutua, Jane, Isiolo Drylands, Elgon Dairy) | Be found by serious buyers; be understood by the chamber; find peers | A voice note; photos from a phone; a few typed fields in sittings | Long forms; publishing complaints under their name; strangers' cold calls; being told "you are not ready" without a route | What buyers are asking for in their sector; how their profile reads; who nearby could aggregate or mentor |
| **International buyer** (Elena Vogt, Yusuf Al-Farsi) | Find suppliers by product, volume, certificate and region; get introduced | Structured requirements; a KNCCI gatekeeper if it is fast and honest | Unverifiable claims; a ranking with no reason; being pushed unready suppliers | A shortlist with gaps; a coverage line across suppliers; document status |
| **Investor** (Wanjiku Mwangi) | Find businesses that match a thesis, stage and ticket | Being introduced through the chamber | Thin financials; no sense of traction | Investment openings stated by members, readiness, county, sector peers |
| **Partner or mentor** (Peter Njoroge) | Offer experience where it matters | A small number of well-matched requests | Generic networking | Requests matched on the issue a member actually spoke |
| **Verification officer** (KNCCI, county or national) | Keep the marketplace honest | A queue | Hunting through files | Documents, claims, speech-vs-profile and label corrections in one queue |
| **Introductions officer** | Turn requests into real conversations | A board with statuses | Becoming the price negotiator | Who asked whom, what for, readiness gates, stall times |
| **Events officer** | Lay out a floor that works | Data on placement versus outcome | Blaming exhibitors for being far | Contacts by distance, by cluster, by readiness |
| **Policy and reports officer** | Ground advocacy and programmes | Fractions with names behind them | "AI insights" | Issues by place, industry and market, with spans to play |
| **County chamber officer** [P] | Serve one county's members | Seeing only their county | Losing their members into a national black box | Their county's members, hearing and demand interest |

---

## 5. The system in one picture

```
 MEMBER (M)                         COUNTERPARTY (B)                      KNCCI (K)
 ─────────                          ────────────────                      ─────────
 Profile fields ─┐                  Requirement ──┐
 Products/photos ├─► MEMBER RECORD  Search query ─┼─► USAGE EVENTS ──┐
 Doc status ─────┘        │         View/shortlist┘                   │
                          │         Intro request ─► INTRO REQUEST ───┤
 Voice note ─► TRANSCRIPT ─► SECTIONS (labelled: activity, industry,  │
                          │   product, place, market, issue, ask,     │
                          │   fact, span, confidence)                 │
 Event day log ─► EVENT OUTCOME ◄── Stand (hall, distance, cluster)   │
                          │                                           │
                          ▼                                           ▼
                 ┌──────────────────────── ONE GOVERNED DATASET ─────────────────┐
                 │ keyed on member_id, place_id (gazetteer), industry_code,      │
                 │ market_code, issue_code, requirement_id, event_id             │
                 └───────────────────────────────────────────────────────────────┘
                          │                     │                     │
            MATCH (rules + reasons)   HEARING JOINS (counting rule)  PLACEMENT ANALYSIS
                          │                     │                     │
                 B2·Shortlist, Coverage   K7 Hearing tabs        K6 Placement vs outcome
                 M5·My fit                K7·Beside demand
                          └─────────────► K8 BRIEFING (filter + fractions + member ids)
                                              │
                         published version (counts, themes, no names unless consented)
                                              │
                                 M9·My industry's briefing  ◄── the return
```

Five keys make everything join: **member**, **place** (from a gazetteer, never free text), **industry**, **market**, **issue**. A profile, a search, a section and a stand each carry some of them. A briefing is a saved filter over those keys plus the member ids behind each fraction.

---

## 6. The voice corpus and the cut

This section is shared by the member voice page (M9), the hearing desk (K7), verification (K9) and every report. **[C]** The corpus is the brief's section 8.6, adopted unchanged. **[P]** Section ids and spans are added so a builder can seed them.

### 6.1 Amina's note (recording R-001, 0:47, Swahili–English mix)

Transcription in the MVP is a prepared transcript, labelled on screen: *"Live speech-to-text is not connected in this demonstration. This transcript was prepared in advance."*

| Section | Span | Original | English |
|---|---|---|---|
| A1 | 0:00–0:09 | Mimi ni mfuga nyuki hapa Wamunyu, Machakos. Tuna asali ya acacia na comb honey. | I keep bees here in Wamunyu, Machakos. We have acacia honey and comb honey. |
| A2 | 0:09–0:14 | Kwa mwezi mzuri tunafika karibu tani moja. | In a good month we reach about one tonne. |
| A3 | 0:14–0:24 | Lakini barabara kutoka packing shed ni mbaya, buyers hawawezi kufika kwetu. | But the road from the packing shed is bad; buyers can't reach us. |
| A4 | 0:24–0:36 | Organic bado inaendelea, Fairtrade hatujaanza, na mnunuzi wa Ulaya anataka vyote viwili. | Organic is still in progress, we haven't started Fairtrade, and a European buyer wants both. |
| A5 | 0:36–0:47 | Nimesikia cooperative kubwa ya asali Kitui. Tungeungana kama KNCCI ingetuunganisha. | I've heard of a big honey cooperative in Kitui. We would join up if KNCCI connected us. |

Labels:

| Sec | Type | Activity | Industry (source) | Product | Place (source) | Market (source) | Issue / Ask / Fact | Conf. |
|---|---|---|---|---|---|---|---|---|
| A1 | Identity | Bee farmer ("mfuga nyuki") | Honey (speech) | Acacia, comb | Wamunyu, Machakos (speech) | — | — | 0.97 |
| A2 | Fact | Bee farmer | Honey (speech, inherited from A1) | Honey | Wamunyu (profile) | — | Fact: ~1,000 kg/month, seasonal ("mwezi mzuri") | 0.90 |
| A3 | Complaint | — | Honey | — | Shed road, Wamunyu (speech) | Domestic – visiting buyers (speech: "buyers…kufika kwetu") | Issue: roads | 0.92 |
| A4 | Complaint | — | Honey | — | Wamunyu (profile) | Europe (speech: "Ulaya") | Issue: certification. Organic in progress, Fairtrade not started | 0.94 |
| A5 | Ask | — | Honey | Honey | Kitui named as other place (speech); speaker place Wamunyu | Europe (join context, see rule V8) | Ask: collaboration / aggregation with Kitui | 0.85 |

### 6.2 The full seed of sections

Every speaker has an identity section (facts) plus complaint or ask sections. "Domestic" includes visiting buyers. One row per section.

| Sec | Speaker (profile sector) | Speech industry | Place (gazetteer) | Market | Type | Issue / ask / fact | Short quote (orig.) |
|---|---|---|---|---|---|---|---|
| A1–A5 | Amina Hassan, Savanna Gold (Honey) | Honey | Machakos › Mwala › Wamunyu | see 6.1 | | roads; certification; ask collaboration | see 6.1 |
| K1 | Mutua Ndeti, Kitui Blossom (Honey) | Honey | Kitui › Mutomo | — | Identity | Table and creamed honey | "Sisi ni cooperative ya wafugaji nyuki Mutomo" |
| K2 | Kitui Blossom | Honey | Mutomo | Europe | Complaint | **visibility**: buyers cannot find us | "Buyers wa Ulaya hawatujui" |
| K3 | Kitui Blossom | Honey | Mutomo | Europe | Fact | Organic + Fairtrade held (fact, not complaint) | "Tuna Organic na Fairtrade tayari" |
| J1 | Jane Mwende, Mwala Hives (**Livestock**) | **Honey** | Machakos › Mwala › Mwala | — | Identity | Keeps hives | "Nina mizinga thelathini" |
| J2 | Mwala Hives | Honey | Mwala | Domestic | Complaint | roads | "Barabara ya soko ni mbovu" |
| J3 | Mwala Hives | Honey | Mwala | Domestic | Complaint | price at local market | "Bei ya asali sokoni iko chini" |
| I1 | Isiolo Drylands (Honey) | Honey | Isiolo › Kinna | — | Identity | Wild honey | "We harvest wild honey around Kinna" |
| I2 | Isiolo Drylands | Honey | Kinna | No buyer yet | Complaint | export documents not started | "We have no papers for export yet" |
| I3 | Isiolo Drylands | Honey | Kinna | No buyer yet | Ask | mentor | "We need someone to guide us first" |
| T1–T2 | Tugen Gold (Honey) | Honey | Baringo › Kabarnet | Domestic | Id; Complaint | roads | "Barabara ya Kabarnet…" |
| D1–D3 | Kabarnet Milk (Dairy) | Dairy | Baringo › Kabarnet | Domestic | Id; Complaint; Complaint | roads; spoilage (**linked to D2**) | "Maziwa yanaharibika njiani" |
| G1–G2 | Marigat Greens (Horticulture) | Horticulture | Baringo › Marigat | Domestic | Id; Complaint | roads | |
| C1–C2 | Kabarnet Cereals (Cereals) | Cereals | Baringo › Kabarnet | Domestic | Id; Complaint | roads | |
| X1–X2 | Kabarnet Tailor (Textiles) | Textiles | Baringo › Kabarnet | Domestic | Id; Complaint | finance (no roads) | |
| F1–F2 | Manyatta Fish (Fisheries) | Fisheries | Kisumu › Manyatta | **Gulf** | Id; Complaint | refrigeration | "Samaki inaharibika bila friji" |
| KD1–KD2 | Kisumu Dairy Fresh (Dairy) | Dairy | Kisumu (town) | Domestic | Id; Complaint | refrigeration | |
| KG1–KG2 | Kisumu Greens (Horticulture) | Horticulture | Kisumu (town) | Domestic | Id; Complaint | refrigeration | |
| L1–L2 | Lake Trader (Fisheries) | Fisheries | Kisumu (town) | **Gulf** | Id; Complaint | refrigeration | |
| P1–P2 | Kisumu Pack (Packaging) | Packaging | Kisumu (town) | Domestic | Id; Complaint | packaging (no refrigeration) | |

14 speakers. 5 counties. Elena's requirement (R-ELENA: honey, ~2,000 kg/month, Organic + Fairtrade, Europe/Sweden) sits outside the corpus and is joined on industry = honey and market = Europe.

**[I] Gazetteer note.** Wamunyu is, to my reading, a ward inside Mwala sub-county. If KNCCI's place list confirms it, Amina and Jane share a sub-county. The check totals do not change, because Machakos is the county unit in every check total. Q7 asks KNCCI for the authoritative list.

---

## 7. Public pages

Visibility codes used in every profile table: **Pub** anyone · **Sig** signed-in, cleared counterparty · **Int** counterparty after KNCCI introduction · **Self** the member · **Cty** county officer, own county only · **K** national secretariat.

### P1 · Marketplace (front door)

**Page.** Anyone. *Which Kenyan businesses offer what, where?*
**Why.** The front door is supply, not a form. Without it, Soko is an internal tool and Kitui Blossom stays unfindable.
**Layout.** A search bar across the top ("product, county, or certificate"). Below, a result grid of business cards: name, county, sector, top product photo, monthly capacity band, certificate status chips. No prices, no cart. A "Sign in to request an introduction" link on every card.

**Tab · Businesses**
- **Sees.** Cards for every member whose profile is *published* (verified identity + at least one product). 14 sample cards; honey shows 3 (Savanna Gold, Kitui Blossom, Isiolo Drylands). Mwala Hives appears under *Livestock* until verification resolves (see K9).
- **Does.** Type a query; filter by sector, county, certificate (active only), capacity band, export experience. Open a card → P2.
- **Logic.** A business is listed if `published = true` and not `held`. Text query matches name, products, sector, county. Certificate filter counts only status *active* (verified). Sort default: verified first, then profile completeness, then alphabetical. No paid placement exists.
- **Writes.** Anonymous usage event (query, filters, card opened) with no identity. Counted in K4·Search trail as "public, anonymous".
- **Reads from.** M2 (all profile tabs), K9 (published/held flags).
- **Hidden.** Contact details, document files, voice, member's own demand view, any complaint.
- **Empty.** "No business matches. Try fewer filters." Lists the filter that removed the most results.
- **Presenter.** Type "honey". Three cards. Point to the chips: Kitui has Organic and Fairtrade green; Savanna has Organic amber.

**Tab · Sectors**
- **Sees.** A list of sectors with counts of published businesses and counties covered.
- **Does.** Open a sector → Businesses tab pre-filtered.
- **Logic.** Count published members by `sector`, distinct counties by `place.county`.
- **Writes.** Anonymous usage event.
- **Reads from.** M2·Identity.
- **Hidden.** Unpublished members.
- **Empty.** Sector hidden if zero published members.
- **Presenter.** Honey: 3 businesses, 3 counties.

**Tab · Map**
- **Sees.** Kenya by county, shaded by number of published members; pins at locality level if the member set a pin and allowed public pin display (default off: county centroid only).
- **Does.** Click county → filtered list.
- **Logic.** Counts by county. Pin precision rule: public sees county unless member opted into locality.
- **Writes.** Anonymous usage event.
- **Reads from.** M2·Place.
- **Hidden.** Exact GPS.
- **Empty.** County shown unshaded with "No published members yet".
- **Presenter.** Click Machakos: Savanna Gold appears.

**Tab · Events**
- **Sees.** Upcoming chamber events: Mombasa Trade Week, 18–20 Nov 2026 (sample).
- **Does.** Open event; see sector clusters and exhibitors who opted to be listed.
- **Logic.** Events with `public = true`. Exhibitor list from M7 registrations with `listed = true`.
- **Writes.** Nothing.
- **Reads from.** K6·Events, M7.
- **Hidden.** Outcomes, contact counts.
- **Empty.** "No upcoming events published."
- **Presenter.** Open Mombasa; honey cluster shows three names.

**Connection.** P1 reads M2 and K9 so that a verification decision in K9 changes what a stranger sees here; its anonymous events feed K4·Search trail.

### P2 · Public business page

**Page.** Anyone; richer for signed-in counterparties (see B3, which is the same record seen through Interface 2). *What does this business offer, and can it be trusted?*
**Why.** The business's shop window, without a till.
**Layout.** Header: name, county, sector, membership badge, verification badge. Hero: product photos. Primary action: "Request an introduction through KNCCI" (sign-in required).

Tabs: **Offer** (products, unit, monthly volume, minimum practical quantity, season; no price) · **Documents** (status chips only: verified / submitted / in progress / not started / missing / expired) · **Place** (county map, locality if opted in, cold-chain and packing capability) · **Events** (upcoming events where the member is exhibiting).
For each: **Sees** the field set named; **Does** open photos, switch product; **Logic** fields where visibility includes Pub (table in §8 M2); **Writes** anonymous view event; **Reads** M2, M4, M7; **Hidden** files, contacts, voice, introductions; **Empty** "This business has not added products yet" (and the page is not published until it has one); **Presenter** open Savanna Gold → Documents: KEBS verified, HACCP verified, Organic in progress, Fairtrade not started.

**Connection.** Reads M2/M4/M7; writes view events to K3·Activity (aggregated) and K4·Search trail.

### P3 · Sign in

**Page.** Anyone. One view, no tabs. *Who are you here as?*
**Layout.** MVP: three large cards (Business or farmer · Buyer, investor or partner · KNCCI) and a person picker of sample users under each: Amina, Mutua, Jane, Isiolo Drylands; Elena, Yusuf, Wanjiku, Peter; KNCCI National Secretariat, KNCCI Machakos officer. A visible "Reset demo data" link.
**Logic.** Choosing a person sets `session.user_id` and role in local storage and routes to M1, B1 or K1. Real system: phone/email one-time code for members (linked to ERP membership number), organisation sign-up with KNCCI clearance for counterparties, staff single sign-on.
**Writes.** Session only. **Empty.** n/a. **Presenter.** Pick Amina; land on M1.

---

## 8. Interface 1 — Businesses and farmers

### 8.0 The business profile (field design)

Who fills: **M** member · **K** KNCCI · **S** system. Edit: who may change it after creation. MVP column: ✓ shown, ○ sample value only, — later.

| Field | Tab (M2) | Collected as | Fills | Edits | Visible to | MVP |
|---|---|---|---|---|---|---|
| Trading name | Identity | typed | M | M (K approves change) | Pub | ✓ |
| Legal name, registration no. | Identity | typed + certificate photo | M | K | K, Cty | ○ |
| KNCCI membership no. & status | Identity | from ERP | S | S | Pub (badge) | ○ |
| Sector (chamber list) | Identity | pick | M | M | Pub | ✓ |
| Product family (finer) | Identity | pick, multi | M | M | Pub | ✓ |
| Production system (farm, cooperative, processor, trader, service) | Identity | pick | M | M | Pub | ✓ |
| Year started | Identity | typed | M | M | Pub | ✓ |
| Story (≤600 chars) | Identity | typed or dictated | M | M | Pub | ✓ |
| Contact person, role | Identity | typed | M | M | Int, K | ✓ |
| Phone, email | Identity | typed, verified by code | M | M | Int, K | ✓ |
| Languages the contact speaks | Identity | pick | M | M | Sig | ✓ |
| County › sub-county › ward › locality | Place | pick from gazetteer | M | M (K confirms) | Pub (county), Sig (ward) | ✓ |
| Map pin | Place | tap on map | M | M | K; Pub only if opted in | ✓ |
| Cold-chain capability | Place | pick (none / cool room / reefer access) | M | M | Sig | ✓ |
| Packing / processing capability | Place | pick + photo | M | M | Sig | ✓ |
| Products (name, photos, description, unit, monthly volume, minimum practical quantity, season months, quality notes) | Products | typed + photos | M | M | Pub | ✓ |
| Licences and certificates (type, issuer, status, expiry, file) | Licences | status + photo/PDF | M uploads; K sets *verified* | K | Status Pub; file K, Int-with-permission | ✓ |
| Export experience (countries, years) | Markets | typed | M | M | Sig | ✓ |
| Target markets | Markets | pick (domestic, EAC, COMESA, Gulf, Europe, Asia, N. America) | M | M | Sig | ✓ |
| Export readiness stage | Markets | computed (see rule) + K override | S/K | K | Sig | ✓ |
| Seeking: investment / mentorship / aggregation partners | Markets, Investment | toggles | M | M | Sig (investment), K (mentorship) | ✓ |
| Investment: amount band, instrument, use of funds, stage | Investment | typed/pick | M | M | Sig (investors only) | ✓ |
| People (headcount, women/youth share) | People & seasons | typed | M | M | K (aggregate only outside) | ○ |
| Season calendar | People & seasons | month picker | M | M | Pub | ✓ |
| Voice consent settings | Voice | toggles | M | M | Self, K | ✓ |
| Completeness % | header | computed | S | — | Self, K | ✓ |
| Verification state | header | K decision | K | K | Pub (badge) | ✓ |

**Export readiness rule [P].** Stage 0 *Getting started*: no export document active. Stage 1 *Building*: at least one product standard (e.g. KEBS) active. Stage 2 *Export-capable*: Stage 1 + food-safety (e.g. HACCP) or equivalent active + export experience or a target market named. Stage 3 *Market-ready for X*: Stage 2 + every certificate required by a specific live requirement active. Stage 3 is computed per requirement, never as a global badge. Savanna Gold: Stage 2. Kitui Blossom: Stage 2, and Stage 3 for R-ELENA. Isiolo Drylands: Stage 0.

---

### M1 · Member home

**Page.** Signed-in member. *Am I visible, what is asked of me, and what changed?*
**Why.** Members return when something happened. Without it, the profile is a one-off form.
**Layout.** Three counters on top (views this month, times shortlisted, introductions waiting), then a task list. Primary action: the top task.

**Tab · Today**
- **Sees.** "Your profile was opened 11 times by signed-in buyers this month; shortlisted 2 times; 1 introduction is waiting for your answer." Below: new requirements in your sector (count), next event.
- **Does.** Click a counter → M3·Fit check or M8. Click requirement count → M5.
- **Logic.** Views = usage events `view_business` where `business_id = me` and actor is a signed-in counterparty, this calendar month. Shortlisted = distinct counterparties with this business in a shortlist. Waiting = M8 introductions in status *Awaiting member*.
- **Writes.** Nothing.
- **Reads from.** B2, B3 usage events; K5 statuses; B4 requirements.
- **Hidden.** Which buyer viewed (identity stays hidden until introduction). Region is shown ("Northern Europe").
- **Empty.** "Nobody has opened your profile yet. Profiles with photos and verified documents are opened more." Link to M2.
- **Presenter.** As Amina after Elena's demo search: views up by 1, shortlisted 1, introduction waiting 1.

**Tab · Visibility**
- **Sees.** A short line chart of weekly views; the top 3 searches that surfaced the profile (e.g. "organic honey 2000 kg").
- **Does.** Hover week; click search → M5 filtered to matching requirement.
- **Logic.** Search events where this business appeared in results; group by normalised query.
- **Writes.** Nothing. **Reads from.** B1, B2 usage. **Hidden.** Searcher identity. **Empty.** "No searches have found you yet." **Presenter.** Show "organic Fairtrade honey" as a search that surfaced Savanna.

**Tab · Tasks**
- **Sees.** Tasks from KNCCI and system: "Confirm what you do: your voice note says bees, your profile says livestock" (Jane); "Upload Organic certificate progress letter" (Amina); "Answer an introduction" (Amina).
- **Does.** Each task opens the exact page and field.
- **Logic.** Union of open K9 items for this member, M8 waiting items, and missing fields that block publication.
- **Writes.** Opening a task logs `task_opened`. Completing it closes the K9 item or advances M8.
- **Reads from.** K9, K5, M2. **Hidden.** Internal secretariat notes. **Empty.** "Nothing to do." **Presenter.** Sign in as Jane; task "Confirm what you do" → M9·My sections, identity confirm.

**Connection.** M1 reads B-side usage and K-side queues so that action in B2 or K9 shows here; it writes only task-open events.

### M2 · Edit profile

**Page.** Member (own profile); K can edit verification fields. *Is my commercial identity complete and true?*
**Why.** The profile is the operating picture a buyer reads and the row KNCCI joins on.
**Layout.** Left: tab list with completeness ticks. Centre: the form for one tab. Right: live preview of the card as P1 shows it. Save per tab; nothing is lost on tab switch.

**Tab · Identity.** Sees fields in §8.0 marked Identity. Does: edit, save. Logic: name change after verification goes to K9·Profile claims; sector change after a speech disagreement resolves that disagreement. Writes member record; K3·Profile updates; P1 card updates. Reads ERP membership status. Hidden: nothing of others. Empty: guided first-run ("Tell us your business name and what you do. You can also say it in a voice note."). Presenter: Amina's sector already Honey; show the preview.

**Tab · Place.** Sees gazetteer pickers and a map. Does: pick county → sub-county → ward → locality; drop pin; set public precision. Logic: only gazetteer values are accepted; "my place is not listed" creates a K10·Gazetteer request instead of free text. Writes `place_id`; K2·Map and K7 joins use it. Hidden: nothing. Empty: county required to publish. Presenter: Machakos › Mwala › Wamunyu.

**Tab · Products.** Sees product list with photos. Does: add product; photos (up to 6); unit; monthly volume; minimum practical quantity; season months; quality notes. Logic: volume must be a number with unit; a product is "complete" with ≥1 photo, volume, unit, season. Writes product rows; feeds B2 matching and M4. Hidden: no price field on public; optional "indicative price, shared after introduction" goes to Int only. Empty: "Add your first product — a phone photo is enough." Presenter: Savanna acacia honey, 1,020 kg/month, minimum 200 kg, Oct–Mar main season.

**Tab · Licences & certificates.** Sees a row per document type relevant to the sector (honey: KEBS, HACCP, Organic, Fairtrade, export permit/registration as KNCCI specifies) with status chip and expiry. Does: upload photo/PDF; mark "in progress" with a note; set expiry. Logic: member can set *submitted*, *in progress*, *not started*; only KNCCI can set *verified*; expiry date passes → *expired* automatically. Writes document row; creates K9·Documents item on upload. Hidden: other members' files. Empty: each expected document shows *missing*. Presenter: Amina uploads an Organic "in progress" letter → K9 queue count +1.

**Tab · Markets & readiness.** Sees target markets, export experience, computed readiness stage with the rule shown in a sentence. Does: pick markets; toggle seeking aggregation/mentorship. Logic: readiness rule §8.0. Writes; M5 uses markets to rank requirements; K7 uses profile markets only as fallback, marked "from profile". Empty: "Name at least one market to see relevant demand." Presenter: Savanna = Stage 2 "Export-capable"; sentence: "Stage 3 for Europe needs Organic and Fairtrade active."

**Tab · Investment.** Sees toggle "seeking investment", amount band, instrument (equity, debt, revenue share, grant-matched), use of funds, stage. Logic: visible only to signed-in investors (B role investor). Writes; B1·Investment openings. Empty: off by default. Presenter: Thika Grove Nuts (sample) seeking equity, KES 15–30 m band.

**Tab · People & seasons.** Sees headcount, share women and youth, season calendar. Logic: people data is shown outside KNCCI only as aggregate. Writes; K14 county notes. Empty: optional. Presenter: skip in demo.

**Tab · Voice & what's public.** Sees the three consent switches (§16) and a list of notes with where each may appear. Does: change consent; withdraw a note. Logic: withdrawing removes the note's sections from future aggregates and from the KNCCI desk; already-published briefings keep their counts but drop the name. Writes consent record; K10·Consent register. Empty: "You haven't recorded yet." Presenter: show that complaint audio never appears on P2.

**Connection.** M2 writes the member record that P1, P2, B1–B3, K2, K3 and every K7 join read; uploads open K9 items.

### M3 · How buyers see me

**Page.** Member. *What does a buyer actually see, and do I fit what they want?*
**Why.** Publishing into a void is not empowerment (brief §4.2.3).
**Layout.** The profile rendered exactly as the chosen viewer sees it, with a viewer switch as tabs.

**Tab · Public.** Sees P2 as a stranger sees it. Logic: fields with Pub. Writes nothing. Presenter: no phone number visible.
**Tab · Signed-in buyer.** Sees B3 as Elena would see it, including Documents status, ward, cold chain, languages. Logic: fields with Sig. Presenter: same page Elena opens later.
**Tab · After introduction.** Sees contact person, phone, email, and any files the member allowed. Logic: fields with Int; files only where member ticked "share after introduction".
**Tab · Fit check.** Sees each live requirement in the member's sector as a row with the explained match for *this* business, the same reasons B2 shows the buyer. Does: open "what would change my fit" (e.g. "Fairtrade not started: −30 points on this requirement"). Logic: runs the B2 match rule (§9 B2) with this member fixed; requirement identity anonymised to region and organisation type. Writes `fit_check_viewed`; K3·Activity. Reads B4 requirements. Hidden: buyer name, organisation, country (region only). Empty: "No live requirements in your sector." Presenter: Amina sees "Northern Europe food importer — honey ~2,000 kg/mo, Organic + Fairtrade: you rank 2 of 3; you could cover ~51% alone; Fairtrade not started."

**Connection.** Reads M2 and B4 through the same rule as B2, so the member sees the same reasons the buyer sees.

### M4 · Offerings

**Page.** Member. *What exactly am I offering, and when?*
**Why.** "An offer" is different from "a product": a monthly supply, a seasonal lot, an investment opening. Buyers match on offers.
**Layout.** List of offers, each a card with type, quantity, period, product link.

**Tab · Live offers.** Sees offers (type: monthly supply / seasonal lot / processing capacity / investment opening / partnership). Does: add, pause, end. Logic: an offer must link a product (or the investment tab). Paused offers are hidden from B2. Writes offer rows; B2 matches on offer quantity if present, else product monthly volume. Empty: "Your products are shown; add an offer to say what you can commit." Presenter: Savanna "Monthly supply, 800–1,000 kg, Oct–Mar."
**Tab · Season calendar.** Sees a 12-month grid of offer availability. Does: toggle months. Logic: months with any active offer. Writes; B2 penalises requirements outside season (shown as reason). Presenter: honey low in Apr–Jun.

**Connection.** Writes offers that B2 matches and K4·Requirements compares against demand.

### M5 · Market demand

**Page.** Member. *What are buyers and investors asking for, and where do I stand?*
**Why.** The member sees the market side without a stranger's phone number.
**Layout.** A list of anonymised requirements with a fit badge per row.

**Tab · Requirements.** Sees live requirements in the member's sector and adjacent product families: product, volume, certificates, market region, organisation type, posted month. Does: filter by market; "I'm interested" (sends a signal to KNCCI, not to the buyer). Logic: requirement status *active*, buyer allowed it to be shown anonymised (default yes). Writes `interest_signal` → K5·Request detail as "members who signalled interest". Hidden: buyer identity, country (region only), exact dates. Empty: "No live requirements in honey yet. KNCCI posts buyer-mission demand here too." Presenter: Amina sees the honey requirement and taps "I'm interested".
**Tab · My fit.** Same as M3·Fit check, sorted by fit.
**Tab · By market.** Sees counts of active requirements by market region in my sector, and how many name each certificate. Logic: count requirements; certificates named by share ("2 of 2 Europe honey requirements name Organic"). Presenter: in the sample, 1 Europe honey requirement (Elena) and 0 Gulf honey requirements.
**Tab · What blocks me.** Sees the top missing items across requirements I almost fit. Logic: for requirements where my score ≥ 40 but < 80, list each failed criterion; count across requirements. Writes nothing; links to M2 tab or M6·Mentorship. Presenter: "Fairtrade not started — blocks 1 requirement."

**Connection.** Reads B4 (anonymised) and the B2 rule; interest signals reach K5 so the introductions officer sees supply that wants the deal.

### M6 · Peers and collaboration

**Page.** Member. *Who could I learn from, combine with, or be mentored by?*
**Why.** Aggregation and mentorship are chamber work (brief §4.1).
**Layout.** Cards of peers, never a feed.

**Tab · Near me.** Sees members in the same sector within the same county and adjacent counties; name, product, volume band, readiness. Logic: published members, same industry, county distance via gazetteer adjacency. Writes `peer_viewed`. Hidden: peer contacts, voice. Presenter: Amina sees Kitui Blossom (adjacent county). Mwala Hives does not appear yet, because its profile still says livestock; after KNCCI confirms the disagreement in K9, Mwala appears here as a honey peer in the same sub-county.
**Tab · Aggregation.** Sees offers KNCCI or the system proposes: "Two honey businesses could together meet a Europe requirement." Does: "Ask KNCCI to explore aggregation with Kitui Blossom." Logic: §15 aggregation rule. Writes aggregation request → K5·Aggregations. Presenter: Amina requests aggregation with Kitui; this mirrors her voice ask A5.
**Tab · Mentorship.** Sees "Ask for a mentor" with issue picker pre-filled from your own sections (e.g. Isiolo: export documents). Logic: §15 mentor match. Writes mentorship request → K5·Mentorships and B8. Presenter: as Isiolo, request; Peter is the proposed match.
**Tab · Circles.** Sees moderated learning circles (e.g. "Honey export certification circle, Dec 2026", run by KNCCI). Does: join. Logic: KNCCI creates circles from K7 patterns. Writes membership. Presenter: certification clinic created from K7·Briefing.

**Connection.** Writes requests to K5 that KNCCI turns into introductions; reads K7-driven circles.

### M7 · Events

**Page.** Member. *Which events, where is my sector, and how did it go?*
**Layout.** Event cards; in an event, a floor map with the sector cluster highlighted.

**Tab · Upcoming.** Sees events; Does register (product to show, stand needs). Logic: event open for registration. Writes registration → K6·Events. Presenter: Amina registers for Mombasa Trade Week.
**Tab · My stand.** Sees floor plan, my stand in the honey cluster, distance band from entrance. Logic: K6 assigns stand by sector cluster. Reads K6·Floor plan. Hidden: other exhibitors' outcomes. Empty: "Stand not yet assigned."
**Tab · Day log.** Sees per day: contacts (count), meetings held, opportunities open, a quick voice note button tied to the event day. Does: tap +1 contact; log meeting (counterparty type, not necessarily name); record note. Logic: self-reported; meeting rows booked via B6 appear automatically. Writes event outcome rows → K6·Placement vs outcome. Presenter: log 4 contacts on day 1.
**Tab · After.** Sees "How did it go?" two questions plus voice; follow-ups still alive. Writes reflection (text or voice → M9 pipeline with event tag). Presenter: record "the honey cluster helped."

**Connection.** Writes outcomes K6 compares against distance; voice notes enter K7 tagged with event.

### M8 · Introductions

**Page.** Member. *Who wants to meet me through KNCCI, and what is the status?*
**Layout.** Board of introductions by status.

**Tab · Waiting for me.** Sees anonymised request: "A Northern Europe food importer asks for ~2,000 kg/mo organic Fairtrade honey. KNCCI recommends you as part of an aggregation." Does: Accept (consent to share my contact with this party, abroad), Decline, Ask KNCCI a question. Logic: K5 moved status to *Awaiting member*. Writes decision; on accept, K5 can mark *Introduced*. Hidden: buyer identity until introduced. Presenter: Amina accepts.
**Tab · Live.** Sees introduced parties now named: Elena Vogt, Nordic Pantry, Sweden, with contact, and the line "Continue directly. KNCCI keeps only the status." Does: report outcome (talking / sample sent / deal / no fit). Writes status update → K5. Presenter: name appears only after K5 action.
**Tab · Closed.** Sees past introductions with outcome. Empty: "No introductions yet."

**Connection.** M8 and B5 are two windows on the same K5 record.

### M9 · Voice (member)

**Page.** Member. *What did I say, how was it understood, and what came back?*
**Why.** The hearing begins here and must return here.
**Layout.** A large round record button dominates the Record tab.

**Tab · Record**
- **Sees.** Consent card first time (three switches, plain language, Swahili and English). Then the record button, language hint (Swahili / English / mixed), and "tie to: my business / a product / an event day / general".
- **Does.** Hold to record (≤ 3 min); replay; send; delete before sending. MVP: "Use sample note" plays Amina's prepared 47-second note.
- **Logic.** Sending requires the "KNCCI hearing" consent on; quoting and public-clip switches are separate and default off.
- **Writes.** Recording row (audio blob locally in MVP), consent snapshot; triggers simulated pipeline (transcript → cut → labels after 2 seconds, labelled *simulated*).
- **Reads from.** M2 consent.
- **Hidden.** Other members' audio.
- **Empty.** n/a.
- **Presenter.** Use sample note; watch status go *Received → Transcribed (simulated) → Cut into 5 sections*.

**Tab · My transcripts.** Sees each note: original text, English beside it, play. Does: flag a transcription error. Logic: transcript stored per recording. Writes correction → K9·Label corrections. Empty: "No notes yet."

**Tab · My sections.** Sees the 5 coloured sections of Amina's note with labels in plain words ("about the road", "about certificates, for Europe"). Does: correct a label (pick from list); confirm identity when speech disagrees with profile ("Your note says you keep bees. Your profile says livestock. Which is right?" → *Bees* / *Livestock* / *Both*). Logic: corrections overwrite labels and stay marked as corrections; identity answer updates profile sector only after K9 confirms if the business is already verified. Writes correction or identity answer → K9. Presenter: as Jane, answer *Bees* → K9 item moves to "member confirmed".

**Tab · Briefings.** Sees published industry and county briefings that include this member's industry or county; themes of the member's own notes. Logic: briefings with `published_to_members = true`; never names unless the person consented to quotation. Presenter: Amina sees "Honey: certification clinic for Europe-facing exporters, Dec 2026."

**Connection.** M9 writes recordings and corrections that become the sections K7 reads; it reads published briefings from K8 so hearing comes back.

---

## 9. Interface 2 — Buyers, investors and partners

### 9.0 Counterparty profiles (three designs, not one form)

**Buyer profile** (Elena, Yusuf)

| Field | Where | Collected as | Fills | Edits | Visible to | MVP |
|---|---|---|---|---|---|---|
| Name, role | B account › Profile | typed | Buyer | Buyer | K; members after introduction | ✓ |
| Organisation, website | Profile | typed | Buyer | Buyer (K re-clears on change) | K; members after introduction | ✓ |
| Organisation type (importer, retailer, processor, distributor, hotel/caterer, agent) | Profile | pick | Buyer | Buyer | K; members see type always | ✓ |
| Country | Profile | pick | Buyer | Buyer | K; members see region only before introduction | ✓ |
| Sectors sourced | Profile | pick | Buyer | Buyer | K | ✓ |
| Typical volumes, incoterms preferred | Profile | typed | Buyer | Buyer | K | ○ |
| Certificate requirements (standing) | Profile | pick | Buyer | Buyer | K; anonymised in M5 | ✓ |
| Clearance status (pending / cleared / suspended) | header | K decision | K | K | Buyer, K | ✓ |
| Requirements | B4 | typed or sentence | Buyer | Buyer | K; anonymised M5 | ✓ |
| Usage trail (searches, views, shortlists, requests) | — | behaviour | S | — | K only; the buyer sees their own history | ✓ |

**Investor profile** (Wanjiku) adds: fund or firm, thesis (sectors, stage), ticket size band, instruments, geography in Kenya, impact criteria, and a "show me investment openings" switch. Investors see the Investment tab of member profiles; buyers do not. Members see "an investor (East Africa, equity)" until introduction.

**Partner / mentor profile** (Peter) adds: organisation, expertise tags drawn from the same **issue list** used in hearing (certification, export documents, cold chain, finance…), sectors known, hours per month offered, languages, counties willing to travel to. Matching on the issue list is what lets Peter be matched on what Isiolo *said*, not only on a ticked sector.

### B1 · Discover

**Page.** Signed-in, cleared counterparty. *Which businesses am I cleared to see, and where are they?*
**Why.** Browsing builds trust before asking.
**Layout.** P1's layout with richer cards (ward, readiness stage, cold chain, languages). Primary action: "Ask the assistant" → B2.

**Tab · Browse.** Sees all published members (14). Does: filters (sector, product family, county, certificate active, readiness stage, capacity band, cold chain, export experience); open → B3; save to a shortlist. Logic: as P1 plus Sig fields; readiness filter uses the §8.0 stage. Writes `search` and `view_business` events with actor id → K4·Search trail. Hidden: contacts, files, voice, introductions of others. Empty: "No business matches; widen county or capacity." Presenter: Elena filters Honey + Organic active → Kitui only; removes the certificate filter → three.

**Tab · Map.** Sees member pins (ward precision) coloured by sector; a sector toggle. Does: click a county; lasso a region. Logic: published members with place_id. Writes view events. Hidden: exact GPS unless member opted in. Presenter: honey across Machakos, Kitui, Isiolo.

**Tab · Investment openings** (investors only). Sees members with "seeking investment" on: amount band, instrument, use of funds, stage. Logic: M2·Investment where on; visible to role investor. Writes events. Hidden from buyers. Empty: "No members are currently seeking investment in this filter." Presenter: Wanjiku sees Thika Grove Nuts, equity, matches her thesis (nuts/processing, KES 15–30 m).

**Connection.** Reads M2/M4; every action is a usage event in K4.

### B2 · Assistant and shortlist

**Page.** Counterparty. *Who can supply what I need, why, and does the total cover it?*
**Why.** The core of the letter: discovery and matching with reasons.
**Layout.** Left: the ask (a sentence box and the structured fields it fills). Right: ranked results with reason lines. Below: coverage line.

**Tab · Ask**
- **Sees.** A sentence box: "What are you looking for?" and fields that fill as the sentence is parsed: product, monthly volume, certificates, market, region, business type.
- **Does.** Type "2,000 kg a month of organic Fairtrade honey for Sweden"; correct any field; Save as requirement (→ B4); Run.
- **Logic.** MVP parser is rules, not a model: number + unit → volume; certificate names from a list; product from the product-family list; country → market region. Generative parsing in the real system is labelled "Generated, check the fields". The fields, not the sentence, drive the match.
- **Writes.** `search` event with parsed fields; optional requirement row.
- **Reads from.** Product, certificate and gazetteer lists (K10).
- **Hidden.** Nothing about members beyond Sig.
- **Empty.** Example asks shown.
- **Presenter.** Type Elena's sentence; fields fill: Honey, 2,000 kg/month, Organic + Fairtrade, Europe.

**Tab · Shortlist (ranked)**
- **Sees.** Ranked cards with score, reason lines, gap lines, and gates.
- **Does.** Add to compare; request introduction (→ B5); follow; hide.
- **Logic. The match rule [P].** A business enters if its product family matches. Score out of 100:
  - Product family match: 20.
  - Certificates: 40, split equally across the certificates required. Each counts by status: verified active 100%, submitted 50%, in progress 25%, not started/missing/expired 0.
  - Volume: 20 × min(1, offered ÷ required). Offered = active offer quantity, else product monthly volume.
  - Trust: 5 if identity verified + 5 if readiness stage ≥ 2.
  - Season: 10 if the offer covers the months needed (or the requirement is year-round and the product has ≥ 6 months).

  Applied to R-ELENA (2 certificates, 20 points each):

  | Business | Product | Organic | Fairtrade | Volume | Trust | Season | **Score** |
  |---|---|---|---|---|---|---|---|
  | Kitui Blossom | 20 | 20 (active) | 20 (active) | 20×1,580/2,000 = 15.8 → 16 | 10 | 10 | **96** |
  | Savanna Gold | 20 | 5 (in progress) | 0 (not started) | 20×1,020/2,000 = 10.2 → 10 | 10 | 10 | **55** |
  | Isiolo Drylands | 20 | 0 | 0 | 20×280/2,000 = 2.8 → 3 | 5 (stage 0) | 10 | **38** |

  Reason lines are generated from the same arithmetic: Kitui "Both certificates active and verified. Covers 79% of volume alone." Savanna "KEBS and HACCP verified. Organic in progress; Fairtrade not started. Covers 51% alone. Possible aggregation partner." Isiolo "Early stage. No export documents yet. KNCCI is offering mentorship. Not available for export introductions."
  **Gate:** a business at readiness stage 0, or flagged by KNCCI "mentoring route", shows a grey band and no "Request introduction" button. This is the page that stops Isiolo being sent to Elena.
- **Writes.** `shortlist_add`, `follow`, `hide` events → K4·Shortlists; shortlisted businesses' M1 counters.
- **Reads from.** M2, M4, K9 (verified status), K5 (gate flags).
- **Hidden.** Member contacts; other buyers' shortlists.
- **Empty.** "No business offers this product yet. Save the requirement and KNCCI will tell you when supply appears." (Saving notifies K4·Requirements as unmet demand.)
- **Presenter.** Read the three reasons aloud; point out Isiolo has no button.

**Tab · Coverage**
- **Sees.** Two lines. **Strict** (every required certificate active): "Kitui Blossom ~1,580 kg/month = 79% of 2,000. Shortfall ~420 kg." **Relaxed** (accepts in-progress): "Kitui Blossom and Savanna Gold together ~2,600 kg/month = 130% of 2,000. Only Kitui holds both certificates today."
- **Does.** Toggle strict/relaxed; "Ask KNCCI about an aggregation" (creates a combined introduction request).
- **Logic.** Sort eligible (non-gated) businesses by score; add volumes until requirement met or list ends. Strict includes only businesses whose required certificates are all active. Gated businesses are never added.
- **Writes.** `coverage_viewed`; aggregation request → K5·Aggregations.
- **Reads from.** Shortlist tab.
- **Hidden.** Nothing more than Shortlist.
- **Empty.** "No combination reaches the volume yet; best total shown."
- **Presenter.** Toggle strict → 79%; relaxed → 130%.

**Tab · Compare.** Sees up to 3 businesses side by side: products, volume, each certificate status, readiness, county, cold chain, season. Logic: same fields as B3. Writes `compare` event. Empty: "Add businesses from the shortlist." Presenter: Kitui vs Savanna, certificate rows differ.

**Connection.** B2 reads M2/M4/K9, writes searches, shortlists and requests that K4 and K5 read, and changes M1 counters and M3·Fit check for the businesses shown.

### B3 · Business file (counterparty view)

**Page.** Counterparty. *Is this business real, what does it offer, and why does it fit me or not?*
**Layout.** P2's header and photos; tabs below; primary action "Request introduction" (or the gate band).

**Tab · Offer.** Sees products, offers, volumes, minimum quantity, season. Logic: Sig fields. Writes `view_business` with tab. Presenter: Savanna acacia 1,020 kg.
**Tab · Documents.** Sees each certificate row with status, issuer, expiry, and "verified by KNCCI on date". Does: request to view a file (only after introduction, and only if member allowed). Logic: status from K9; file access check: introduced AND member permission. Writes `doc_status_viewed`, `file_request`. Hidden: files before introduction. Presenter: Kitui: Organic, Fairtrade, KEBS verified.
**Tab · Place.** Sees ward map, cold chain, packing, distance to nearest port/airport as a static note in MVP. Hidden: GPS unless opted in.
**Tab · Fit.** Sees, for each of my saved requirements, this business's score and reason lines (same B2 rule). Logic: B2 rule with this business fixed. Empty: "Save a requirement to see fit." Presenter: Isiolo → Fit: 38, gated, "mentoring route".
**Tab · Events.** Sees upcoming events where this business exhibits and its cluster. Does: book a meeting slot (→ B6).

**Connection.** Reads M2/M4/K9 and the B2 rule; writes view and file-request events to K4 and K3·Activity.

### B4 · Saved requirements

**Page.** Counterparty. *What am I looking for, and what has the chamber found?*
**Layout.** List of requirements with match count and best coverage.

**Tab · Active.** Sees requirement cards: R-ELENA "Honey, 2,000 kg/month, Organic + Fairtrade, Europe — 3 matches, strict coverage 79%, relaxed 130%". Does: edit; pause; allow anonymised display to members (default on); close. Logic: re-runs B2 rule on open. Writes requirement rows → M5 (anonymised), K4·Requirements, K7·Beside demand. Empty: "No saved requirements."
**Tab · Drafts.** Unsaved parses.
**Tab · Closed.** Sees closed requirements with reason (filled through introduction, filled elsewhere, cancelled). Writes reason → K4 and reports.

**Connection.** Each requirement is the demand row that M5, K4 and K7 read.

### B5 · Introductions (counterparty)

**Page.** Counterparty. *What have I asked KNCCI for, and where is it?*
**Layout.** A request form, then a status board.

**Tab · Request.** Sees form pre-filled from B2/B3: business(es), linked requirement, purpose (buy / invest / partner / mentor), message to KNCCI (not to the business), timeline. Does: send. Logic: blocked for gated businesses; aggregation requests list several businesses as one request. Writes intro request → K5 status *Requested*. Presenter: Elena requests Kitui, and a second, aggregation request for Savanna.
**Tab · In progress.** Sees requests with statuses: Requested → KNCCI reviewing → Awaiting member → Introduced. Hidden: member's private answer reasons; secretariat notes.
**Tab · Introduced.** Sees the member's name and contact (after member acceptance), and "Continue directly. KNCCI keeps the status only." Does: report outcome.
**Tab · Closed.** Outcomes.

**Connection.** Same K5 record as M8; status changes are visible on both within the session.

### B6 · Event floor

**Page.** Counterparty. *Where is my sector on the floor, and whom am I meeting?*
**Layout.** A floor plan of the venue with sector clusters coloured; list beside it.

**Tab · Floor.** Sees halls, stands, clusters (Mombasa Trade Week sample: honey cluster in Hall A, stands A4–A6). Does: tap a stand → B3. Logic: K6 stand assignment. Writes view events tagged event.
**Tab · Clusters.** Sees sector list; "Honey: 3 exhibitors, one cluster." Logic: count stands per sector; flag scattered sectors (stands in > 1 hall).
**Tab · My meetings.** Sees booked slots. Does: book slot with an exhibitor (member confirms in M7). Logic: slots from member availability. Writes meeting rows → M7·Day log, K6·Placement vs outcome.

**Connection.** Reads K6 layout; writes meetings that both M7 and K6 count.

### B8 · Mentorship desk (partners)

**Page.** Partner. *Who asked for help I can give?*
**Tab · Matched requests.** Sees requests where the member's issue (from their profile ask or their own spoken sections, with consent) matches my expertise tags. Logic: issue code overlap; ranking by issue match, then sector, then county travel. Isiolo: issue *export documents* (I2) + ask *mentor* (I3) → Peter's tags include export documents → match. Does: offer to mentor (KNCCI confirms). Hidden: audio and quotes; the partner sees "Isiolo Drylands asks for help with export documents" only. Writes offer → K5·Mentorships.
**Tab · My mentees.** Live mentorships with KNCCI check-in dates.
**Tab · My offer.** Expertise tags, hours, counties.

**Connection.** Reads member asks (M6, M9 via K7 issue codes); writes to K5.

### B9 · My voice (counterparty) [P]

**Page.** Counterparty. *What would I tell the chamber about Kenyan supply?*
Tabs: **Record** (same pipeline as M9, English default) and **My notes**. Sections are labelled with the same industry, market and issue codes. They feed K7 as a separate speaker group, "demand voice", never mixed into member counts. See Idea 3 in §17.

---

## 10. Interface 3 — KNCCI desk

### 10.0 Roles inside the desk [P]

| Role | Scope | Sees speaker names | Can verify | Can introduce |
|---|---|---|---|---|
| National secretariat | All counties | Yes | Yes | Yes |
| County chamber officer (e.g. Machakos) | Own county's members; demand anonymised | Own county only; other counties as counts | Own county documents and claims | Proposes; national confirms cross-border introductions |
| Reports officer | All, read-only | Yes, inside desk; never in exports without consent | No | No |

### K1 · Operating home

**Page.** KNCCI. *What needs a person today, and what moved?*
**Layout.** Queue counters across the top; a pulse strip below.

**Tab · Today.** Sees: introductions awaiting review (2: Elena→Kitui, Elena→Kitui+Savanna), verification items (Organic letter from Amina; Mwala disagreement), new recordings (1), stalled introductions (> 10 days in one status). Does: each counter opens its queue. Logic: counts of open items by queue. Writes nothing. Empty: "All queues clear." Presenter: after Elena requests, counter goes 0 → 2.
**Tab · Queues.** Sees all queues with age. Logic: open items sorted by age. 
**Tab · Pulse.** Sees this month: members published, new requirements, searches, introductions made, recordings, top issue nationally ("Roads, 6 of 14 speakers"). Logic: counts from usage events and K7 counting rule.

**Connection.** Reads every queue (K5, K9, K7) so nothing waits unseen.

### K2 · Members

**Page.** KNCCI. *Who is on the platform, where, and how complete?*
**Tab · List.** Sees table: member, county, sector (profile), speech industry (if different, badge), completeness, verification, readiness, published/held. Does: sort, filter, open → K3; hold/unhold. Logic: member records + latest sections. Writes hold flag → P1 hides member. Presenter: Mwala row shows "Livestock | speech: Honey" badge.
**Tab · Map.** Members by county with sector mix. Logic: counts by place_id.
**Tab · Completeness.** Sees which fields are most often missing, by county and sector. Logic: share of members missing each field, with denominator ("Fairtrade not started: 2 of 3 honey members").
**Tab · Sectors.** Members per sector vs requirements per sector (supply-demand ratio).
**Hidden (county officer).** Other counties' members appear as counts only.

**Connection.** Writes hold flags that change P1/B1; reads M2 and K7.

### K3 · One member file

**Page.** KNCCI. *Everything about this member, in one place.*
Tabs:
- **Profile.** All fields including K-only; history of changes. Does: edit verification fields.
- **Documents.** Files viewable; verify / request more / reject with reason → M1·Tasks.
- **Voice.** All the member's notes and sections, playable per span; consent snapshot shown at top. Hidden if the member withdrew.
- **Activity.** Views received, shortlists, searches that surfaced them (counterparty names visible to KNCCI), fit checks opened, interest signals sent.
- **Introductions.** All requests involving the member and outcomes.
- **Events.** Registrations, stand, distance band, outcomes, reflections.
- **Notes.** Secretariat notes (never visible to member or counterparty).

Logic per tab: a filtered read of the global tables by member_id. Presenter: open Savanna Gold → Voice: 5 sections; Activity: viewed and shortlisted by Nordic Pantry.

**Connection.** Read-mostly; verification writes go to M2, P1, B2 trust points.

### K4 · Buyers, investors and partners

**Page.** KNCCI. *Who is asking for Kenyan supply, for what, and what did they do?*

**Tab · Organisations.** Sees each counterparty: organisation, country, type, cleared status, requirements, views, shortlists, requests, last active. Does: clear / suspend; open. Presenter: Nordic Pantry, Sweden, importer, cleared, 1 requirement, 3 views, 2 shortlisted, 2 requests.
**Tab · Requirements.** Sees all requirements with match count, strict and relaxed coverage, and status. Logic: B2 rule per requirement. Unmet demand flagged when strict coverage < 50% or zero matches. Presenter: R-ELENA strict 79%; R-YUSUF (chilled fish, 5,000 kg/month, halal) strict 0% (no fish member has verified cold chain and halal).
**Tab · Search trail.** Sees searches grouped by normalised query, with counts and how many returned zero results. Logic: search events; zero-result searches ranked (they are supply gaps). Hidden: nothing (desk). Presenter: "organic Fairtrade honey" 1 search, 3 results.
**Tab · Shortlists and views.** Sees which businesses are viewed and shortlisted most, and by which countries. Logic: count distinct counterparties per business.
**Tab · Countries.** Sees requirements and requests by counterparty country and market region.

**Writes.** Clearance decisions → B1 access. **Connection.** Reads every B-side event so demand becomes data without the buyer filling an analytics form.

### K5 · Introductions

**Page.** KNCCI. *Which introductions are waiting, live, stalled, or blocked?*
**Layout.** Kanban board by status.

**Tab · Board.** Columns: Requested · KNCCI reviewing · Awaiting member · Introduced · Continuing directly · Closed, plus a side column **Held** (not forwarded). Does: move a card; record note; close with outcome. Logic: allowed moves only forward, except Held; *Introduced* requires the member's acceptance in M8; a gated business cannot enter *Awaiting member* (button disabled, reason shown). Writes status → M8 and B5 simultaneously; timestamp per move. Presenter: move Elena→Kitui to *Awaiting member*; switch to Mutua; accept; back to KNCCI; *Introduced*; switch to Elena; Kitui's contact now visible.
**Tab · Request detail.** Sees the request, the requirement, the B2 score and reasons, coverage, members' interest signals (Amina signalled interest), and the member's relevant **voice sections** (A4 certification, Europe) so the officer knows what Savanna said. Hidden from both parties: secretariat notes and voice.
**Tab · Aggregations.** Sees aggregation requests (Amina's via M6; Elena's via B2 coverage). Logic: an aggregation is one request with several members and one combined volume. Does: propose to members; record lead member.
**Tab · Mentorships.** Sees requests (Isiolo) and partner offers (Peter); confirm → both notified.
**Tab · Stalled.** Cards older than 10 days in one status, by owner.

**Connection.** K5 is the single record behind M8 and B5.

### K6 · Events and placement

**Page.** KNCCI. *Did placement, sector or readiness drive outcomes, and how should the next floor look?*

**Tab · Events.** Sees past and upcoming events; registrations count. Does: create event; open floor plan.
**Tab · Floor plan.** Sees the venue grid; stands coloured by sector. Does: drag a stand; "cluster by sector" auto-layout. Logic: auto-layout puts each sector's stands contiguously, balancing distance bands across sectors. Writes stand assignment → M7·My stand, B6. Presenter: Mombasa: honey cluster A4–A6.
**Tab · Placement vs outcome.** Sees, for Uhuru Gardens (7–9 Oct 2026 sample), a table and dot plot: stands by distance band with contacts.

| Band | Stands (contacts, 3 days) | Mean |
|---|---|---|
| Near entrance | Rift Harvest Produce 30, Coast Spice House 20, Thika Grove Nuts 19 | 69 ÷ 3 = **23** |
| Middle | Kitui Blossom 12, Nyeri Highlands Coffee 9, Machakos Leather Works 6 | 27 ÷ 3 = **9** |
| Far | Elgon Dairy Cooperative 1, Savanna Gold 3, Isiolo Drylands 5 | 9 ÷ 3 = **3** |

  Beside each stand: readiness stage and sector. Logic: means per band with n shown; a banner states: "Nine stands. Placement, readiness and sector are mixed. This does not show that entrance stands are better businesses." Elgon (1 contact, 1 opportunity) is far *and* stage 1, so the chart cannot separate the causes; the next event can, by placing ready businesses far and early-stage businesses near. Writes nothing; "Save as event-layout briefing" → K8.
**Tab · Clusters.** Sees sectors with number of halls used (Uhuru honey: 3 halls F, D, B → scattered; Mombasa honey: 1 hall → clustered). Logic: distinct halls per sector.
**Tab · Reflections.** Sees event-tagged voice and text reflections; links to K7 filtered by event.

**Connection.** Reads M7, B6 meetings; writes stand assignments to M7 and B6.

### K7 · Hearing desk

**Page.** KNCCI. *What are members saying, by industry, place and market, and which spans prove it?*
**Why.** The chamber's distinct return: hearing turned into rows.
**Layout.** A filter bar fixed at the top (industry · place · market · issue · period · speaker group), shared by every tab, so a filter set on Map is still set on Industry. Each number is a link to the speakers behind it, and each speaker to their spans.
**Counting rule.** §13.2. The denominator is always speakers in the slice.

**Tab · Map**
- **Sees.** Kenya by county. Each county coloured by its dominant complaint issue (colour = issue, depth = share), with the fraction written on it. Machakos: Roads 2/2. Kitui: Visibility 1/1. Isiolo: Export documents 1/1. Baringo: Roads 4/5. Kisumu: Refrigeration 4/5. A "small n" badge where speakers < 3. A side panel: national ranking — Roads 6 of 14 speakers, Refrigeration 4 of 14, Certification or export documents 2 of 14, then Price, Visibility, Spoilage, Finance, Packaging 1 of 14 each.
- **Does.** Click a county → localities (Baringo: Kabarnet Roads 3/4; Marigat Roads 1/1). Click a fraction → speaker list → span player.
- **Logic.** For each county: speakers whose sections carry that place; for each issue, distinct speakers with ≥1 complaint section of that issue in that county; dominant = highest count (ties shown together). Identity and fact sections are excluded. Asks are not complaints and are not coloured.
- **Writes.** Nothing; "save briefing" stores filter + fractions + speaker ids.
- **Reads from.** Sections, gazetteer.
- **Hidden.** County officer: other counties show colours and fractions, not names.
- **Empty.** Counties with no speech are hatched, "No recordings yet", not coloured as zero.
- **Presenter.** Point at Baringo (roads) versus Kisumu (refrigeration). Click Baringo → 4 of 5 → names → play Kabarnet Milk's road span.

**Tab · Industry.** Written at the brief's §8.7 depth.
- **Sees.** Industries found in speech, with speakers, top complaint, counties: Honey 5 speakers · Roads 3/5 · 4 counties. Dairy 2 · Roads, Spoilage, Refrigeration 1/2 each · 2 counties. Fisheries 2 · Refrigeration 2/2 · 1 county. Horticulture 2 · Roads 1/2, Refrigeration 1/2 · 2 counties. Cereals 1 · Roads 1/1. Textiles 1 · Finance 1/1. Packaging 1 · Packaging 1/1. (5+2+2+2+1+1+1 = 14.) Selecting Honey opens complaints ranked, each split by county, then by market; and an **Asks** column: collaboration 1 (Amina), mentor 1 (Isiolo).
- **Does.** Select industry, complaint, county or market; open speaker; play span; jump to K3 member file or to K7·Beside demand.
- **Logic.** Honey speakers by speech industry: Amina, Kitui Blossom, Mwala, Isiolo, Tugen = 5. Roads 3/5 (Amina, Mwala, Tugen); certification or export documents 2/5 (Amina, Isiolo); visibility 1/5 (Kitui); price 1/5 (Mwala). Roads by county: Machakos 2, Baringo 1, Kitui 0, Isiolo 0. Certification by market: Europe 1 (Amina), no buyer yet 1 (Isiolo). Kitui is absent from certification because both certificates are held (K3 is a fact). Mwala is in Honey because speech said bees; her row carries a disagreement badge that links to Disagreements.
- **Writes.** Nothing until a briefing is saved.
- **Reads from.** Sections; member profiles for the badge only; requirements when Beside demand is toggled.
- **Hidden.** No audio outside the desk. County officer sees own-county names only.
- **Empty.** "No speech in this industry yet." The industry stays in the member directory.
- **Presenter.** Honey → 5 speakers, 3 of 5 roads → play A3 → split by market: certification is Europe → click Mwala → land on Disagreements.

**Tab · Place**
- **Sees.** A chosen county or locality: issues ranked by speakers, each split by industry, with a **place test** verdict.
- **Does.** Pick county/locality; toggle industry split; open speakers; save.
- **Logic.** Baringo: 5 speakers (Tugen, Kabarnet Milk, Marigat Greens, Kabarnet Cereals, Kabarnet Tailor). Roads 4/5 from four industries (honey, dairy, horticulture, cereals). Finance 1/5 (Tailor). Spoilage 1/5 (Kabarnet Milk), linked to roads in the same note (D2→D3). **Place test [P]:** an issue is a *place problem* when ≥ 3 speakers in that place name it, they come from ≥ 2 industries, and they are ≥ 50% of the place's speakers. Baringo roads: 4, 4 industries, 80% → *place problem*. Kabarnet locality: Roads 3/4 (Tugen, Kabarnet Milk, Kabarnet Cereals; the Tailor is the fourth), 3 industries → place problem. Kisumu: Refrigeration 4/5 (Manyatta Fish, Kisumu Dairy Fresh, Kisumu Greens, Lake Trader), 3 industries, 80% → place problem, with a **market overlay**: 2 of the 4 are Gulf fish. Machakos: Roads 2/2, one industry → test not met (fewer than 3 speakers, one industry) → shown as "honey access issue; no other industries have spoken here yet".
- **Writes.** Nothing until saved.
- **Reads from.** Sections; gazetteer hierarchy.
- **Hidden.** As Map.
- **Empty.** "No recordings in this place."
- **Presenter.** Baringo → 4 of 5, four industry chips → verdict "place problem" → the advocacy template switches from "honey programme" to "county infrastructure note".

**Tab · Market**
- **Sees.** Markets with speakers and issues. Europe: 2 speakers (Amina, Kitui), honey only; Certification 1/2 (Amina), Visibility 1/2 (Kitui); ask collaboration 1. Gulf: 2 speakers (Manyatta Fish, Lake Trader), fisheries only; Refrigeration 2/2. Domestic: 10 speakers; Roads 6/10, Refrigeration 2/10, Price, Spoilage, Finance, Packaging 1/10 each. No buyer yet: 1 (Isiolo), Export documents 1/1. A note: "Markets overlap: Amina speaks about domestic visitors and about Europe, so the market totals sum to 15 for 14 speakers."
- **Does.** Pick market; split by industry; show **market-specific issues** (issues whose sections appear in this market and not in domestic).
- **Logic.** A speaker is in a market if ≥1 of their sections carries that market label (rule V8). Market-specific: certification appears only under Europe (and export documents under no buyer yet). Honey contrast: Europe-facing honey speakers with an open certification complaint 1 of 2; honey speakers with domestic-labelled sections (Amina, Mwala, Tugen) with a certification complaint labelled domestic 0 of 3.
- **Writes / Reads / Hidden / Empty.** As Industry.
- **Presenter.** Europe → honey's remaining certificate gap (Amina). Gulf → Kisumu fish and refrigeration.

**Tab · Sections**
- **Sees.** The raw cut: 35 sections. Columns: speaker, quote (original), English, type (identity / fact / complaint / ask), activity, industry (+source), product, place (+source), market, issue/ask/fact, confidence, correction mark, span, ▶.
- **Does.** Filter; sort by confidence; play span only; open recording context (neighbouring sections); correct a label (writes a correction).
- **Logic.** Totals: 14 identity + 2 facts (A2, K3) = 16 fact sections; 17 complaint sections (matching the 17 complaint rows of the corpus); 2 asks (A5, I3). 16 + 17 + 2 = 35.
- **Writes.** Corrections → visible mark; audit log.
- **Hidden.** County officer: other counties' rows hidden.
- **Empty.** "No sections yet."
- **Presenter.** Filter Issue = Roads, County = Baringo → 4 rows → play each.

**Tab · Disagreements**
- **Sees.** Rows where profile and speech disagree: Mwala Hives — profile sector Livestock; speech activity bee farmer, industry Honey (J1, "Nina mizinga thelathini" — I have thirty hives). Status: asked member (M1 task) / member answered / KNCCI confirmed.
- **Does.** Send task to member; confirm; reject; note.
- **Logic.** Sector disagreement when speech industry (confidence ≥ 0.8) ≠ profile sector. Place disagreement when a section's speaker place (not "other place named") is outside the profile county. Volume disagreement when spoken volume differs from profile by > 25% (Amina 1,000 vs 1,020: 2%, no item).
- **Writes.** Confirmation → profile sector updated → P1 moves Mwala to Honey; M6 peers update.
- **Empty.** "No disagreements."
- **Presenter.** Confirm Mwala → P1 Honey now shows four businesses.

**Tab · Beside demand**
- **Sees.** Left: a requirement (R-ELENA: honey, 2,000 kg/month, Organic + Fairtrade, Europe). Right: supply and speech that bear on it. *Ready:* Kitui Blossom ~1,580 kg, both certificates active; its own complaint is visibility (K2), not certificates. *Not ready:* Savanna Gold ~1,000 kg said aloud (A2; profile 1,020), Organic in progress, Fairtrade not started (A4, Europe); asks to aggregate with Kitui (A5). *Together:* ~2,600 kg against 2,000; only Kitui is ready on both. *Not a supplier for this requirement:* Isiolo Drylands — export documents not started (I2), asks for a mentor (I3) → shown as a mentorship item linked to K5·Mentorships, not as a match. Second pairing: R-YUSUF (chilled fish, Gulf) beside Kisumu refrigeration 4/5, including Gulf fish 2.
- **Does.** Pick requirement; open spans; "propose aggregation" → K5; "propose certification clinic" → K8 template.
- **Logic.** Join on industry = requirement product family and market = requirement market (plus all speakers who mention the product's certificates). Ready/not ready from K9 document statuses, not from speech.
- **Writes.** Proposals into K5 or K8.
- **Hidden.** Buyers never see this tab; members never see others' sections.
- **Empty.** "No speech bears on this requirement."
- **Presenter.** Read the three blocks; point at Isiolo's mentor link.

**Tab · Relations**
- **Sees.** Links between issues: within a note (D2 roads → D3 spoilage, Kabarnet Milk: "because of that road"; A3 roads + A4 certification, same note, independent), and across hearing and demand (Kisumu refrigeration ↔ R-YUSUF; Europe certification ↔ R-ELENA).
- **Logic.** Within-note causal link when a section refers to another ("because of that road") — set by the cut or by a reviewer; across-note link when issue × place matches a requirement's needs (cold chain for chilled products; certificates named by the requirement).
- **Presenter.** Show spoilage as a consequence of roads in Kabarnet, so the roads note includes a spoilage cost.

**Tab · Movement**
- **Sees.** Issues whose share in a place rose between two periods.
- **Logic.** Flag when an issue's speaker share in a county rises by ≥ 30 points and ≥ 3 new speakers name it.
- **Empty (in this corpus).** "All recordings fall in one period, so no movement can be computed." See Idea 5 for the sample.

**Tab · Review**
- **Sees.** Low-confidence sections (< 0.80; none in the seed), corrections waiting (Jane's identity), and **candidate issues**: repeated phrases that matched no issue code.
- **Logic.** A candidate issue is proposed when ≥ 3 speakers' sections share an unmatched term cluster; a reviewer names it, writes its Swahili and English lexicon, and re-labels. The "other" bucket is shown with its share; an alert fires if it becomes the largest. Seed: 0 of 17 complaints are "other".
- **Writes.** Issue taxonomy → K10.

**Tab · Briefing**
- **Sees.** A draft note generated from the current filter, with fractions and the speaker ids behind them, and a recommended next action from the rules in §14.
- **Does.** Choose template (county, sector, buyer mission, event layout, advocacy); edit text; save; publish to members (strips names unless consented).
- **Logic.** Template text is filled from computed values only; any generated wording is labelled "generated draft".
- **Writes.** Briefing row (filter, fractions, speaker ids, author) → K8; published version → M9·Briefings.
- **Presenter.** Filter Baringo → template "County infrastructure note" → "4 of 5 speakers (honey, dairy, horticulture, cereals) name roads; spoilage cost noted by dairy." Save.

**Connection.** K7 reads sections from M9 and B9, profiles from M2, requirements from B4; it writes briefings to K8 and M9, proposals to K5, and confirmations to K9 and P1.

### K8 · Reports and briefings

**Page.** KNCCI. *What can we take into a meeting, and what has gone back to members?*
**Tab · Saved.** Briefings with filter, date, author, fractions. Does: open; re-run on today's data (shows old vs new fractions).
**Tab · Templates.** County infrastructure note; sector note; buyer-mission note; event-layout note; advocacy note; marketing note (Kenyan supply for a market). Each lists the tabs it reads (§14).
**Tab · Published.** What members can see; who consented to be quoted.

**Connection.** Writes published briefings to M9.

### K9 · Verification queue

**Page.** KNCCI (county for own county). *What claims need a human decision?*
**Tab · Documents.** Uploads awaiting review: view file; verify / request more / reject. Writes status → P1, B2 trust and certificate points.
**Tab · Profile claims.** Name, legal, volume changes after verification.
**Tab · Speech vs profile.** Mirror of K7·Disagreements with action buttons.
**Tab · Label corrections.** Member corrections to their sections; accept or discuss. Correction rate per issue is shown as machine trust.
**Tab · Holds.** Profiles held from outside view, with reason and date.

**Connection.** Every verification flips a status that P1, B2 and M3 read immediately.

### K10 · Governance

Tabs: **Consent register** (per recording: hearing / quote / public clip; withdrawals) · **Access log** (who played which span, who opened which file) · **Gazetteer** (county › sub-county › ward › locality; requests for missing places) · **Issue taxonomy** (codes, Swahili/English lexicon, history) · **Users and roles**. Logic: read-only to most staff; the data protection officer can export the register.

---

## 11. Cross-role flows

Each step: **does** → **system writes** → **next person sees**.

### Flow 1 — Amina publishes and is heard (Interface 1)
1. P3 → picks Amina → M1·Today shows "Profile 72% complete".
2. M2·Products: adds acacia and comb honey photos, 1,020 kg/month, minimum 200 kg → product rows → P1 card shows photos.
3. M2·Licences: uploads Organic progress letter, status *in progress* → document row + K9 item → K1·Today verification count +1.
4. M9·Record: consents to hearing only; records (sample note) → recording, transcript, 5 sections (simulated) → K7 counts include her: Machakos roads, honey certification Europe.
5. M3·Fit check: sees the anonymised Europe honey requirement, rank 2 of 3, "Fairtrade not started" → `fit_check_viewed` → K3·Activity.
6. M5·Requirements: taps "I'm interested" → interest signal → K5·Request detail.

### Flow 2 — Elena searches and asks (Interface 2)
1. P3 → Elena → B1·Browse.
2. B2·Ask: types the sentence → search event → K4·Search trail.
3. B2·Shortlist: Kitui 96, Savanna 55, Isiolo 38 (gated) → shortlist events → Kitui and Savanna M1 counters +1.
4. B2·Coverage: strict 79%, relaxed 130%.
5. B3·Documents on Kitui → doc-status event.
6. B5·Request: Kitui (purchase) and an aggregation request Kitui + Savanna → two K5 cards *Requested* → K1 count +2.

### Flow 3 — KNCCI decides (Interface 3)
1. K5·Request detail: sees score, coverage, Amina's interest signal and A4 section.
2. Moves Elena→Kitui to *Awaiting member* → M8 for Mutua shows the anonymised request.
3. Mutua accepts → K5 *Introduced* → B5 shows Kitui contact; M8 shows Elena's name.
4. K7·Beside demand shows the honey picture; K7·Place shows Baringo and Kisumu are different topic mixes.

### Flow 4 — Isiolo goes to a mentor, not to Elena
1. B2 gate band on Isiolo (stage 0, own mentor ask I3).
2. Isiolo M6·Mentorship request → K5·Mentorships; B8 shows Peter the matched request (issue: export documents).
3. Peter offers → K5 confirms → M8 and B8 show the mentorship as live.

### Flow 5 — The next event
1. K6·Floor plan: "Cluster by sector" → honey at A4–A6, Mombasa Trade Week.
2. M7·My stand: Amina sees A5 in the honey cluster; B6·Floor: Elena sees honey in one place.
3. During the event: B6 meeting bookings + M7 day logs → K6·Placement vs outcome for Mombasa, comparable with Uhuru.

### Flow 6 — The briefing
1. K7 filter Honey + Europe → Briefing template "Buyer-mission note".
2. Draft: "Requirement ~2,000 kg/month Organic + Fairtrade (Northern Europe). Ready supply: 1 business, ~1,580 kg (79%). With one business completing certification: ~2,600 kg. Open certification complaints among Europe-facing honey speakers: 1 of 2. Recommended: aggregation conversation (Kitui lead), certification support for Savanna Gold, mentorship for Isiolo Drylands. Separately: roads in Wamunyu (honey access) and Baringo (county infrastructure, 4 of 5)."
3. Save → K8; publish anonymised version → M9·Briefings for honey members.

### Flow 7 — Jane's identity
1. K7·Industry shows Mwala in Honey with a badge → K9 sends task.
2. Jane M1·Tasks → M9·My sections → answers *Bees*.
3. K9 confirms → profile sector Honey → P1 honey shows 4; M6 peers include Mwala for Amina.

---

## 12. Data catalogue

Collected as: **T** typed · **Ph** photo · **D** document status · **V** voice · **B** behaviour · **S** system/KNCCI. MVP: ✓ / ○ sample only / —.

| Fact | Helps the member | Helps a buyer | Helps KNCCI | How | Who sees | MVP |
|---|---|---|---|---|---|---|
| Sector, product family | Found in the right search | Filters | Supply map, gaps vs demand | T | Pub | ✓ |
| Place (gazetteer) | Found by region; local peers | Sourcing region, logistics | Every place join | T (pick) | Pub county; Sig ward | ✓ |
| Product photos, descriptions | Credibility | Quality judgement | Marketing material (with consent) | Ph, T | Pub | ✓ |
| Monthly volume, minimum quantity, season | Not asked for impossible lots | Coverage line | Aggregation opportunities | T | Pub | ✓ |
| Certificates, licences, expiry | Readiness shown honestly | Trust | Certification clinics; expiry reminders | D (+file) | Status Pub; file K | ✓ |
| Export experience, target markets | Relevant demand | Fit | Market readiness by sector | T | Sig | ✓ |
| Cold chain, packing | Matched to chilled demand | Fit | Infrastructure gaps beside demand | T, Ph | Sig | ✓ |
| Investment sought, use of funds | Investor visibility | Thesis fit | Investment pipeline by county | T | Investors | ✓ |
| Mentorship sought/offered | Help | — | Capacity programmes | T, V | K, matched partner | ✓ |
| Willingness to aggregate | Bigger buyers | Volume | Cooperative formation | T, V | K | ✓ |
| People, women/youth share | Programme eligibility | Some buyers' criteria | Inclusion reporting | T | K (aggregate outside) | ○ |
| Voice sections (activity, industry, product, place, market, issue, ask, fact, span) | Their problem on the record in their language | — (never raw) | The hearing | V | K; member own; aggregates published | ✓ |
| Label corrections | Being understood | — | Machine trust per issue | T | K, member own | ✓ |
| Buyer organisation, type, country | — | — | Who demands Kenyan supply | T | K; region to members | ✓ |
| Requirement (product, volume, certificates, market, timeline) | Visible demand (anonymised) | Saved search | Demand map; mission design | T | K; anonymised M5 | ✓ |
| Search queries, zero-result searches | — | Faster next search | Supply gaps | B | K | ✓ |
| Views, shortlists, compares | Visibility counters | History | Which profiles convert | B | K; counts to member | ✓ |
| Introduction requests and statuses | Status | Status | Pipeline, stall points | B, S | Parties + K | ✓ |
| Interest signals | Tell KNCCI they want the deal | — | Supply willingness | B | K | ✓ |
| Investor thesis, ticket | — | — | Investment matching | T | K | ✓ |
| Partner expertise (issue codes) | Right mentor | — | Mentor supply vs demand | T | K, matched member | ✓ |
| Event registration, stand, hall, distance band, cluster | Where to be | Where to go | Layout analysis | S | Parties; outcomes K | ✓ |
| Meetings booked, contacts, opportunities open | Follow-up list | Agenda | Placement vs outcome | B, T | Own; K | ✓ |
| Event reflections | Say how it went | — | Event design | V, T | K | ✓ |
| Verification decisions | Badges | Trust | Audit | S | Status Pub; detail K | ✓ |
| Briefings (filter, fractions, speaker ids) | Hearing returned | Market notes (published ones) | Advocacy and programmes | S | K; anonymised members | ✓ |
| Consent snapshots, access log | Control | — | Lawful basis, audit | S | Member own; K (DPO) | ✓ |
| CoO issuance per member [P, later] | — | Export track record | Real export activity | S (trade portal) | K | — |

**Smallest set for the three scenarios.** Honey: members ×3 (+Mwala), products, four certificate statuses each, R-ELENA, match rule, intro statuses. Placement: 9 stands with band and contacts, readiness stage. Hearing: 14 speakers, 35 sections, gazetteer for 5 counties and their localities, issue codes for 10 issues, R-YUSUF.

---

## 13. Voice logic, rules and check totals

### 13.1 Labelling rules (the product's rules)

- **V1 Keep words.** Store original transcript; add English if the original is Swahili or mixed. Never overwrite the original.
- **V2 Cut on change.** New section when the subject changes: new problem, place, market, or a number that is a new fact. "The road is bad and Fairtrade has not started" is two sections.
- **V3 Activity from work words.** Lexicon: `nyuki`, `mzinga/mizinga`, `asali`, bees, hives, honey → bee farmer → Honey. `maziwa`, milk → Dairy. `samaki`, fish → Fisheries. `mboga`, vegetables → Horticulture. Speech decides; profile fills only if speech never says the work.
- **V4 Place from the span.** Gazetteer match on names in the span. No place named → speaker's profile place, marked "from profile". A place named as someone else's ("cooperative…Kitui") is stored as *other place named*, not as the speaker's place.
- **V5 Market from the span.** `Ulaya`, Europe → Europe. Gulf, Dubai, `Uarabuni` → Gulf. `soko ya ndani`, `sokoni`, local market, visiting buyers → Domestic. No market named → empty. Profile target markets are never copied into a span.
- **V6 Issue from harm or ask.** Starting list: roads and transport, power, water, cold chain and refrigeration, storage, certification and licences (incl. export documents), finance, prices, buyers and visibility, packaging, skills, security, weather, market information, spoilage. A held certificate is a fact. A request ("tungeungana", "we need someone to guide us") is an **ask** (collaboration, mentor, finance, introduction), counted separately from complaints.
- **V7 Store quote, span, confidence.** A human correction overwrites the label, keeps the old label, and shows a correction mark.
- **V8 Join context for asks.** An ask that names another member's place and a market inherits that market for joins (A5 → Europe), because it is about serving that buyer.
- **V9 Bilingual topic, one code.** Swahili and English sections map to one issue code through the lexicon; both quotes stay attached. A Swahili "barabara" and an English "the road" are the same code, different words.

### 13.2 Counting rule (adopted from the brief)

1. Identity and fact sections are not complaints. Asks are not complaints.
2. A complaint counts once per speaker, per issue, per place.
3. A speaker may count for several issues.
4. Denominator = speakers in the slice.
5. Industry for joins = speech industry; profile compared afterwards.
6. Market = the section's market; a speaker is in a market slice if any of their sections carries it.

### 13.3 Check totals — recomputed from §6.2

| Query | Total | In | Out, and why | Tab that shows it |
|---|---|---|---|---|
| All bee farmers | 5 | Amina, Kitui Blossom, Mwala, Isiolo, Tugen | Other industries; Mwala included by speech | K7·Industry |
| Profile disagrees with speech | 1 | Mwala (livestock → honey) | All others agree | K7·Disagreements |
| Machakos bee farmers on roads | 2 of 2 | Amina, Mwala | Bee farmers elsewhere | K7·Industry › Roads › Machakos |
| Bee farmers on roads, any county | 3 of 5 | Amina, Mwala, Tugen | Kitui (visibility), Isiolo (documents) | K7·Industry |
| Open certification/export documents among bee farmers | 2 of 5 | Amina, Isiolo | Kitui holds both; Mwala, Tugen silent | K7·Industry |
| Europe-facing honey speakers | 2 | Amina, Kitui | No Europe label: Mwala, Isiolo, Tugen | K7·Market › Europe |
| …still blocked on certification | 1 of 2 | Amina | Kitui blocked on visibility | K7·Market › Europe |
| Baringo, roads | 4 of 5 | Tugen, Kabarnet Milk, Marigat Greens, Kabarnet Cereals | Tailor (finance) | K7·Place › Baringo |
| Kabarnet only, roads | 3 of 4 | Tugen, Kabarnet Milk, Kabarnet Cereals | Tailor; Marigat is another locality | K7·Place › Kabarnet |
| Kisumu, refrigeration | 4 of 5 | Manyatta Fish, Kisumu Dairy Fresh, Kisumu Greens, Lake Trader | Kisumu Pack (packaging); 2 of 4 are Gulf fish | K7·Place › Kisumu; K7·Market › Gulf |
| Honey volume for Elena | Kitui ~1,580 ready; Amina ~1,000 (said) not ready; together ~2,600 vs 2,000 | Kitui, Savanna | Isiolo (mentor), Mwala, Tugen | K7·Beside demand; B2·Coverage |

Additional totals the design introduces, from the same rows: national roads 6 of 14; refrigeration 4 of 14; domestic roads 6 of 10; domestic-labelled honey certification 0 of 3; complaint sections 17; asks 2; sections 35.

### 13.4 From total to action

| Total | Next move | Where it goes |
|---|---|---|
| Baringo roads 4/5, four industries | County infrastructure note, not a honey programme | K8 county note → county budget forum |
| Kisumu refrigeration 4/5, incl. 2 Gulf fish | Cold-chain note; flag on chilled-fish requirements | K8; K4·Requirements flag on R-YUSUF |
| Europe honey certification 1/2 | Certification clinic; shortlist does not pretend Amina is ready | M6·Circles; B2 reasons |
| Kitui visibility | Marketplace and event cluster | K6 cluster; buyer-mission note |
| Isiolo documents + mentor | Mentorship | K5·Mentorships; B2 gate |
| Mwala disagreement | Verification task | K9 |

### 13.5 Pipeline screens (summary)

Consent (M9·Record first-run) → Capture (M9·Record) → Transcript (M9·My transcripts; K3·Voice) → Cut (M9·My sections; K7·Sections) → Confirm identity (M9·My sections; K9) → Join (K7 filter bar) → Relation (K7·Relations, Beside demand) → Return (M9·Briefings).

---

## 14. Patterns and reports

| Report | Question | Built from | Audience |
|---|---|---|---|
| County infrastructure note | What blocks everyone in this place? | K7·Place, Map, Relations | County chamber → county government |
| Sector note | What blocks this industry, where, for which market? | K7·Industry, Market; K2·Completeness | Sector committee; programmes |
| Buyer-mission note | Can Kenya meet this demand now, with whom, and what is missing? | K4·Requirements; B2 rule; K7·Beside demand | Trade team; foreign chamber partners |
| Event-layout note | How should the next floor be laid out? | K6·Placement vs outcome, Clusters, Reflections | Events team |
| Advocacy note | Which issue, how many, where, in members' words? | K7 any filter + consented quotes | Policy research |
| Supply marketing note | What Kenyan supply is verified and ready for market X? | K2, K9, B2 strict coverage | External marketing |
| Demand pulse | What are counterparties searching for that we do not have? | K4·Search trail (zero-result), Requirements | Membership recruitment |
| Introduction pipeline | Where do introductions stall? | K5·Board, Stalled | Secretariat leadership |

Patterns about buyers and investors: repeated zero-result searches (supply gaps); certificates most often required by market; shortlist-to-request conversion by sector; stall points by status. Patterns about member interaction: profiles viewed but never shortlisted (presentation problem), shortlisted but never requested (readiness problem), requested but declined by member.

---

## 15. Collaboration and learning

- **Peers by place and sector [P].** M6·Near me: same industry, same or adjacent county. Contact goes through KNCCI. No feed, no comments.
- **Aggregation rule [P].** Offered when ≥ 2 members of the same product family have total offered volume ≥ a live requirement's volume, and no single member covers it. Example: Kitui 1,580 + Savanna 1,020 = 2,600 ≥ 2,000; Kitui alone 79%. Shown to the members (M6·Aggregation) as a proposal, to the buyer (B2·Coverage) as a line, to KNCCI (K5·Aggregations) as a card. Gated members are excluded.
- **Mentor match on the spoken issue [P].** Members' asks and complaint issue codes (with hearing consent) are matched to partner expertise tags. Isiolo's spoken "export documents" (I2) and "mentor" (I3) match Peter's tags, even though a sector-only match would also have matched any honey expert.
- **Circles [P].** KNCCI-run, time-boxed, topic-specific groups created from K7 patterns (e.g. "Europe honey certification", from 1 of 2). A circle has an agenda, a facilitator, an end date. Members join from M6·Circles.

---

## 16. Trust, consent and access

| Layer | What | Examples |
|---|---|---|
| Public | Published profiles, products, photos, status chips, county | P1, P2 |
| Signed-in, cleared counterparty | + ward, readiness, cold chain, languages, investment tab (investors) | B1–B3 |
| After introduction | + contact person, phone, email; files the member chose to share | M8, B5 |
| KNCCI only | Files, voice, sections, usage trails, notes, disagreements | K3, K4, K7 |
| County officer | Own county at KNCCI depth; others as counts | K2, K7 scoped |
| Aggregated outside KNCCI | Counts and themes with denominators; no names without consent | Published briefings |

**Three voice consents [P].** (1) *KNCCI may transcribe, cut and label this note and use it, without my name, in chamber work* — required to submit to hearing. (2) *KNCCI may quote me by name* — default off, per note. (3) *Show this clip on my public profile* — default off, available only for notes tagged "about my business", never for complaint sections.

**Introduction consent.** Accepting an introduction in M8 is the member's consent for their contact to go to that named party, including abroad.

**Rules.** No complaint audio on any public page. Span-level playback only in the desk, logged. Withdrawal removes sections from future joins. Buyers never see hearing. Members never see other members' audio or sections. Matching ranks; humans decide introductions.

---

## 17. Ideas this brief did not name

All **[P]**.

**1. Speech fixes the profile.** Logic: when identity sections disagree with the profile (V3), or a fact section adds a missing field (e.g. volume said, none typed), the system drafts the profile change; the member confirms in M9·My sections; KNCCI confirms in K9 if verified. Sample: Mwala (sector), and Amina's "tani moja" would fill volume if blank. Helps members with thin profiles. Lives in M9·My sections, K9·Speech vs profile. Risk: wrong automatic edits; mitigated by two confirmations. **MVP: yes.**

**2. Problem type: place, industry, market.** Logic: the place test (§K7·Place) plus an *industry test* (issue named by ≥ 2 speakers of one industry in ≥ 2 places) and a *market test* (all of an issue's complaint sections in one industry carry one market). Seed: roads in Baringo → place; roads among honey across Machakos and Baringo → industry test met (2 places), but Baringo's share is explained by the place problem, so the badge reads "industry signal, overlaps a place problem"; certification in honey → market test met (Europe, n = 1, small-n badge). Helps policy research choose the audience. Lives in K7·Place and Industry as verdict badges. Risk: thresholds on small n; shown with n. **MVP: yes.**

**3. Demand voice.** Buyers and investors record (B9). Tiny sample: Elena "traceability and both certificates are non-negotiable" → certification, Europe; Yusuf "fish must arrive chilled and halal-certified" → refrigeration + certification, Gulf; Wanjiku "we need audited accounts" → finance (records), investment. Join: Gulf refrigeration demand 1 of 3 buyer speakers ↔ Kisumu refrigeration 4 of 5 members, 2 Gulf fish. Shown as two columns in K7·Beside demand, never summed. Risk: buyers dislike recording; keep optional. **MVP: one sample note (Yusuf).**

**4. Mentor on the spoken issue** (§15). **MVP: yes** (Isiolo–Peter).

**5. Early movement.** Logic: Movement tab rule. Illustrative extension, *not part of the corpus totals*: Machakos, October: water named by 0 of 6 speakers; November: 3 of 7 (3 new speakers, +43 points) → flag. Helps county officers act before a drought story is old. Lives in K7·Movement. Risk: false alarms from small n; requires ≥ 3 new speakers. **MVP: toggle "load illustrative extension", clearly labelled.**

**6. Aggregation from speech.** Logic: when ≥ 2 speakers name the same product and the same market, and their combined volume (spoken or profile) meets a live requirement, KNCCI is prompted. Seed: Amina (honey, Europe, ~1,000) + Kitui (honey, Europe, 1,580) → 2,580–2,600 ≥ 2,000; Amina's own ask (A5) names Kitui. Lives in K7·Beside demand, K5·Aggregations. Risk: pushing cooperatives where members do not trust each other; KNCCI asks both first. **MVP: yes.**

**7. County versus national view.** Machakos officer sees Machakos names and spans, national counts elsewhere; national sees all. Logic: role scope on every K query. Helps county chambers keep ownership. Lives in K2, K7, K9. Risk: cross-county speakers (A5 names Kitui) — the section belongs to the speaker's county. **MVP: yes, a second KNCCI login.**

**8. One topic across languages.** V9 lexicon; Sections tab shows both quotes; reviewer adds new Swahili terms (e.g. `jokofu`, `friji` → refrigeration). Risk: dialect and Sheng variants; county reviewers extend the lexicon. **MVP: yes, visible in the lexicon tab.**

**9. Readiness ladder per requirement.** Stage 3 computed against a specific requirement, not as a badge (§8.0). Prevents "export-ready" inflation. **MVP: yes.**

**10. Zero-result searches as a recruitment list.** K4·Search trail ranks searches with no results; county chambers recruit those suppliers. Sample: Yusuf's "halal chilled tilapia 5 t" returns 0 verified suppliers. **MVP: yes.**

**11. Certificate-expiry watch.** Expiry dates drive reminders 60 days ahead (M1·Tasks) and drop certificate points automatically on expiry, so a buyer is never shown a dead certificate. **MVP: one sample expiring in December.**

**12. Certificate of Origin join (full system).** With consent and an integration to the trade portal, CoO issuance confirms real export activity per member and per market, turning "export experience" from a claim into a record. **Full system only**; depends on Q3.

---

## 18. Comparable tools and what Soko does differently

General knowledge, labelled **[I]**; lessons only where they change this design.

- **Global B2B marketplaces (supplier listings, request-for-quotation boards).** Lesson: requirement boards work, and verified badges matter. Risk seen: paid ranking erodes trust. Soko: explained, rule-based ranking; no paid placement.
- **Chamber member directories.** Lesson: listings without demand go stale. Soko: requirements and fit checks make the member return.
- **Export-readiness assessments (trade-promotion agencies).** Lesson: readiness as stages helps SMEs. Soko: readiness computed per requirement, from verified documents.
- **iSOKO (KNCCI with TradeMark Africa) [C].** A marketplace and trade-information tool for women traders. Soko should link rather than duplicate, and Q1 asks how.
- **Voice and SMS citizen research (interactive radio, SMS polls).** Lesson: unstructured speech can be coded into themes reliably with human review, and participants expect results back. Soko: section-level labels, denominators, span playback, and the M9 return.

**What Soko does that these do not:** the join of a marketplace and a hearing, on the same member, in the same place, in the same industry, toward the same market. Elena's requirement and Amina's certificate complaint are in one dataset, so the shortlist and the advocacy note agree.

---

## 19. MVP for the presentation, then the real system

### 19.1 What is clickable now

- **P3 sign-in** with ten sample people across three interfaces (plus the county officer).
- **Local persistence.** All tables in browser local storage, seeded from one JSON file; a "Reset demo data" link restores the seed. Refresh keeps changes.
- **The full loop.** Amina profile edit + sample note → transcript and 5 sections → Elena search → shortlist and coverage → introduction request → K5 board → member acceptance → status on both sides.
- **Map.** K7·Map of Kenya counties (a simplified county SVG) coloured by dominant issue.
- **Computed analysis.** Every K7 number is computed from the seeded sections by the counting rule at page load. No hardcoded paragraph.
- **Placement table** from 9 seeded stands.

### 19.2 What is simulated, and labelled

| Simulated | Label on screen |
|---|---|
| Speech-to-text | "Live transcription is not connected in this demonstration. Prepared transcript." |
| Cutting and labelling | "Prepared cut, following the labelling rules in this design." |
| Sentence parsing in B2 | "Rule-based parser for the demo." |
| Recording audio | Sample audio files; or silent with a moving playhead |
| Identity, clearance, ERP membership | Sample flags |

### 19.3 Data model for the MVP (local storage keys)

`members`, `products`, `offers`, `documents`, `counterparties`, `requirements`, `usage_events`, `shortlists`, `intro_requests`, `events`, `stands`, `meetings`, `event_outcomes`, `recordings`, `transcripts`, `sections`, `corrections`, `disagreements`, `briefings`, `consents`, `gazetteer`, `issue_codes`, `lexicon`, `audit_log`, `session`.

`sections` row: `id, recording_id, speaker_id, speaker_group (member|demand), start, end, quote_orig, quote_en, type (identity|fact|complaint|ask), activity, industry, industry_source, product, place_id, place_source, other_place_id, market, issue, ask, fact_value, fact_unit, linked_section_id, confidence, corrected_from, corrected_by`.

### 19.4 What waits for the real system

A database with row-level access by role and county; identity (members via ERP number + one-time code; counterparties cleared by KNCCI; staff SSO); a transcription service hosted in Kenya or covered by a documented s.48–49 mechanism; human-in-the-loop labelling with a reviewer queue; a DPIA before launch; integration with the ERP and, later, the CoO portal; real exports (PDF briefings); audit retention policy.

### 19.5 Demo scripts (about two minutes each)

**Member (Amina, then Jane).** Sign in as Amina. M1: 72% complete. M2·Products: photos and 1,020 kg are there. M2·Licences: upload Organic progress letter, *in progress*. M9·Record: consent card, three switches; use the sample note. My transcripts: Swahili and English side by side. My sections: five coloured sections; point to "about the road" and "about certificates, for Europe". M3·Fit check: Europe honey requirement, rank 2 of 3, Fairtrade not started — no buyer name. Sign out, sign in as Jane: M1 task "Your note says bees" → answer *Bees*.

**Buyer (Elena, then Wanjiku).** Sign in as Elena. B2·Ask: type the sentence; fields fill. Shortlist: Kitui 96, Savanna 55, Isiolo 38 with grey band — read why. Coverage: strict 79%, relaxed 130%. B3 Kitui·Documents: three verified. B5: request Kitui; request aggregation with Savanna. B5·In progress: *Requested*. Switch to Wanjiku: B1·Investment openings → Thika Grove Nuts.

**KNCCI.** Sign in as national secretariat. K1: 2 introductions, 2 verification items. K5: open Elena→Kitui; request detail shows Amina's certification span; move to *Awaiting member*. (Switch to Mutua, accept; switch back.) Move to *Introduced*. K7·Map: Baringo roads 4/5, Kisumu refrigeration 4/5. Industry → Honey: 5 speakers, roads 3/5; play A3; split by market; click Mwala → Disagreements → confirm. Place → Baringo: four industries, "place problem". Market → Europe: 1 of 2 blocked on certification. Beside demand: Elena vs Kitui 1,580 ready, Amina 1,000 not ready, Isiolo → mentor. Briefing → save buyer-mission note. K6: placement table 23 / 9 / 3 with the banner.

### 19.6 The quality bar, answered

- *A farmer's Tuesday:* Amina records 47 seconds in Swahili and English (M9). On Wednesday KNCCI knows Wamunyu has a road problem for honey access, Savanna is blocked on Fairtrade for Europe, and she wants to aggregate with Kitui (K7·Sections, Industry, Beside demand).
- *A buyer in Stockholm* sees profiles, status chips, reasons and coverage (B1–B3); never contacts, files or voice before introduction; reaches a supplier through B5 → K5.
- *Roads vs refrigeration:* K7·Map and K7·Place, sections in K7·Sections.
- *Every bee farmer, including Jane:* K7·Industry → Honey: 5; roads 3/5; certification 2/5; Europe 1 of 2 still blocked (K7·Market).
- *Baringo 4/5 across four industries; Kisumu 4/5:* K7·Place.
- *Isiolo stopped:* B2·Shortlist gate band and K5 board rule; mentorship via M6 → K5 → B8.
- *What to click:* §19.5.

---

## 20. Open questions for KNCCI

Each would change the design if answered differently.

1. **iSOKO and naming.** Should Soko be a module of iSOKO, link to it, or replace part of it? Is "Soko" too close a name? (Changes P1 and branding.)
2. **Membership as the gate.** Must a business be a paid KNCCI member to be published, or can non-members list with a lighter badge? (Changes P1 eligibility and the ERP integration.)
3. **ERP and CoO integration.** Is there an API to read membership status and CoO history? (Changes Idea 12 and identity.)
4. **Verification authority.** Who may set *verified* on a licence or export certificate: county chamber, national office, or the issuing body? (Changes K9 roles.)
5. **Introductions.** Should a KNCCI officer stay on the thread after introduction, or close it? Is there a fee? (Changes K5 statuses.)
6. **Consent at joining.** What do members already consent to, and is KNCCI registered with the ODPC as a controller for this purpose? (Changes M9 consent text and DPIA scope.)
7. **Place list.** Which authoritative list of sub-counties, wards and trading centres should Soko use? (Changes every place join.)
8. **Buyer clearance.** What checks clear a foreign buyer or investor, and what may they see before clearance? (Changes B1 access.)
9. **County officers.** Should county officers see other counties' speaker names? (Changes the role table.)
10. **Languages.** Which languages beyond English and Swahili matter first? (Changes the transcription vendor and lexicon.)
11. **Success measure.** Meetings, introductions made, shipments reported, members retained, briefs used? (Changes K1·Pulse and reports.)
12. **Data hosting.** Will KNCCI require hosting in Kenya for audio and transcripts? (Changes the real-system architecture and the transcription choice.)
