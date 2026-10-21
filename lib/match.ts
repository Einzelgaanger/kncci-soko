import { num } from "./format";
import type { Business, CapacityUnit, CertStatus } from "./types";

export interface Brief {
  text: string;
  sectors: Business["sector"][];
  markets: string[];
  certifications: string[];
  minMonthly: number | null;
  unit: "kg" | "pieces" | null;
  intent: "buy" | "invest" | "mentor";
}

export interface RankedBusiness {
  business: Business;
  score: number;
  reasons: string[];
  capacity: number;
}

const SECTOR_WORDS: { sector: Business["sector"]; pattern: RegExp }[] = [
  { sector: "Honey & Apiculture", pattern: /\b(honey|apiary|apiculture|beekeep\w*|bees)\b/i },
  { sector: "Horticulture", pattern: /\b(horticulture|avocado|french beans|fresh produce|mangoes|mango)\b/i },
  { sector: "Coffee & Tea", pattern: /\b(coffee|tea)\b/i },
  { sector: "Textiles & Apparel", pattern: /\b(apparel|textile|garment|clothing|stitching)\b/i },
  { sector: "Leather", pattern: /\b(leather|hides|footwear)\b/i },
  { sector: "Dairy & Livestock", pattern: /\b(dairy|milk|yoghurt|yogurt|livestock)\b/i },
  { sector: "Spices", pattern: /\b(spice|spices|cardamom|cloves|clove)\b/i },
  { sector: "Nuts & Oils", pattern: /\b(macadamia|nuts|edible oil)\b/i },
  { sector: "Fisheries", pattern: /\b(fish|fisheries|tilapia|seafood|prawn)\b/i },
  { sector: "Logistics", pattern: /\b(logistics|freight|clearing|shipping)\b/i },
];

const MARKET_WORDS: { name: string; pattern: RegExp }[] = [
  { name: "European Union", pattern: /\b(eu|europe|european|nordic|germany|netherlands|sweden|france)\b/i },
  { name: "United Kingdom", pattern: /\b(uk|britain|united kingdom)\b/i },
  { name: "United States", pattern: /\b(usa|u\.s\.|united states|america|agoa)\b/i },
  { name: "Gulf", pattern: /\b(gulf|uae|dubai|saudi|qatar|gcc)\b/i },
  { name: "COMESA", pattern: /\b(comesa|uganda|rwanda|tanzania)\b/i },
  { name: "China", pattern: /\bchina\b/i },
  { name: "Domestic", pattern: /\b(domestic|local market|nairobi retail)\b/i },
];

const CERT_WORDS: { name: string; pattern: RegExp }[] = [
  { name: "Organic", pattern: /\borganic\b/i },
  { name: "Fairtrade", pattern: /\bfair\s?trade\b/i },
  { name: "GlobalG.A.P.", pattern: /\bglobal\s?g\.?a\.?p\.?\b/i },
  { name: "HACCP", pattern: /\bhaccp\b/i },
  { name: "ISO 22000", pattern: /\biso\b/i },
  { name: "Halal", pattern: /\bhalal\b/i },
  { name: "AGOA compliant", pattern: /\bagoa\b/i },
  { name: "KEBS", pattern: /\bkebs\b/i },
  { name: "Rainforest Alliance", pattern: /\brainforest\b/i },
];

export function capacityOf(business: Business, unit: CapacityUnit): number {
  return business.products
    .filter((product) => product.unit === unit)
    .reduce((sum, product) => sum + product.monthlyCapacity, 0);
}

export function certStatus(business: Business, name: string): CertStatus | "absent" {
  return business.certifications.find((item) => item.name === name)?.status ?? "absent";
}

