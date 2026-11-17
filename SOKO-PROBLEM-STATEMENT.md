# Soko — problem statement and design assignment

**Give this whole file to the designer.** Do not treat it as a finished product specification. It is the problem, the evidence, the decisions already taken, and the document you must write back.

**Working name:** Soko, a KNCCI digital marketplace.  
**Institution:** Kenya National Chamber of Commerce and Industry (KNCCI).  
**Audience for the eventual product:** Kenyan businesses and farmers; international buyers, investors, and business partners; the KNCCI secretariat.  
**Audience for your work:** the person who will present an MVP, and later the chamber.  
**Status of the build:** a clickable Next.js prototype exists in this folder. It is a demonstration with sample data in the browser. It is not the design we are keeping. Redesign the system from this brief.

---

## 1. Your role

Act as three people at once:

1. **Researcher.** Learn how a national chamber actually works, in public sources, before you design. KNCCI is a membership body with a national office and county chambers. It runs trade promotion, business-to-business forums, investment facilitation, advocacy, and events. Go and check the current public picture: what KNCCI says it does, how membership works, what county chambers are, what trade events and buyer missions look like, and which Kenyan rules touch member data, recordings, and cross-border commercial introductions. The Kenya Data Protection Act is in scope. Do not invent a KNCCI department, a fee, a form, or a process and present it as fact.

2. **Product designer.** Turn the problem into a system a person can understand on a screen: three interfaces, every page, every tab, what each control does, and where the data goes next.

3. **Forward deployed engineer.** Sit with the constraint that this will be presented as a working MVP before any real database exists. Specify the real system, and also the thin slice that can be demonstrated with sample records, local persistence, and a simulated transcription pipeline. A presenter must be able to move through each role the way a normal application works: sign in, complete a task, see the result show up in the other roles.

Separate three kinds of statement in everything you write:

- **Confirmed.** Stated in this brief, or found in a source you can name.
- **Inferred.** A reasonable reading, labeled as inference.
- **Proposed.** Your design. Yours to defend.

When you do not know something about KNCCI operations, write the question and the design assumption beside it. A gap is more useful than a fake process.

---

## 2. What you must return

One system document. It is the design, not a slide summary and not code. The bar is that a sceptical KNCCI director, reading only your document, finds the logic undeniable: they can see why voice is a different kind of data from a form, how a spoken sentence becomes a row, how those rows join across every bee farmer, every county, and every market, and which tab they would open to prove it.

Complete, in this assignment, means all of the following for every user type. The user types are the business or farmer, the international buyer, the investor, the business partner or mentor, and the KNCCI secretariat. If you add a county officer, they are a user type too.

- **Profile design.** Every field on that person’s profile, which screen and tab it sits on, who fills it, who can edit it, and who can see it. A business profile and a buyer profile are different designs. Do not reuse one form for both.
- **User flows.** The path from arrival to a finished job, step by step, naming the page and tab at each step. At least one full flow per user type, plus the cross-role flows in section 11. Each step says what the person does, what the system writes, and what the next person sees.
- **Data captured.** Every fact created or changed on that step, including voice sections and usage (searches, views, shortlists, introduction requests).
- **Use on the other interfaces.** For each captured fact, where it is read, how it is combined or filtered into something else (a match, a coverage line, a hearing total, a briefing), which role sees the result, and which role must not see the raw fact. “It appears on the admin dashboard” is not enough. Name the page, the tab, and the rule.

Write it so a second person can build the MVP from it without asking what a page is for. Use this structure.

1. **Research memo.** What KNCCI is, how membership and county chambers appear to work, how trade events and buyer meetings usually run, and which laws and trust issues the product has to respect. End with a list of unknowns and who at KNCCI could answer them.
2. **Problem, restated.** Visibility for businesses, a practical way for buyers and investors to find them, and a way for KNCCI to hear what members are actually dealing with and turn that hearing into programmes, advocacy, events, and facilitation.
3. **Principles.** The rules in section 6 of this brief, kept.
4. **People and jobs.** Businesses and farmers. International buyers. Investors. Business partners and mentors. KNCCI secretariat, including whoever verifies members, runs events, and writes reports. For each: what they are trying to get done, what they will and will not tolerate, and what they should see that they cannot see today.
5. **The system in one picture.** How a profile, a search, an introduction, a voice note, and an event record become one governed dataset. Show the path from a person’s action to a KNCCI report.
6. **Interface 1 — Businesses and farmers.** Every page, at the depth required in section 2.1. Include pages this brief does not name, if the logic needs them.
7. **Interface 2 — International buyers, investors, and partners.** Same depth.
8. **Interface 3 — KNCCI admin.** Same depth. This interface sees the whole dataset: supply, demand, introductions, events, voice, and usage. It is an operating desk, not a public form and not a shop. The hearing desk is specified in section 8.4 and is not optional.
9. **Data catalogue.** Every fact worth capturing from a business, a buyer, an investor, a partner, an event, and a voice section. For each fact: why it helps the member, why it helps a buyer, why it helps KNCCI, how it is collected (typed, photo, document status, voice, behaviour), who can see it, and whether the MVP shows it.
10. **Voice logic.** Adopt the corpus, the counting rule, and the check totals in section 8.6, or replace that corpus with another one and recompute every total in the same arithmetic. Design every hearing tab so a presenter can click through to those totals. Section 8.7 is the depth required for every tab, not only the hearing tabs.
11. **Patterns and reports.** What KNCCI should be able to see about buyers and investors, about member interaction, and about recurring problems. Include the report types the chamber could take into advocacy, county programming, event design, and external marketing. Each report names the tabs it is built from.
12. **Collaboration and learning.** How businesses in the same sector or place find each other, aggregate supply, mentor, and learn, without dumping them into an unmoderated feed.
13. **Trust, consent, and access.** What is public, what is shown after sign-in, what KNCCI alone sees, what is aggregated, and what a voice note allows. Introductions stay with the chamber until the chamber makes them.
14. **MVP for the presentation, then the real system.** What is clickable now with sample data, what is simulated and labeled as simulated, and what waits for a database, identity, and a real transcription service.
15. **Open questions for KNCCI.** The ones that would change the design if the answer changed.

### 2.1 How every page and every tab must be written

A page without its tabs is not a design. A tab without its logic is not a design. For every page in all three interfaces, use this block. If a page has one view and no tabs, say so, and still fill the block once.

**Page.** Name. Who can open it. The one question the page answers.

**Why it exists.** The job, in two or three sentences. What would be lost if this page were missing.

**Layout.** What dominates the screen. The primary action. Where a map, a chart, a recording, or a list is the right object, and why a different object would lie.

**Tabs.** Name every tab in the order they appear. A hearing page that only says “dashboard” has failed. Expected tabs are a floor, not a ceiling. Add tabs the logic needs.

For each tab:

