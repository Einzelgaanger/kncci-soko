import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { placeTest } from "../hearing";
import {
  bandFor,
  countyRisk,
  formatShare,
  logisticsFlags,
  RISK_ORDER,
  type Reading,
} from "../risk";
import type { Seed } from "../types";

const seed = JSON.parse(readFileSync(new URL("../../docs/soko-seed.json", import.meta.url), "utf8")) as Seed;

test("bandFor place parity with placeTest on seed counties", () => {
  const { cells } = countyRisk(seed.sections, seed.gazetteer, seed.members);
  for (const cell of cells) {
    const holds = placeTest(seed.sections, seed.gazetteer, cell.countyId, cell.issue);
    assert.equal(cell.band === "place", holds, `${cell.countyId} · ${cell.issue}`);
  }
});

test("seed band table", () => {
  const { cells, counties } = countyRisk(seed.sections, seed.gazetteer, seed.members);
  const find = (county: string, issue: string) => cells.find((c) => c.countyId === county && c.issue === issue);
  assert.equal(find("baringo", "roads")?.band, "place");
  assert.equal(find("kisumu", "refrigeration")?.band, "place");
  assert.equal(find("machakos", "roads")?.band, "mild");
  assert.equal(find("machakos", "certification")?.band, "watch");
  assert.equal(find("kitui", "visibility")?.band, "watch");
  assert.equal(find("isiolo", "export_documents")?.band, "watch");
  assert.equal(counties.find((c) => c.countyId === "baringo")?.band, "place");
  assert.equal(counties.find((c) => c.countyId === "kisumu")?.band, "place");
  assert.equal(counties.find((c) => c.countyId === "machakos")?.band, "mild");
});

test("monotone in n", () => {
  const base: Reading = { n: 1, N: 10, spread: 2 };
  let last = RISK_ORDER.indexOf(bandFor(base).band);
  for (let n = 2; n <= 10; n++) {
    const next = RISK_ORDER.indexOf(bandFor({ ...base, n }).band);
    assert.ok(next >= last, `n=${n}`);
    last = next;
  }
});

test("single voice never rises above watch", () => {
  assert.equal(bandFor({ n: 1, N: 1, spread: 1 }).band, "watch");
  assert.equal(bandFor({ n: 1, N: 10, spread: 3 }).band, "watch");
});

test("formatShare hides percent on small base", () => {
  assert.equal(formatShare(2, 2).pct, null);
  assert.equal(formatShare(2, 2).text, "2 of 2");
  assert.equal(formatShare(4, 5).pct, 80);
});

test("county officer masking for N < 3", () => {
  const { counties } = countyRisk(seed.sections, seed.gazetteer, seed.members, {
    viewerCounty: "machakos",
    minCell: 3,
  });
  const kitui = counties.find((c) => c.countyId === "kitui");
  assert.ok(kitui);
  if ((kitui?.speakersHeard ?? 0) > 0 && (kitui?.speakersHeard ?? 0) < 3) {
    assert.equal(kitui?.masked, true);
  }
});

test("logistics flags only place problems on logistics issues", () => {
  const { cells, counties } = countyRisk(seed.sections, seed.gazetteer, seed.members);
  const flags = logisticsFlags(counties, cells, true);
  assert.ok(flags.some((f) => f.county === "kisumu" && f.issues.includes("refrigeration")));
  assert.ok(flags.some((f) => f.county === "baringo" && f.issues.includes("roads")));
  assert.deepEqual(logisticsFlags(counties, cells, false), []);
});
