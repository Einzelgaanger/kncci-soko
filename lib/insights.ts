import { num } from "./format";
import type { Actor, Business, Distance } from "./types";
import { capacityOf, readiness } from "./match";

export interface Reading {
  sentiment: "positive" | "mixed" | "concern";
  themes: string[];
}

const THEMES: { label: string; pattern: RegExp }[] = [
  { label: "Stand placement", pattern: /\b(entrance|far|back of|walk|tired|placement|located|reach the stand)\b/i },
  { label: "Sector clustering", pattern: /\b(cluster|sector|scattered|together|side by side|compare|honey stands|same hall)\b/i },
  { label: "Buyer and investor access", pattern: /\b(investor|buyer|buyers|meeting|introduction|access)\b/i },
  { label: "Follow-up", pattern: /\b(follow|afterwards|after the event|email|lost touch|digital)\b/i },
  { label: "Signage", pattern: /\b(sign|signage|map|wayfinding|could not find|couldn't find)\b/i },
  { label: "Export information", pattern: /\b(certificate|certification|document|volume|standard|specification|spec)\b/i },
  { label: "Mentorship", pattern: /\b(mentor|guidance|advice|learn from|experienced)\b/i },
  { label: "Product quality", pattern: /\b(quality|excellent|impressed|taste|well organised|well organized|grateful)\b/i },
];

export function analyzeText(text: string): Reading {
  const themes = THEMES.filter((theme) => theme.pattern.test(text)).map((theme) => theme.label);
  const positive = (text.match(/\b(good|excellent|impressed|grateful|useful|happy|strong|quality|clear)\b/gi) ?? []).length;
  const concern = (text.match(/\b(difficult|far|only one|did not|didn't|hard|poor|missed|scattered|tired|concern|problem|unable|confusing)\b/gi) ?? []).length;
  const sentiment = concern > positive ? "concern" : positive > concern ? "positive" : "mixed";
  return { sentiment, themes: themes.length ? themes : ["General reflection"] };
}

export function placementInsight(list: Business[]): { distance: Distance; stands: number; average: number }[] {
  const distances: Distance[] = ["entrance", "middle", "far"];
  return distances.map((distance) => {
    const rows = list.filter((business) => business.uhuru.distance === distance);
    const average = rows.reduce((sum, business) => sum + business.uhuru.contacts, 0) / Math.max(1, rows.length);
    return { distance, stands: rows.length, average: Math.round(average * 10) / 10 };
  });
}

export function actorFit(business: Business, actors: Actor[]): { actor: Actor; score: number; reasons: string[] }[] {
  return actors
    .map((actor) => {
      const reasons: string[] = [];
      let score = 0;
      if (actor.sectors.includes(business.sector)) {
        score += 34;
        reasons.push(`Looking at ${business.sector}.`);
      }
      const markets = actor.markets.filter((market) => business.targetMarkets.includes(market));
      if (markets.length) {
        score += 18;
        reasons.push(`Buys or invests toward ${markets.join(" and ")}.`);
      }
      const certs = actor.certifications.filter((name) =>
        business.certifications.some((item) => item.name === name && item.status === "active"),
      );
      const pending = actor.certifications.filter((name) =>
        business.certifications.some((item) => item.name === name && item.status === "in-progress"),
      );
      if (certs.length) {
        score += 16;
        reasons.push(`You already hold ${certs.join(", ")}.`);
      }
      if (pending.length) reasons.push(`${pending.join(", ")} would strengthen this match.`);
      if (actor.unit && actor.minMonthly) {
        const capacity = capacityOf(business, actor.unit);
        if (capacity > 0) {
          score += capacity >= actor.minMonthly ? 16 : 8;
          reasons.push(
            capacity >= actor.minMonthly
              ? "Your monthly volume covers their requirement."
              : `They need ${num(actor.minMonthly)} ${actor.unit}. You can offer ${num(capacity)}.`,
          );
        }
      }
      if (actor.kind === "investor" && business.investment.seeking) {
        score += 20;
        reasons.push("You are raising, and this is an investment desk.");
      }
      if (actor.kind === "partner" && business.seekingMentor) {
        score += 20;
        reasons.push("You asked for mentorship.");
      }
      if (actor.kind === "buyer") score += Math.round(readiness(business).score / 20);
      return { actor, score: Math.min(100, score), reasons: reasons.slice(0, 3) };
    })
    .filter((row) => row.score > 0)
    .sort((a, b) => b.score - a.score);
}

export function mentorFit(business: Business, mentors: { id: string; name: string; org: string; sectors: Business["sector"][]; years: number; offers: string }[]) {
  return [...mentors].sort((a, b) => {
    const aHit = a.sectors.length === 0 || a.sectors.includes(business.sector) ? 1 : 0;
    const bHit = b.sectors.length === 0 || b.sectors.includes(business.sector) ? 1 : 0;
    return bHit - aHit || b.years - a.years;
  });
}