- **Sees.** The first thing on the tab, in concrete nouns (a map of counties, a ranked list of issues, a transcript with coloured spans).
- **Does.** Every control, and what happens when it is used.
- **Logic.** How the list, count, rank, or match is produced, in plain language a non-engineer can follow. Name the inputs. Name the rule. If the tab shows “8 of 10”, show the 10 and the 8.
- **Writes.** What is saved, and which other page or role changes because of it.
- **Reads from.** Which other tabs and which other interface feed this one.
- **Hidden.** What this role must not see here.
- **Empty.** What the tab shows when there is nothing yet.
- **Presenter.** The click that proves the tab during a demo.

After the tabs, a short **connection** paragraph: “This page reads … and writes … so that Interface X, page Y, tab Z changes.”

Do this for the marketplace, the member desk, the buyer desk, and the KNCCI desk. Do it again for any page you invent.

### 2.2 Go past this brief

This file is the floor. A solution that only rearranges these paragraphs is not good enough.

Add a section titled **Ideas this brief did not name.** At least eight proposals. For each: the idea, the logic, who it helps, which page and tab it lives on, what could go wrong, and whether it belongs in the presentation MVP or only in the full system. Label them **Proposed.**

Directions you should actually think through, then go further than these:

- Speech that corrects a wrong or empty profile (“I keep bees”) and a KNCCI queue to confirm it.
- The difference between a place problem (roads, for every trade in one village) and an industry problem (honey certification, in many counties) and a market problem (Fairtrade, only for people selling into Europe).
- Buyer and investor voice, not only member voice, and what joining those two hearings reveals.
- A mentor matched on the issue the farmer spoke, not only on the sector ticked in a form.
- An early movement: a topic that was rare in a county and then appears in many new notes.
- Aggregation offered when several small volumes mention the same product and the same market.
- What a county chamber officer should see versus what the national secretariat should see.
- How a section in Swahili and a section in English about the same thing become one topic without losing the original words.

Research comparable tools only as far as it changes this design: chamber directories, B2B supplier networks, export-readiness platforms, and voice-based field research. Name the lesson. Then say what Soko does that those tools do not, which is the join of a marketplace and a hearing, on the same member, in the same place, in the same industry, toward the same market.

---

## 3. The problem

Kenyan businesses and farmers, including small producers, meet buyers and investors mainly through physical events, personal introductions, and scattered records. A three-day fair can give one business a single conversation and another business about thirty contacts. Placement in the hall, sector, documents, and luck are mixed together, and the chamber cannot see which factor did the work.

Buyers and investors who want a product, a volume, a certification, and a region have to walk a venue or rely on someone who remembers a name. After the event, discovery stops.

KNCCI feels this as an institution. It facilitates trade and speaks for business, and it still depends on anecdotes when it plans the next event, the next buyer mission, or the next member programme. It does not have one governed picture of what members offer, what foreign buyers are asking for, where introductions stall, and what members say is blocking them.

The digital response is a marketplace with three interfaces:

- Members publish a full, verifiable profile and become findable.
- Buyers, investors, and partners search that supply, with an assistant that can explain a shortlist, and ask KNCCI for an introduction.
- KNCCI sees supply, demand, introductions, events, and what members say in their own words, and uses that to design support, events, advocacy, and marketing.

Two outcomes sit side by side. **Visibility:** a buyer in another country can find a Kenyan supplier and, through KNCCI, start a real conversation. **Hearing:** a farmer can describe a problem in Swahili or English, and the chamber can see that problem as data, by topic and by place, from one village up to the whole country.

The WhatsApp comparison is about value, not about copying WhatsApp. People use WhatsApp because it is useful, and the platform owner learns from the activity. Soko should be useful to the business on the day they use it. In return, KNCCI, as the facilitator, holds a rich operational picture it does not have today. That picture is a responsibility: consent, purpose, and member benefit come before any report.

---

## 4. Where this came from

### 4.1 The Uhuru Gardens letter

After a KNCCI business engagement at Uhuru Gardens, Mulinge wrote to the KNCCI President. The time on the floor was about one hour of informal interviews. Three questions guided them: whether the event met business expectations, what blocks access to investors and international markets, and whether a digital marketplace would help.

The observations that define the product:

**Outcomes were uneven, and the chamber could not explain why.** One business reported about one opportunity across three days. Another reported close to thirty new contacts. Headcount of contacts is not success by itself. The chamber needs a way to collect experience from businesses, investors, buyers, and partners, and to see what placement, sector, readiness, and follow-up had to do with the result.

**The floor was not organised as a market.** An investor looking for honey had to find one supplier and then walk the venue for the next. Businesses in the same sector were scattered, so they also missed each other. One owner, placed far from the entrance, believed visitors would never reach the stand. Placement is part of the outcome. A sector layout, clear wayfinding, and a way to discover people before and after the event would change both the visitor’s hour and the exhibitor’s chance.

**A directory is the wrong product.** The letter asked for discovery and matching of the kind people know from a large marketplace, rebuilt for business-to-business trade, investment facilitation, and export readiness. Businesses publish products and services, sector, capacity, volumes, target markets, export readiness, certifications, documents, and investment interests. Buyers and investors state requirements. An assistant shortlists businesses and can say why. KNCCI sits in the middle as facilitator and as the reader of the aggregate.

**Events and the screen are one system.** Registration, onboarding, discovery, appointments, and follow-up belong on the same records as the profile. The fair remains the place where people taste, talk, and negotiate. The screen is where they find each other before, meet the right stand during, and continue after. KNCCI should be able to count connections, follow-ups, and opportunities that are still alive.

**Peers are part of the offer.** Some businesses need a more experienced operator more than they need another booth. Mentorship, sector grouping, and aggregation (several small suppliers covering one buyer’s volume) are chamber work, not a social network added on the side.

**Feedback as a stack of paper will not scale.** Questionnaires and short interviews miss people who are busy on a stand. A digital channel, including short recordings, can sit beside interviews. Transcription, themes, and differences between groups are how a recording becomes a planning input. The letter is explicit that this complements conversation. It does not replace it.

The letter is preliminary. It is one visitor’s informal conversations, not a survey of members. Treat the stories as design fixtures. Treat the institutional recommendations as the brief. Do not describe the letter as a representative study of all KNCCI members.

### 4.2 What the presenter added

The presenter will show this product. They have since sharpened the brief in six ways. These override a thinner reading of the letter.

1. **Three interfaces, used like a normal application.** A business owner or farmer can sign in and do their work. A buyer or investor can sign in and do theirs. KNCCI can sign in and see the whole picture. Sample data is acceptable. A dead screen, a form that goes nowhere, or a role that cannot see the consequence of another role’s action is not acceptable in the presentation.

2. **The business profile is a full operating picture, not a name and a photo.** Licensing, product images, descriptions, production volume, offers, location, certifications, and the rest of the commercial identity. The design must say which of these are typed, photographed, or held as a document status.