export function readiness(business: Business): {
  score: number;
  parts: { label: string; score: number; max: number; note: string }[];
} {
  const active = business.certifications.filter((item) => item.status === "active").length;
  const progressing = business.certifications.filter((item) => item.status === "in-progress").length;
  const certScore = Math.min(25, active * 7 + progressing * 3);
  const docPoints = business.documents.reduce(
    (sum, doc) => sum + (doc.status === "verified" ? 2 : doc.status === "submitted" ? 1 : 0),
    0,
  );
  const docScore = Math.round((docPoints / Math.max(1, business.documents.length * 2)) * 20);
  const marketScore = Math.min(15, business.targetMarkets.length * 5);
  const capScore = business.products.some((product) => product.monthlyCapacity > 0) ? 15 : 0;
  const trackScore = Math.min(10, Math.round((2026 - business.founded) / 2));
  const memberScore = business.verified === "verified" ? 15 : business.verified === "pending" ? 6 : 2;
  const parts = [
    {
      label: "Certifications",
      score: certScore,
      max: 25,
      note: `${active} active, ${progressing} in progress`,
    },
    {
      label: "Documents",
      score: docScore,
      max: 20,
      note: `${business.documents.filter((doc) => doc.status === "verified").length} verified`,
    },
    {
      label: "Target markets",
      score: marketScore,
      max: 15,
      note: business.targetMarkets.join(", ") || "None named",
    },
    {
      label: "Declared capacity",
      score: capScore,
      max: 15,
      note: capScore ? "Monthly volumes are on the profile" : "Add a volume",
    },
    {
      label: "Track record",
      score: trackScore,
      max: 10,
      note: `Operating since ${business.founded}`,
    },
    {
      label: "Membership",
      score: memberScore,
      max: 15,
      note:
        business.verified === "verified"
          ? "KNCCI has verified this member"
          : "Verification still open",
    },
  ];
  return {
    score: Math.min(100, parts.reduce((sum, part) => sum + part.score, 0)),
    parts,
  };
}

export function parseBrief(text: string, overrides?: Partial<Brief>): Brief {
  const source = text.trim();
  const sectors = SECTOR_WORDS.filter((item) => item.pattern.test(source)).map((item) => item.sector);
  const markets = MARKET_WORDS.filter((item) => item.pattern.test(source)).map((item) => item.name);
  const certifications = CERT_WORDS.filter((item) => item.pattern.test(source)).map((item) => item.name);
  const tonne = source.match(/(\d+(?:\.\d+)?)\s*(?:tonnes|tons|tonne|mt)\b/i);
  const kilo = source.match(/(\d[\d,]*)\s*kg\b/i);
  const pieces = source.match(/(\d[\d,]*)\s*pieces\b/i);
  let minMonthly: number | null = null;
  let unit: Brief["unit"] = null;
  if (tonne) {
    minMonthly = Math.round(parseFloat(tonne[1]) * 1000);
    unit = "kg";
  } else if (kilo) {
    minMonthly = parseInt(kilo[1].replace(/,/g, ""), 10);
    unit = "kg";
  } else if (pieces) {
    minMonthly = parseInt(pieces[1].replace(/,/g, ""), 10);
    unit = "pieces";
  }
  let intent: Brief["intent"] = "buy";
  if (/\b(mentor|mentorship|guidance)\b/i.test(source)) intent = "mentor";
  else if (/\b(invest(?:or|ment|ing)?|equity|capital|ticket)\b/i.test(source)) intent = "invest";
  return {
    text: source,
    sectors: overrides?.sectors ?? sectors,
    markets: overrides?.markets ?? markets,
    certifications: overrides?.certifications ?? certifications,
    minMonthly: overrides?.minMonthly === undefined ? minMonthly : overrides.minMonthly,
    unit: overrides?.unit === undefined ? unit : overrides.unit,
    intent: overrides?.intent ?? intent,
  };
}

function overlaps<T>(left: T[], right: T[]): T[] {
  return left.filter((item) => right.includes(item));
}

