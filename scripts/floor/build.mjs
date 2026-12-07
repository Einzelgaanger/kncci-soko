#!/usr/bin/env node
/**
 * National floor generator. Preserves docs/soko-seed.json story records.
 * Usage: node scripts/floor/build.mjs --scale 0.05 --seed 20261204
 */
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "../..");
const outDir = join(root, "public/floor/v1");

function arg(name, fallback) {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 ? process.argv[i + 1] : fallback;
}

const scale = Number(arg("scale", "0.05"));
const seedNum = Number(arg("seed", "20261204"));

function mulberry32(a) {
  return function () {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rand = mulberry32(seedNum);
const pick = (arr) => arr[Math.floor(rand() * arr.length)];
const chance = (p) => rand() < p;

const COUNTIES = [
  "mombasa", "kwale", "kilifi", "tana-river", "lamu", "taita-taveta", "garissa", "wajir", "mandera",
  "marsabit", "isiolo", "meru", "tharaka-nithi", "embu", "kitui", "machakos", "makueni", "nyandarua",
  "nyeri", "kirinyaga", "muranga", "kiambu", "turkana", "west-pokot", "samburu", "trans-nzoia",
  "uasin-gishu", "elgeyo-marakwet", "nandi", "baringo", "laikipia", "nakuru", "narok", "kajiado",
  "kericho", "bomet", "kakamega", "vihiga", "bungoma", "busia", "siaya", "kisumu", "homa-bay",
  "migori", "kisii", "nyamira", "nairobi",
];

const WEIGHTS = Object.fromEntries(
  COUNTIES.map((c) => {
    let w = 1;
    if (["nairobi", "kiambu", "nakuru", "mombasa", "kisumu", "machakos", "kiambu"].includes(c)) w = 4;
    if (["baringo", "kitui", "isiolo", "nyeri", "bungoma"].includes(c)) w = 2.5;
    return [c, w];
  }),
);

const SECTORS = ["honey", "dairy", "horticulture", "fisheries", "cereals", "coffee", "nuts", "spices", "livestock", "textiles", "packaging", "leather"];
const DOCS = ["KEBS", "HACCP", "Organic", "Fairtrade", "Halal"];
const ISSUES = ["roads", "refrigeration", "certification", "export_documents", "finance", "prices", "visibility", "power", "water", "storage"];
const FIRST = ["Amina", "Mutua", "Jane", "Peter", "Wanjiku", "Yusuf", "Grace", "Samuel", "Faith", "Brian", "Mercy", "Joseph", "Lucy", "Daniel", "Esther", "Kevin", "Njeri", "Otieno", "Chebet", "Hassan"];
const LAST = ["Hassan", "Ndeti", "Mwende", "Njoroge", "Mwangi", "Al-Farsi", "Otieno", "Kipruto", "Wambui", "Ochieng", "Kamau", "Achieng", "Koech", "Barasa", "Mutiso", "Cheruiyot"];
const ORGS = ["Pantry", "Fresh", "Trade", "Holdings", "Partners", "Capital", "Guild", "Exports", "Sourcing", "Ventures"];

function weightedCounty() {
  const total = Object.values(WEIGHTS).reduce((a, b) => a + b, 0);
  let r = rand() * total;
  for (const c of COUNTIES) {
    r -= WEIGHTS[c];
    if (r <= 0) return c;
  }
  return "nairobi";
}

function n(base) {
  return Math.max(0, Math.round(base * scale));
}

const story = JSON.parse(readFileSync(join(root, "docs/soko-seed.json"), "utf8"));

const targets = {
  members: n(100_000),
  buyers: n(2_500),
  investors: n(4_500),
  partners: n(400),
  intros: n(12_000),
  sectionsExtra: n(8_000),
};

const storyMemberIds = new Set(story.members.map((m) => m.id));
const members = [...story.members];
const counterparties = [...story.counterparties];
const introRequests = [...(story.introRequests || [])];
const sections = [...story.sections];
const recordings = [...story.recordings];
const gazetteer = [...story.gazetteer];

for (const c of COUNTIES) {
  if (!gazetteer.some((p) => p.id === c && p.level === "county")) {
    gazetteer.push({ id: c, name: c.replace(/(^|-)(\w)/g, (_, a, b) => (a ? " " : "") + b.toUpperCase()), level: "county", parent: null });
  }
}

const extraMembers = Math.max(0, targets.members - members.length);
for (let i = 0; i < extraMembers; i++) {
  const county = weightedCounty();
  const sector = pick(SECTORS);
  const id = `m-${String(i).padStart(6, "0")}`;
  const published = chance(0.64);
  const held = published && chance(0.015);
  const stageRoll = rand();
  const docs = DOCS.map((type) => {
    let status = "not_started";
    if (stageRoll > 0.55) status = "verified";
    else if (stageRoll > 0.35) status = pick(["submitted", "in_progress", "verified"]);
    if (type === "Halal" && chance(0.92)) status = "not_started";
    return { type, status, expiry: status === "verified" && chance(0.2) ? "2026-06-01" : null };
  });
  members.push({
    id,
    name: `${pick(FIRST)} ${pick(LAST)} ${sector[0].toUpperCase()}${sector.slice(1)}`,
    contact: `+2547${String(10000000 + i).slice(0, 8)}`,
    sector,
    placeId: county,
    verified: docs.some((d) => d.status === "verified"),
    published,
    held: held || undefined,
    kncciFlag: held ? "mentoring_route" : undefined,
    products: [
      {
        id: `${id}-p1`,
        name: sector,
        unit: "kg",
        monthlyVolume: Math.round(50 + rand() * 2500),
        minQty: 20,
        seasonMonths: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].filter(() => chance(0.7)),
        photos: [],
      },
    ],
    documents: docs,
    targetMarkets: chance(0.4) ? ["europe", "domestic"] : ["domestic"],
    exportExperience: chance(0.25) ? ["eu"] : [],
    seekingInvestment: chance(0.08) ? { band: "50k-200k", instrument: "equity", useOfFunds: "capacity", stage: "growth" } : null,
    mentorshipSought: !!held || chance(0.05),
    aggregationOpen: chance(0.1),
  });
}

function addParty(type, count, prefix) {
  for (let i = 0; i < count; i++) {
    const id = `${prefix}-${String(i).padStart(5, "0")}`;
    if (counterparties.some((p) => p.id === id)) continue;
    counterparties.push({
      id,
      name: `${pick(FIRST)} ${pick(LAST)}`,
      org: `${pick(LAST)} ${pick(ORGS)}`,
      country: pick(["Kenya", "UAE", "Germany", "Netherlands", "Saudi Arabia", "UK", "India"]),
      region: pick(["East Africa", "Gulf", "Northern Europe", "Asia", "Domestic"]),
      type,
      orgType: type === "buyer" ? "importer" : type === "investor" ? "fund" : "guild",
      cleared: chance(0.85),
      contact: `desk-${id}@example.com`,
      thesis: type === "investor" ? { sectors: [pick(SECTORS), pick(SECTORS)], ticket: "50-200k", instruments: ["equity"] } : undefined,
      expertise: type === "partner" ? [pick(SECTORS), "export"] : undefined,
      hoursPerMonth: type === "partner" ? 4 + Math.floor(rand() * 12) : undefined,
    });
  }
}

const existingBuyers = counterparties.filter((p) => p.type === "buyer").length;
const existingInvestors = counterparties.filter((p) => p.type === "investor").length;
const existingPartners = counterparties.filter((p) => p.type === "partner").length;
addParty("buyer", Math.max(0, targets.buyers - existingBuyers), "buyer");
addParty("investor", Math.max(0, targets.investors - existingInvestors), "inv");
addParty("partner", Math.max(0, targets.partners - existingPartners), "partner");

const publishedIds = members.filter((m) => m.published && !m.held).map((m) => m.id);
const buyers = counterparties.filter((p) => p.type === "buyer");
for (let i = 0; i < targets.intros; i++) {
  const status = pick(["requested", "reviewing", "awaiting_member", "introduced", "continuing", "closed", "held"]);
  const day = 1 + Math.floor(rand() * 338);
  const at = `2026-${String(Math.min(12, Math.ceil(day / 28))).padStart(2, "0")}-${String((day % 28) + 1).padStart(2, "0")}`;
  const memberId = pick(publishedIds);
  const party = pick(buyers);
  introRequests.push({
    id: `IR-${String(i).padStart(5, "0")}`,
    counterpartyId: party.id,
    memberIds: [memberId],
    purpose: "buy",
    message: "Introduction request from the floor generator.",
    source: pick(["assistant", "investment", "mentorship", "chamber"]),
    status,
    history: [{ status, at, by: party.id }],
    kncciNotes: [],
    memberAccepted: status === "introduced" || status === "continuing" ? { [memberId]: true } : undefined,
  });
}

// Extra hearing sections so many counties light up
const speakersPool = publishedIds.slice(0, Math.min(publishedIds.length, Math.max(200, n(5000))));
for (let i = 0; i < targets.sectionsExtra; i++) {
  const speakerId = pick(speakersPool);
  const member = members.find((m) => m.id === speakerId);
  if (!member) continue;
  const recId = `RX-${String(i).padStart(5, "0")}`;
  if (!recordings.some((r) => r.id === recId)) {
    recordings.push({
      id: recId,
      speakerId,
      language: "en",
      tie: "floor",
      simulated: true,
      consent: { hearing: true, quoteByName: false, publicClip: false },
      round: "round-1",
      capturedAt: "2026-06-01",
    });
  }
  const issue = pick(ISSUES);
  sections.push({
    id: `SX-${String(i).padStart(5, "0")}`,
    recordingId: recId,
    speakerId,
    speakerGroup: "member",
    type: "complaint",
    activity: null,
    industry: member.sector,
    industrySource: "profile",
    product: member.sector,
    placeId: member.placeId,
    placeSource: "profile",
    otherPlaceId: null,
    market: pick(["domestic", "europe", "gulf", "eac", null]),
    issue,
    ask: null,
    fact: null,
    quoteOrig: `${issue} affects our ${member.sector}.`,
    quoteEn: `${issue} affects our ${member.sector}.`,
    start: 0,
    end: 3,
    confidence: 0.85 + rand() * 0.14,
    linkedSectionId: null,
    correctedFrom: null,
  });
}

// Story guards
function guard(id, ok, detail) {
  if (!ok) {
    console.error(`GUARD ${id} FAILED: ${detail}`);
    process.exit(1);
  }
  console.log(`GUARD ${id} ok`);
}

guard("G1", ["savanna-gold", "kitui-blossom", "isiolo-drylands", "mwala-hives"].every((id) => members.some((m) => m.id === id)), "story members");
guard("G2", ["elena", "yusuf", "wanjiku", "peter"].every((id) => counterparties.some((p) => p.id === id)), "story counterparties");
guard("G3", ["u-amina", "u-elena", "u-kncci", "u-machakos"].every((id) => story.users.some((u) => u.id === id)), "story users");
guard("G4", story.disagreements.some((d) => d.id === "DIS-1"), "DIS-1");
guard("G5", ["R-ELENA", "R-YUSUF"].every((id) => story.requirements.some((r) => r.id === id)), "requirements");
guard("G6", story.stands.filter((s) => s.eventId === "uhuru-2026").length === 9, "uhuru stands");

const memberIndex = members.map((m) => ({
  id: m.id,
  name: m.name,
  sector: m.sector,
  placeId: m.placeId,
  published: !!m.published && !m.held,
  stage: m.documents.some((d) => d.status === "verified")
    ? m.documents.some((d) => d.type === "HACCP" && d.status === "verified") && m.targetMarkets.some((x) => x !== "domestic")
      ? 2
      : 1
    : 0,
  kg: m.products.reduce((s, p) => s + (p.monthlyVolume ?? 0), 0),
  story: storyMemberIds.has(m.id),
}));

const byCounty = {};
const bySector = {};
memberIndex.forEach((m) => {
  if (!m.published) return;
  const county = m.placeId.split(".")[0];
  byCounty[county] = byCounty[county] || { files: 0, kg: 0 };
  byCounty[county].files += 1;
  byCounty[county].kg += m.kg;
  bySector[m.sector] = bySector[m.sector] || { files: 0, kg: 0 };
  bySector[m.sector].files += 1;
  bySector[m.sector].kg += m.kg;
});

const introByStatus = {};
introRequests.forEach((i) => {
  introByStatus[i.status] = (introByStatus[i.status] || 0) + 1;
});

const meta = {
  version: 1,
  seed: seedNum,
  scale,
  generatedAt: new Date().toISOString(),
  counts: {
    members: members.length,
    published: memberIndex.filter((m) => m.published).length,
    buyers: counterparties.filter((p) => p.type === "buyer").length,
    investors: counterparties.filter((p) => p.type === "investor").length,
    partners: counterparties.filter((p) => p.type === "partner").length,
    intros: introRequests.length,
    sections: sections.length,
    recordings: recordings.length,
    counties: COUNTIES.length,
  },
};

const aggregates = {
  byCounty,
  bySector,
  introByStatus,
  speakers: new Set(sections.map((s) => s.speakerId)).size,
  complaints: sections.filter((s) => s.type === "complaint").length,
};

mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "meta.json"), JSON.stringify(meta, null, 2));
writeFileSync(join(outDir, "aggregates.json"), JSON.stringify(aggregates));
writeFileSync(join(outDir, "members.index.json"), JSON.stringify(memberIndex));
writeFileSync(
  join(outDir, "story.json"),
  JSON.stringify({
    members: story.members,
    counterparties: story.counterparties,
    users: story.users,
    requirements: story.requirements,
    disagreements: story.disagreements,
    stands: story.stands,
    events: story.events,
  }),
);
writeFileSync(
  join(outDir, "counterparties.index.json"),
  JSON.stringify(
    counterparties.map((p) => ({ id: p.id, name: p.name, org: p.org, type: p.type, country: p.country, cleared: p.cleared })),
  ),
);

console.log("Wrote", outDir);
console.log(JSON.stringify(meta.counts, null, 2));
console.log("Note: live desks still load docs/soko-seed.json via SeedRepo. Floor indexes are ready for StaticRepo.");