3. **The business is allowed to see the market side.** Publishing into a void is not empowerment. A member should be able to see the kind of demand buyers and investors are expressing, how their own profile reads on that side, and where they are or are not a fit. They do not receive a foreign buyer’s private contact as a shortcut around KNCCI. They do receive visibility.

4. **KNCCI’s return is the dataset.** The chamber facilitates the introduction and the event. The platform should leave KNCCI with extremely rich, governed data about supply, demand, interaction, and what members say is hard. That data is how the chamber prepares better reports, better marketing of Kenyan supply, better event layouts, and better support programmes.

5. **Hearing is a first-class function, and it starts with voice.** A business records themselves the way they would send a WhatsApp note, in Swahili or English, and talks about the business and its problems. KNCCI does not receive a pile of audio files as the end product. The recording is cut into sections. Each section is labelled for who is speaking (a bee farmer, a dairy cooperative, a fish processor), where they are, which industry they are in, which market they are talking about, and what the issue is. Those labels are how the chamber matches every bee farmer’s issues to every other bee farmer, then splits that match by area and by market. The same sections also show a place problem that cuts across industries. The sentences in section 8 are examples of the output. They are not findings from a study.

6. **The buyer side is a working search, and the admin side watches that side too.** Buyers and investors see all businesses they are allowed to see, ask in ordinary language for a product, a volume, and a type of business, inspect documentation, and reach out through KNCCI. Admin sees those buyers and investors as data: who came, what they asked for, whom they shortlisted, whom they asked to meet, and which patterns repeat. Admin also sees business profiles, interactions, and the voice record.

The marketplace is therefore two instruments. It makes Kenyan businesses visible to serious counterparties. It makes Kenyan businesses audible to their chamber, with the hearing turned into geography and topics rather than left as hours of audio.

---

## 5. Design fixtures

Use these as scenarios the pages must be able to tell. They are fictional, built so a presenter can show cause and effect. Do not replace them with generic “Acme Ltd” examples. You may add fixtures if a page needs them.

### 5.1 Honey, volume, and certificates

Three honey businesses:

| Business | Place | About | Monthly volume | Certificates that matter |
| --- | --- | --- | --- | --- |
| Savanna Gold Apiaries | Wamunyu, Machakos | Acacia and comb honey. Contact Amina Hassan. | About 1,020 kg | KEBS and HACCP active. Organic in progress. Fairtrade not started. |
| Kitui Blossom Cooperative | Mutomo, Kitui | Table and creamed honey. | About 1,580 kg | Organic, Fairtrade, and KEBS active. |
| Isiolo Drylands Honey | Kinna, Isiolo | Wild honey, early stage. | About 280 kg | Thin documentation. Needs a mentor before a buyer. |

Elena Vogt of Nordic Pantry (Sweden) wants about 2,000 kg a month of organic, Fairtrade honey. Kitui alone is close and holds both certificates. Kitui and Savanna together can offer about 2,600 kg. Only Kitui currently holds both Organic and Fairtrade as active. Savanna can be a partner in an aggregation if the buyer will accept a certification still in progress, or if Savanna finishes it. Isiolo should not be pushed at Elena as a ready supplier. Isiolo should be offered mentorship.

A honest shortlist ranks Kitui, then Savanna, then Isiolo, and says why. A coverage line a person can read: Kitui Blossom and Savanna Gold can together offer about 2,600 kg a month against a 2,000 kg requirement.

### 5.2 The same sector, scattered on a floor

At Uhuru Gardens the honey businesses sat in different halls (legacy halls F, D, and B in the sample) instead of one honey cluster. A honey buyer had to walk the venue. The redesign of the event floor puts a sector in one place. The digital twin of that floor lets a buyer open “honey” and see the three profiles without the walk.

### 5.3 Placement and outcome

Sample pattern from the fictional Uhuru Gardens event (7–9 October 2026 in the prototype; treat the date as sample data):

- Elgon Dairy Cooperative, far from the entrance, legacy hall F: about 1 contact and 1 opportunity across three days.
- Rift Harvest Produce, near the entrance, legacy hall A: about 30 contacts.
- In the sample, stands near the entrance averaged about 23 contacts, middle stands about 9, far stands about 3.

The product has to show this as a chamber question, not as a verdict that entrance stands are better businesses. Readiness, product, and placement are visible together so KNCCI can decide what to change at the next event. The next sample event in the prototype is Mombasa Trade Week, 18–20 November 2026.

### 5.4 Other roles already sketched

- Yusuf Al-Farsi, Gulf Fresh, UAE, a buyer.
- Wanjiku Mwangi, East Africa Growth Fund, an investor, with an equity interest that fits a business such as Thika Grove Nuts.
- Peter Njoroge, Enterprise Guild, a partner who can mentor. Isiolo is the obvious match.
- A KNCCI secretariat user who can see every member, every demand note, every introduction, and every event outcome.

Keep the commercial conversation off the platform once KNCCI has introduced the two parties. Soko keeps the record of the introduction and its status. It does not become the inbox where the price is negotiated.

---

## 6. Decisions already taken

Keep these. A redesign that walks them back has missed the brief.

- The front door a stranger sees is a marketplace of member profiles. They can search, filter, and open a business.
- There is no cart, no checkout, and no price presented as a thing to buy on the screen. Capacity, minimum practical quantity, and season belong on the profile. A quoted price, if you include one, is information for a later conversation, not a purchase button.
- A public feedback form is not the home page. Hearing lives inside the business interface, as something a member chooses to record, and inside the KNCCI desk, as analysis.
- KNCCI makes the introduction. Until then, the business does not see who the outside party is. After the introduction, both sides are told to continue directly with each other.
- Documents are visible as status (verified, submitted, missing, in progress, not started). A design may add a governed view of a file for a verified counterparty or for KNCCI. It may not publish an open archive of licences.
- Matching explains itself. A score without a reason is not acceptable. A language model may sit on top of the same profiles later. The MVP can rank with transparent rules and label anything generative as generative.
- Sample people are fictional. Do not put real officials, real members, or real buyers into the demo as if they had used the product.
- The interface language for the presentation can be English, with Swahili voice as captured speech. The design must say how a Swahili recording is transcribed, shown, and analysed, including a translation into English for secretariat users who need it.

---

## 7. The three interfaces, as jobs

This section is the presenter’s intent. It is not a site map. Your document replaces this section with pages, and every page is written with the tab block in section 2.1. A job described here and never given a page, tabs, and logic is unfinished.

Minimum pages to specify. Add every page your own logic needs. Do not stop at this list.

**Interface 1.** Home for the member. Public profile as buyers see it. Edit profile, with tabs for identity, place, products, licences and certificates, markets, investment, and voice. Offerings. Demand they are allowed to see. Peers, aggregation, and mentorship. Events. Introductions. Voice, with the member tabs in section 8.4.