function phrase(items: string[]): string {
  if (items.length <= 1) return items[0] ?? "";
  if (items.length === 2) return `${items[0]} and ${items[1]}`;
  return `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
}

export function scoreBusiness(business: Business, brief: Brief): RankedBusiness {
  const reasons: string[] = [];
  let score = 0;
  const sectorHit =
    brief.sectors.length === 0 || brief.sectors.includes(business.sector);
  if (brief.sectors.includes(business.sector)) {
    score += 28;
    reasons.push(`Works in ${business.sector}.`);
  } else if (brief.sectors.length > 0) {
    score -= 6;
  } else if (brief.text) {
    score += 8;
  }

  const productText = business.products.map((product) => `${product.name} ${product.summary}`).join(" ");
  const words = brief.text
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter((word) => word.length > 3 && !["with", "from", "that", "this", "month", "certified", "preferred", "around"].includes(word));
  const hits = words.filter((word) => productText.toLowerCase().includes(word) || business.summary.toLowerCase().includes(word));
  if (hits.length > 0) {
    score += Math.min(12, hits.length * 4);
  }

  const marketHit = overlaps(brief.markets, business.targetMarkets);
  if (marketHit.length > 0) {
    score += 14;
    reasons.push(`Sells toward ${marketHit.join(" and ")}.`);
  } else if (brief.markets.length > 0) {
    reasons.push("Target markets do not yet include this destination.");
  }

  const held = brief.certifications.filter((name) => certStatus(business, name) === "active");
  const underway = brief.certifications.filter((name) => certStatus(business, name) === "in-progress");
  const missing = brief.certifications.filter((name) => {
    const status = certStatus(business, name);
    return status === "not-started" || status === "absent";
  });
  if (held.length > 0) {
    score += Math.min(24, held.length * 10);
    reasons.push(`Holds ${phrase(held)}.`);
  }
  if (underway.length > 0) {
    score += Math.min(8, underway.length * 4);
    reasons.push(`${phrase(underway)} ${underway.length > 1 ? "are" : "is"} in progress.`);
  }
  if (missing.length > 0) {
    reasons.push(`${phrase(missing)} ${missing.length > 1 ? "are" : "is"} not started.`);
  }

  const unit = brief.unit ?? "kg";
  const inSector = brief.sectors.length === 0 || brief.sectors.includes(business.sector);
  const capacity = unit === "pieces" ? capacityOf(business, "pieces") : capacityOf(business, "kg");
  if (brief.minMonthly && brief.intent === "buy" && inSector) {
    if (capacity >= brief.minMonthly && capacity > 0) {
      score += 14;
      reasons.push("Monthly capacity covers the volume in this brief.");
    } else if (capacity > 0) {
      score += 7;
      reasons.push(
        `Can supply ${num(capacity)} ${unit} a month, under the ${num(brief.minMonthly)} ${unit} requested.`,
      );
    }
  }

  const ready = readiness(business).score;
  if (brief.intent === "invest") {
    score += Math.round(ready / 5);
    if (business.investment.seeking) {
      score += 18;
      reasons.push(`Raising ${business.investment.ticket}. ${business.investment.useOfFunds}`);
    } else {
      reasons.push("Not currently raising capital.");
    }
  } else if (brief.intent === "mentor") {
    if (business.seekingMentor) {
      score += 26;
      reasons.push("Has asked KNCCI for a mentor.");
    }
    const missingDocs = business.documents.filter((doc) => doc.status === "missing").length;
    if (missingDocs > 0) {
      score += 8;
      reasons.push(`${missingDocs} export documents are still missing.`);
    }
  } else {
    score += Math.round(ready / 12);
  }

  if (business.verified === "verified") score += 5;
  else reasons.push("Membership verification is still open.");

  if (!sectorHit && brief.sectors.length > 0) {
    score = Math.max(0, score - 10);
  }

  const uniqueReasons = reasons.filter((reason, index) => reasons.indexOf(reason) === index).slice(0, 4);
  return {
    business,
    score: Math.max(0, Math.min(100, score)),
    reasons: uniqueReasons,
    capacity,
  };
}

export function rankBusinesses(list: Business[], brief: Brief): RankedBusiness[] {
  return list
    .map((business) => scoreBusiness(business, brief))
    .sort((a, b) => b.score - a.score || b.business.views - a.business.views);
}

export function coverageLine(ranked: RankedBusiness[], brief: Brief): string | null {
  if (brief.intent !== "buy" || !brief.minMonthly || !brief.unit) return null;
  const useful = ranked
    .filter((row) => {
      if (row.score < 50 || row.capacity <= 0) return false;
      if (brief.sectors.length > 0 && !brief.sectors.includes(row.business.sector)) return false;
      return true;
    })
    .slice(0, 4);
  if (useful.length === 0) return null;
  const total = useful.reduce((sum, row) => sum + row.capacity, 0);
  const labels = useful.map((row) => row.business.shortName);
  const names = labels.length === 1 ? labels[0] : `${labels.slice(0, -1).join(", ")} and ${labels[labels.length - 1]}`;
  const demand = `${num(brief.minMonthly)} ${brief.unit}`;
  const supply = `${num(total)} ${brief.unit}`;
  if (total >= brief.minMonthly) {
    return `${names} can together offer about ${supply} a month against ${demand} in this brief.`;
  }
  return `${names} together reach about ${supply} a month. The brief asks for ${demand}.`;
}