**Interface 2.** Discover. Assistant and shortlist, including the explained match and the coverage line. Business file, with tabs for offer, documents, place, and why this business does or does not fit. Introduction request and introduction list. Event floor. Saved requirements. The partner’s mentorship view.

**Interface 3.** Operating home. Members. One member file. Buyers, investors, and partners, including what they searched and whom they asked to meet. Introductions. Events and placement. Hearing, with every tab in section 8.4. Reports and briefings. Verification queue, including speech that disagrees with the profile.

For each of those pages, the reader must be able to follow the logic without you in the room: what the tab counts, which records it includes, which it leaves out, and which tab on another interface changes when someone acts here.

### 7.1 Interface 1 — businesses and farmers

A member comes here to be understood and to be found.

They can:

- Create and maintain a full profile: identity, location down to a locality KNCCI can map, sector, story, people, year started, and contact role.
- Add products and services with images, descriptions, unit, monthly volume, minimum sensible order, season, and what an offer actually is (for example a monthly supply, a seasonal lot, or an investment opening).
- Show licensing, certifications, and other documents as status, with the option to hold an image or file for KNCCI verification.
- State target markets, export readiness, and whether they are seeking investment, mentorship, or partners to aggregate with.
- Record a voice note in Swahili or English about the business, a problem, or an event, with clear consent.
- See how their profile appears to a buyer.
- See demand that is relevant to their sector and place, expressed as requirements rather than as a stranger’s private mobile number.
- See peers they could learn from, aggregate with, or ask to mentor them, and request that connection through KNCCI.
- Register for a chamber event, see where a sector is placed, and record how the event went, including by voice.
- Receive an introduction and see its status. Reply on the commercial substance happens off Soko.

Empowerment, in this product, means the member can tell they are visible, can tell what the market is asking, can hear peers, and can put a problem on the record in the language they actually speak.

### 7.2 Interface 2 — international buyers, investors, and partners

A counterparty comes here to find a Kenyan business and to ask KNCCI to connect them.

They can:

- Browse and search every business the chamber has cleared them to see.
- Ask in a sentence, or in structured fields, for a product, a volume, a certification, a region, a business type, or an investment thesis.
- Receive a shortlist with reasons, gaps, and a coverage reading when several businesses together meet a volume.
- Open documentation as status, and see images and descriptions.
- Shortlist, compare, and request an introduction. The request says what they want. KNCCI sends it on.
- See their own requests and the status of each introduction.
- Use the event floor, digital and physical, to meet a sector in one cluster rather than walking a hall.
- A partner can offer mentorship and be matched to a business that asked for it.

They do not get a direct-message product that bypasses the chamber. Reaching out means asking KNCCI.

Everything they do is also data for Interface 3: the requirement, the filters, the businesses opened, the shortlist, the introduction requested, the country and organisation, and the event meetings. Design the capture so a normal user is not filling in an analytics form. The work they already do is the capture.

### 7.3 Interface 3 — KNCCI admin

The secretariat comes here to run the market and to hear the country.

They can:

- See the whole member file: profile completeness, location, sector, volumes, documents, verification state, and who has been introduced to whom.
- Verify, ask for more information, or hold a profile back from outside eyes.
- See every buyer, investor, and partner: organisation, country, what they have asked for, whom they have viewed, and which introductions are waiting, live, or finished.
- See voice as sections, not as a pile of files. Open all bee farmers, then that industry in one area, then one issue across areas, then the same issue across every industry in one place, then the same industry split by market (Europe, Gulf, domestic). Play the exact span under any count. The tabs for this are required in section 8.4.
- See event outcomes beside placement: contacts, meetings, opportunities, distance from the entrance, and whether a sector was clustered.
- See interaction: profile views, searches, shortlists, introduction requests, mentorship requests, aggregation attempts, and event registrations.
- Turn those views into a briefing: a sector note, a county note, a buyer-mission note, an event-layout note, an advocacy note grounded in what members said.
- Advance an introduction along a small set of statuses and record a secretariat note. They do not take over the commercial negotiation.

Admin is the only interface that sees across all members and all outside parties. A business sees itself and the market signals it is allowed to see. A buyer sees supply and their own requests.

---

## 8. Voice, and why it is the distinctive data

A form asks a question the chamber already thought of. A voice note answers questions the chamber did not ask. That is the difference. A farmer will talk for a minute about bees, a road, a buyer in the Gulf, and a certificate, in the language they think in. Those are four facts. A dropdown called “sector” would have kept one of them, and only if they picked the right box.

Voice is unique here because the same minute can be cut and then joined in more than one direction:

- **By identity and industry.** The words say this is a bee farmer, even if the profile was left blank or ticked as general livestock. Every section from every bee farmer can then be brought together.
- **By place.** The same bee farmers split by village, county, and region. Bee farmers in Kinna are not bee farmers in Mutomo.
- **By market.** Bee farmers who are talking about Europe, the Gulf, the domestic market, or no market yet. An organic-certificate complaint from someone selling at the local market is not the same fact as an organic-certificate complaint from someone trying to reach a European buyer.
- **By issue, across industries.** Roads in one village may show up in honey, milk, and vegetables. That is a place problem. It should not be filed only under honey.
- **Against demand.** A European buyer asking for 2,000 kg of certified honey sits next to the bee-farmer sections about volume and certificates. The hearing and the marketplace are one dataset.

If the design stores the audio and a single “sentiment”, it has missed the point. The unit of analysis is the **section**.

### 8.1 What a section is

One recording produces many sections. A section is a continuous span of speech with labels. Design the labels. At least these, each with the words it came from and a confidence:

| Label | What it answers | Example |
| --- | --- | --- |
| Activity | What this person does, in their own words | Bee farmer, keeps hives, sells comb and strained honey |
| Industry | The chamber’s category, inferred from the activity | Honey and apiculture |
| Product | The thing named | Acacia honey, comb honey |
| Place spoken | Where they say they are, or where the problem is | Wamunyu; “the road from the shed” |
| Place on file | County, town, ward from the profile | Machakos / Wamunyu |
| Market | Who they sell to, or want to sell to | Europe, Gulf, domestic, COMESA, “no buyer yet” |
| Issue | The problem or need in that span | Road, certification, cold chain, price, finance |
| Ask | What they want done, if they say it | “We need the organic papers finished” |
| Fact | A number or capacity if they say one | “About a tonne a month” |
| Time span | Start and end in the recording | 0:18–0:41 |

The profile’s sector and the speech’s industry can disagree. Keep both. A disagreement is a KNCCI work item, not an error to hide.

A section can carry more than one issue only if the speaker truly mixes them in one breath. Prefer a clean cut. “The road is bad and also our organic certificate is not finished” is two sections.

### 8.2 Work this example in the design

Use a sample note from Amina at Savanna Gold. She speaks in a mix of Swahili and English, about a minute. Your document must show the transcript in both languages and the cut below, or an equivalent cut you specify in the same detail. The logic has to be visible.

What she is conveying:

1. She keeps bees in Wamunyu, Machakos. Acacia and comb.
2. They manage about a tonne a month when the season is kind.
3. The road from the packing shed is the reason buyers do not come to them.
4. Organic is in progress. Fairtrade has not been started. A European buyer would want both.
5. She has heard of a larger honey cooperative in Kitui and would aggregate if someone made the introduction.

Your design shows five sections, not one “feedback item”:

| # | Span | Activity | Industry | Place | Market | Issue or fact |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | opening | Bee farmer | Honey | Wamunyu, Machakos | — | Identity. Product: acacia, comb. |
| 2 | next | Bee farmer | Honey | Wamunyu | — | Volume, about 1,000 kg a month, seasonal. |
| 3 | next | Bee farmer | Honey | Wamunyu, the shed road | Domestic visitors and buyers who might come | Roads. |
| 4 | next | Bee farmer | Honey | Wamunyu | Europe | Certification. Organic in progress. Fairtrade not started. |
| 5 | next | Bee farmer | Honey | Kitui named as the other place | Europe, if aggregated | Collaboration. |

Then show the joins, with counts you define from a small sample of other notes (Kitui, Isiolo, a Baringo dairy note, a Kisumu cold-chain note, a second Machakos honey note). The screen must be able to answer, by clicking rather than by a written report pasted on top:

1. **All bee farmers.** Sections whose industry is honey, regardless of county. Amina, Kitui, Isiolo, and any speaker whose profile said something else but whose speech said bees.
2. **Bee farmers here.** Honey sections in Machakos only. Amina’s road is in this list. Kitui’s road, if any, is not.
3. **This issue, this industry, every area.** Certification sections inside honey, split by county. The reader sees that export-minded honey producers share a certificate problem and that Isiolo’s problem is “not started” while Kitui’s is “already held”.
4. **This issue, this area, every industry.** Road sections in one locality, honey and dairy and anyone else. If only honey mentions roads, it is an industry access problem. If dairy and vegetables mention the same road, it is a place problem and the advocacy note changes.
5. **This industry, this market.** Honey sections whose market label is Europe, set beside Elena’s 2,000 kg organic Fairtrade requirement. Fairtrade gaps matter in this view. They matter less in a view filtered to domestic market.
6. **Identity the form missed.** A sample speaker whose profile sector is livestock or blank, and whose first section says they keep bees. They appear in the bee-farmer join, and they appear in a “speech and profile disagree” queue.

Illustrative sentences, only after the counts exist in your sample:

- In this village in Baringo, 8 of 10 business notes mention roads. Those 10 are not all one industry.
- In this area of Kisumu, 9 of 10 mention refrigeration. That is a cold-chain cluster, and it should sit next to any buyer asking for chilled fish or dairy.
- Among bee farmers, certificate pain is concentrated in producers who name Europe, and it is lighter among producers who name only the local market.
- Nationally, the top issues this month are not the same list as Machakos, Kisumu, or Baringo.

“8 of 10” is an illustration of the sentence shape. In the document, replace it with fractions that your own sample sections actually produce, and show the arithmetic.

### 8.3 The pipeline, as screens

Design a screen at each step. The MVP may simulate transcription with a prepared transcript. The logic of the cut is still shown.

1. **Consent.** Before recording, the member sees what KNCCI will do: transcribe, cut into sections, label industry, place, market, and issue, and use the aggregate in chamber work. They can speak about a problem without that complaint becoming a public caption on the marketplace profile. Separate “shown on my public profile” from “used by KNCCI as hearing”.
2. **Capture.** A large record control. Swahili or English or a mix. Short, like a voice note. More than one note. A note can be tied to the profile, a product, an event day, or left as a general hearing.
3. **Transcript.** Original language kept. English beside it when the original is Swahili. The member sees their own words. KNCCI sees them.
4. **Cut.** The transcript is divided into sections as in 8.1. The member can see the cut of their own note and correct a wrong label (“that was about the road, not about price”). A correction is training data for the chamber’s trust in the machine, and it is visible as a correction.
5. **Confirm identity.** If speech says bee farmer and the profile says something else, the member is asked, in ordinary language, which is right. KNCCI sees the unresolved ones.
6. **Join.** Sections from all members are queryable on industry, place, market, and issue at the same time. One filter is not a substitute for the cross. “Honey” alone hides whether the pain is local or export. “Machakos” alone hides whether the pain is bees or the road everyone uses.
7. **Relation.** Topics co-occur inside one note and across notes. A road section and a spoilage section in the same county are one story. A Gulf buyer asking for halal fish and coastal sections about cold chain are one story. Design the view that puts a buyer’s requirement beside the sections that explain why supply cannot meet it yet.
8. **Return.** The member sees the themes of their own notes, and sees a published county or industry briefing that does not name them unless they agreed to be quoted. Hearing that never comes back is extraction. Do not promise that a note repairs a road.

Privacy: the public marketplace page does not play complaint audio. The KNCCI desk can, on the section, for the span only. Aggregates that leave the secretariat are counts and themes. A voice that identifies a person leaves only with that person’s agreement.

### 8.4 Tabs the hearing desk must have

Specify these tabs on the KNCCI hearing page, each with the full tab block from section 2.1. Add more if your logic needs them.

- **Map.** Counties, and a drill from county to locality. Colour or rank is the dominant issue, not a vanity total of recordings. Clicking a county opens its sections.
- **Industry.** Bee farmers, dairy, fish, and the rest. Inside an industry, issues ranked, then split by area.
- **Place.** One county or locality. Issues ranked, then split by industry, so a road that hits everyone separates from a certificate that hits only honey.
- **Market.** Domestic, regional, Gulf, Europe, and others you justify. Inside a market, which industries are speaking, and which issues are specific to that market.
- **Sections.** The raw cut: quote, labels, confidence, link to the span of audio. This is how a number is audited.
- **Disagreements.** Profile sector and spoken activity do not match, or spoken place and profile place do not match.
- **Beside demand.** A buyer requirement on one side, the sections that bear on it on the other. Honey volume and certificates next to Elena. Cold chain next to a chilled-product buyer.
- **Briefing.** The note a secretariat officer could take to a county meeting or a buyer mission, generated from the filters they have set, with the fractions visible.

The member’s own voice page also needs tabs, at least: record, my transcripts, my sections, and how my industry’s public briefing reads. The member does not see other members’ audio.

### 8.5 What “analysed” has to mean

Write the rules, not only the pictures.

- A recording is not a vote. The counting rule is fixed in section 8.6. Do not invent a second rule that makes the check totals unreproducible.
- A speaker who names two counties is not silently assigned to both for a road they described in one of them. The issue stays with the place named in that section.
- Industry comes from speech first when speech is specific (“bees”, “hives”, “honey”). The profile fills the gap when speech never says the work.
- Market comes from speech (“Ulaya”, “the Gulf”, “our local market”) and, if they never say it, from the target markets on the profile, marked as “from the profile, not from this note”.
- Shares always show the denominator. “80%” without “of 10 honey producers in this ward” is not an analysis.
- The officer can open every section under a percentage and play that span.
- Sample data in the MVP must be large enough to show a contrast: at least two areas with different dominant issues, at least one industry present in more than one area, and at least one issue that is about the market rather than about the place.
- Start from issues the chamber can act on, and allow new ones to appear from speech. Roads and transport, power, water, cold chain and refrigeration, storage, certification and licences, finance, prices, buyers, packaging, skills, security, weather, and market information are a starting list, not a closed one. A bucket called “other” is a failed analysis if it becomes the largest. Describe how a new issue gets named and reviewed by KNCCI.

### 8.6 The answer key

This is a fictional corpus. The people are not real members. The totals below are what the screens must be able to show if you adopt this corpus. If you extend it, recompute. If you replace it, every query below must still have an arithmetic answer of the same kind. A design that cannot land on these numbers from these rows is describing a mood, not a system.

**Counting rule.**

- Identity sections and pure volume sections are facts. They are not complaints.
- A complaint counts once per speaker, per issue, per place. If Amina says the road is bad three times, that is one roads complaint in Wamunyu.
- A speaker may have several issues. Amina counts for roads and for certification. She does not count twice for roads.
- The denominator of a share is speakers in the slice, not sections and not minutes of audio.
- Industry for the join is the industry heard in the speech. The profile is compared afterwards. Mwala Hives is a bee farmer in the join, and a disagreement on the queue, because the profile says livestock.
- Market is whatever that section is about. Amina’s road is about buyers who might visit. Her certificate talk is about Europe. Those are two sections with two markets. When a query says “Europe-facing honey”, include a speaker who has at least one honey section labelled Europe.

**How a span gets its labels.** Write this as the product’s rules, then apply them to the transcript.

1. Keep the original words. Add an English line if the original is Swahili.
2. Cut when the subject changes: a new problem, a new place, a new market, or a number that is a new fact. “The road is bad and Fairtrade has not started” is two cuts.
3. Activity comes from the words for the work. `nyuki`, `mzinga`, `asali`, bees, hives, honey → bee farmer → industry honey. Milk, `maziwa` → dairy. Fish, `samaki` → fisheries. Do not wait for the profile.
4. Place comes from the place named in that span. If the span names no place, use the speaker’s profile place and mark the label “from the profile”.
5. Market comes from the buyer or destination named in that span. `Ulaya` and Europe → Europe. Gulf, Dubai → Gulf. `soko ya ndani`, local market → domestic. If the span names no market, leave market empty. Do not copy the profile’s target markets into the span and pretend the person said them.
6. Issue comes from the harm or the ask in that span, using the starting list in 8.5. A held certificate is a fact, not an open certification complaint.
7. Store the quote, the time span, and a confidence. A human correction overwrites the label and stays visible as a correction.

**Amina’s note, as the cut must start.**

> Mimi ni mfuga nyuki hapa Wamunyu, Machakos. Tuna asali ya acacia na comb honey. Kwa mwezi mzuri tunafika karibu tani moja. Lakini barabara kutoka packing shed ni mbaya, buyers hawawezi kufika kwetu. Organic bado inaendelea, Fairtrade hatujaanza, na mnunuzi wa Ulaya anataka vyote viwili. Nimesikia cooperative kubwa ya asali Kitui. Tungeungana kama KNCCI ingetuunganisha.

English beside it: she keeps bees in Wamunyu, Machakos, acacia and comb, about a tonne in a good month, the road from the packing shed keeps buyers away, organic is in progress, Fairtrade has not started, a European buyer wants both, she would join the Kitui cooperative if KNCCI introduced them.

| Span | Labels |
| --- | --- |
| `mfuga nyuki` … `comb honey` | Activity bee farmer. Industry honey. Place Wamunyu, Machakos. Product acacia and comb. Not a complaint. |
| `tani moja` | Fact. About 1,000 kg a month, seasonal. Industry honey. Place Wamunyu. Not a complaint. |
| `barabara` … `hawawezi kufika` | Issue roads. Place the shed road, Wamunyu. Market: buyers who would come to her. |
| `Organic` … `Ulaya` | Issue certification. Organic in progress, Fairtrade not started. Market Europe. |
| `cooperative` … `Kitui` | Issue collaboration. Other place named: Kitui. Market Europe, because the join is for that buyer. |

**The rest of the corpus, one complaint row per speaker per issue.** Facts are listed only where a later screen needs the number.

| Speaker | Profile sector | Speech industry | Place | Market on the complaint | Complaint |
| --- | --- | --- | --- | --- | --- |
| Amina Hassan, Savanna Gold | Honey | Honey | Wamunyu, Machakos | Visitors who would come | Roads |
| Amina Hassan | Honey | Honey | Wamunyu, Machakos | Europe | Certification. Organic in progress. Fairtrade not started. Volume said: about 1,000 kg. |
| Mutua Ndeti, Kitui Blossom | Honey | Honey | Mutomo, Kitui | Europe | Visibility. Buyers cannot find them. Organic and Fairtrade already held. Volume on file: about 1,580 kg. This is not a certification complaint. |
| Jane Mwende, Mwala Hives | Livestock | Honey | Mwala, Machakos | Domestic | Roads |
| Jane Mwende | Livestock | Honey | Mwala, Machakos | Domestic | Price at the local market |
| Isiolo Drylands, Kinna | Honey | Honey | Kinna, Isiolo | No buyer yet | Export documents not started. Asks for a mentor. Volume on file: about 280 kg. |
| Tugen Gold | Honey | Honey | Kabarnet, Baringo | Domestic | Roads |
| Kabarnet Milk | Dairy | Dairy | Kabarnet, Baringo | Domestic | Roads |
| Kabarnet Milk | Dairy | Dairy | Kabarnet, Baringo | Domestic | Spoilage, because of that road |
| Marigat Greens | Horticulture | Horticulture | Marigat, Baringo | Domestic | Roads |
| Kabarnet Cereals | Cereals | Cereals | Kabarnet, Baringo | Domestic | Roads |
| Kabarnet Tailor | Textiles | Textiles | Kabarnet, Baringo | Domestic | Finance. Does not mention roads. |
| Manyatta Fish | Fisheries | Fisheries | Manyatta, Kisumu | Gulf | Refrigeration |
| Kisumu Dairy Fresh | Dairy | Dairy | Kisumu | Domestic | Refrigeration |
| Kisumu Greens | Horticulture | Horticulture | Kisumu | Domestic | Refrigeration |
| Lake Trader | Fisheries | Fisheries | Kisumu | Gulf | Refrigeration |
| Kisumu Pack | Packaging | Packaging | Kisumu | Domestic | Packaging. Does not mention refrigeration. |

Elena Vogt, Nordic Pantry, Sweden, is not in this table. Her requirement sits beside it: about 2,000 kg a month of organic, Fairtrade honey.

**Check totals.** A hearing screen that adopts this corpus shows these, with the names behind each fraction.

| Query | Total | Who is in it | Who is out, and why |
| --- | --- | --- | --- |
| All bee farmers | 5 speakers | Amina, Kitui Blossom, Mwala Hives, Isiolo, Tugen Gold | Dairy, fish, greens, cereals, tailor, packer. Industry came from speech. |
| Profile disagrees with speech | 1 | Mwala Hives, profile livestock, speech honey | Everyone whose profile already says honey. |
| Bee farmers in Machakos who mention roads | 2 of 2 | Amina, Mwala | Kitui, Isiolo, and Tugen are bee farmers elsewhere. |
| Bee farmers who mention roads, any county | 3 of 5 | Amina, Mwala, Tugen | Kitui’s complaint is visibility. Isiolo’s is documents. |
| Open certification or export-document complaint among bee farmers | 2 of 5 | Amina (Europe, in progress), Isiolo (not started) | Kitui already holds Organic and Fairtrade. Mwala and Tugen did not raise certificates. |
| Europe-facing honey speakers | 2 | Amina, Kitui | Mwala, Isiolo, and Tugen have no Europe label on their sections. |
| Of those two, still blocked on certification | 1 of 2 | Amina | Kitui is blocked on being found, not on the certificate. |
| Baringo speakers who mention roads | 4 of 5 | Tugen (honey), Kabarnet Milk (dairy), Marigat Greens (horticulture), Kabarnet Cereals | Kabarnet Tailor mentioned finance. This is a place problem, not a honey problem. |
| Kabarnet only, roads | 3 of 4 | Tugen, Kabarnet Milk, Kabarnet Cereals | Marigat is a different place in the same county. The tailor is the fourth Kabarnet speaker. |
| Kisumu speakers who mention refrigeration | 4 of 5 | Manyatta Fish, Kisumu Dairy Fresh, Kisumu Greens, Lake Trader | Kisumu Pack mentioned packaging. Two of the four are Gulf fish businesses. Two are domestic dairy and vegetables. The cold chain is a place problem that also sits on a Gulf fish requirement. |
| Honey volume that can be discussed with Elena | Kitui about 1,580 kg with both certificates active. Amina about 1,000 kg said aloud, certificates not ready. Together about 2,600 kg against 2,000 kg, and only Kitui is ready on both certificates. | Isiolo, Mwala, and Tugen are not in this shortlist. Isiolo’s own note asks for a mentor. |

Those totals are the logic. The map tab, the industry tab, the place tab, and the market tab are four ways to reach them. They are not four different analyses.

**What KNCCI does with a total.** A fraction that does not change a next action is a chart. Tie each check total to a move.

- Baringo, 4 of 5, four industries: a county infrastructure note about roads. Not a honey programme.
- Kisumu, 4 of 5 refrigeration, including Gulf fish: a cold-chain note, and a flag on any buyer asking for chilled fish from that coast and lake region.
- Europe honey, 1 of 2 blocked on Fairtrade and organic: a certification clinic for exporters, and a shortlist that does not pretend Amina is ready.
- Kitui, certificates held, buyers cannot find them: a marketplace and event-cluster problem, which is why honey stands in one place.
- Isiolo, documents not started, mentor asked: mentorship. Not an introduction to Elena.
- Mwala, speech says bees, form says livestock: a verification task. Ask Jane which is true before a buyer sees the profile as livestock.

### 8.7 The depth every tab must be written at

The block below is the standard. Every tab on every page, in all three interfaces, is written at this depth. Shorter than this, the tab is not designed.

**Page.** KNCCI hearing.

**Tab.** Industry.

**Sees.** A list of industries found in speech, honey first in this demo because it has five speakers. Each row shows the number of speakers, the top complaint, and how many counties. Selecting Honey opens a second level: complaints ranked, then each complaint split by county, then by market.

**Does.** Select an industry. Select a complaint. Select a county or a market. Open a speaker. Play the span. Jump to that member’s file, or to the buyer requirement that matches the product.

**Logic.** Speakers whose speech industry is honey: Amina, Kitui Blossom, Mwala, Isiolo, Tugen. Five. Top complaint is roads, 3 of 5 (Amina, Mwala, Tugen). Certification or export documents, 2 of 5 (Amina, Isiolo). Visibility, 1 of 5 (Kitui). Price, 1 of 5 (Mwala). Roads split by place: Machakos 2 (Amina, Mwala), Baringo 1 (Tugen), Kitui 0, Isiolo 0. Certification split by market: Europe 1 (Amina), no buyer yet 1 (Isiolo). Kitui is absent from the certification complaint because both certificates are already held. Mwala is inside Honey because the speech said bees, even though the profile says livestock. That disagreement is a badge on her row, and the row also exists on the Disagreements tab.

**Writes.** Nothing, until the officer saves a briefing from this filter. The briefing stores the filter, the fraction, and the speaker ids behind it.

**Reads from.** Sections produced by the cut. Member profiles, for the disagreement badge only. Elena’s requirement, when the officer turns on “beside demand”.

**Hidden.** The audio is not on the public marketplace. A county officer, if you propose that role, does not see other counties’ speaker names. Say so if you propose it. The national secretariat sees this whole tab.

**Empty.** “No speech in this industry yet.” The industry does not disappear from the member directory just because nobody has recorded.

**Presenter.** Open Industry. Honey. Read 5 speakers and 3 of 5 roads. Open Amina’s road span and play it. Switch the split to market and show that the certificate complaint is Europe, not the local market. Click Mwala and land on Disagreements.

Write the Place tab for Baringo so it shows 4 of 5 speakers and four industries, which is how the officer tells a place problem from a honey problem. Write the Market tab for Europe so honey’s remaining certificate gap appears, and for Gulf so Kisumu fish and refrigeration appear. Write Beside demand so Elena’s 2,000 kg sits next to Kitui’s ready 1,580 kg and Amina’s not-ready 1,000 kg, with Isiolo’s mentor request visible and not converted into a fake match.

Then write every other tab in the system at that same depth: member profile tabs, buyer search, introduction, event floor, verification. Each one names the records in, the rule, and the records out.

### 8.8 Where you still have to think

Section 8.6 is the floor of the hearing logic. It is not the end of it. In **Ideas this brief did not name**, go past this corpus. The promising directions are already listed in section 2.2. Push them into pages and tabs, with the same arithmetic standard: if you claim a new join, show a tiny sample and the total. A sentence like “AI will find insights” is not a proposal.

---

## 9. What the current prototype already proved

A Next.js application in this project already lets a presenter do a thin version of the three roles. Use it as evidence of what is understood. Do not preserve its layout. The visual design has been rejected more than once and is not a constraint.

It already has:

- Sample members across honey, horticulture, coffee, textiles, leather, dairy, spices, nuts, fish, and logistics, with county, products, monthly capacity, certifications, document status, investment interest, and a fictional Uhuru Gardens result.
- A public profile and a directory, search, and an introduction request.
- A member desk for the profile, offerings, events, and peers.
- A market desk with filters, a sentence brief, an explained ranking, a shortlist, introductions, and an event floor.
- An admin desk with member counts, document gaps, demand, the honey coverage story, placement averages, and introduction status.
- A small text-theme reader for written reflections. It is not the voice pipeline in section 8. Voice, Swahili, section-level facts, and geographic roll-up are not built.

Where the prototype is thin, your design should be specific: licensing images, a true record-and-transcribe flow, maps, complaint aggregates, buyer-side analytics, and the member’s view of demand.

---

## 10. Data the design has to reckon with

Go beyond this list. For every extra field, say why a chamber or a buyer would act differently if they had it.

**From a business.** Legal and trading name, chamber membership status, county, town or ward or village, GPS or a map pin if they will set one, sector and a more precise product family, languages the contact speaks, production system (farm, cooperative, processor, trader), people and seasonality, products with images and descriptions, monthly and seasonal volume, minimum order, unit, quality notes, certifications and licences with status and expiry, export experience, target markets, cold chain and packing capability, year started, investment sought and the use of funds, mentorship sought or offered, willingness to aggregate, event attendance, and the voice sections they have contributed.

**From a buyer or investor.** Organisation, country, role, sectors, volumes, quality and certificate requirements, target sourcing regions, ticket size and instrument if they invest, businesses viewed, searches run, shortlists, introduction requests, meetings booked, and whether an introduction progressed. Usage is the trail of those actions, not a separate surveillance mode.

**From an event.** Event, date, venue, registered businesses, sector assignment, hall and distance from the entrance, appointments, contacts the member reports, opportunities still open, and voice or written reflections from that day.

**From the chamber’s own work.** Verification decisions, introduction status, secretariat notes, briefs generated, and which aggregate was used in a report.

**Collaboration data.** Who asked to aggregate, who asked for a mentor, who accepted, and whether a combined volume was shown to a buyer.

Specify the smallest set that makes the honey scenario, the placement scenario, and the Baringo/Kisumu hearing scenario all demonstrable.

---

## 11. How the three interfaces meet

Write these paths as user-visible sequences, naming the page on each side.

1. Amina completes Savanna Gold’s profile, adds licence status and product photos, and records a Swahili note about the road to the packing shed and the organic certificate still in progress. She can open the buyer view of her own profile. She can see that a European honey requirement exists at about 2,000 kg, without being handed Elena’s phone number.
2. Elena searches for organic Fairtrade honey at that volume. The shortlist explains Kitui, Savanna, and Isiolo. She requests an introduction to Kitui, and a second one to Savanna if aggregation is possible. She can see document status.
3. KNCCI sees both requests, the coverage line, and Amina’s voice sections under roads and certification, located in Machakos, in honey. The desk can show that this is a different topic mix from the sample notes in Baringo and Kisumu.
4. Peter is matched to Isiolo as a mentor. Isiolo does not appear as a finished supplier for Elena.
5. At the next event, honey is one cluster. The three profiles sit together on the digital floor. Afterwards, reported contacts can be compared with distance from the entrance.
6. KNCCI can export the logic of a briefing: this buyer requirement, these three suppliers, this certificate gap, these place-based complaints, this recommended next step (aggregation conversation, certification support, or a county infrastructure issue to raise). The MVP can show the briefing on screen. A real export can wait.

---

## 12. What we do not know

Research these. If a public source answers one, cite it and mark it confirmed. If not, leave it as an open question inside the design.

- How KNCCI membership is actually granted, priced, and renewed, and how a county chamber relates to the national secretariat in data terms.
- Who is allowed to verify a member, a licence, or an export certificate, and which documents the chamber already asks for.
- Whether KNCCI already has a CRM, a member directory, an event tool, or a buyer-mission list that Soko would have to sit beside.
- How introductions are made today, and whether a staff member is expected to stay on the thread.
- What consent members already give when they join, and what a voice note requires on top of that under Kenyan data protection practice.
- Which languages matter beyond English and Swahili for the businesses KNCCI most wants on the platform.
- How county boundaries, wards, and trading centres should be named so that “a village in Baringo” is a real aggregation unit and not a free-text mess.
- What KNCCI is willing to show a member about other members, and what it is willing to show a foreign buyer before verification.
- What “success” is for the chamber: a meeting, a shipment, a member retained, a policy brief, a full hall. The product should not pretend one number is the answer.
- What the presenter needs on the day of the demo: one laptop, no accounts, sample data that survives a refresh. Design the MVP path around that.

---

## 13. Presentation MVP

The MVP has no production database and no paid transcription API. It still has to feel like software.

- Three sign-in paths, each landing in the right interface.
- Records that persist in the browser so a change made in one role is still there after a refresh, and is visible in the role that should see it.
- At least one full loop: edit or confirm a profile, record or submit a voice moment, see a prepared transcript cut into topics and pinned to a county, search as a buyer, request an introduction, see that request on the KNCCI desk, advance it, see the new status on both sides.
- At least one map or placed layout: businesses by county, or the event floor by sector. Prefer a map for voice topics by county, because the hearing claim is geographic.
- At least one analysis view with the sample sentences in section 8, computed from sample sections you define, so the presenter is not reading a hardcoded paragraph that ignores the data.
- Labels on anything simulated. A prepared transcript is honest if the screen says the live speech-to-text service is not connected in this demonstration.
- No requirement to build accounts, hosting, or a back office for real members in this pass.

Your design document should include a “demo script” of about two minutes for each interface, using the fixtures in section 5.

---

## 14. Quality bar

The design is good when a KNCCI officer who was not in the room can answer, from your document alone:

- What does a farmer do on a Tuesday, in which language, and what does the chamber know on Wednesday that it did not know on Monday?
- What does a buyer in Stockholm see, what do they never see, and how do they reach a supplier?
- Which tab shows that roads dominate one place and refrigeration another, and which sections sit under that sentence?
- Which tab gathers every bee farmer, including Jane at Mwala Hives whose form said livestock, and then shows 3 of 5 bee farmers on roads, 2 of 5 on certificates, and only 1 of 2 Europe-facing honey businesses still blocked on certification?
- Which tab shows Baringo as 4 of 5 speakers across honey, dairy, horticulture, and cereals, so the road is a place problem, and Kisumu as 4 of 5 on refrigeration?
- Which page stops Isiolo from being sent to Elena, and points them to a mentor instead?
- What will the presenter click, in order, to prove all of that without a database?

Write in concrete nouns. Name pages. Name tabs. For every tab, match the depth of section 8.7. Where you are guessing about KNCCI, say so. A design that cannot recompute section 8.6 from its own rows is not finished.
