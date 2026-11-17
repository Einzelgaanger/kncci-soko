import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { countyRows, issueIndex } from "../atlas";
import { countyOf, hearingReport, honeySpeakers, placeTest } from "../hearing";
import { coverage, rankFor, readinessStage } from "../match";
import { placementMeans } from "../placement";
import type { Seed } from "../types";

const seed = JSON.parse(readFileSync(new URL("../../docs/soko-seed.json", import.meta.url), "utf8")) as Seed;

test("hearing check totals", () => {
  const report = hearingReport(seed.sections, seed.gazetteer);
  assert.deepEqual([...report.honey].sort(), ["isiolo-drylands", "kitui-blossom", "mwala-hives", "savanna-gold", "tugen-gold"].sort());
  assert.equal(report.machakosRoads.label, "2 of 2");
  assert.deepEqual(report.honeyRoads.numerIds, ["mwala-hives", "savanna-gold", "tugen-gold"]);
  assert.equal(report.honeyRoads.label, "3 of 5");
  assert.deepEqual(report.certHoney.numerIds, ["isiolo-drylands", "savanna-gold"]);
  assert.deepEqual([...report.europeHoney].sort(), ["kitui-blossom", "savanna-gold"]);
  assert.deepEqual(report.europeBlocked.numerIds, ["savanna-gold"]);
  assert.equal(report.baringoRoads.label, "4 of 5");
  assert.equal(report.baringoIndustries.size, 4);
  assert.equal(report.kabarnetRoads.label, "3 of 4");
  assert.equal(report.kisumuCold.label, "4 of 5");
  assert.equal(report.gulfCold.length, 2);
  assert.equal(report.nationalRoads.label, "6 of 14");
  assert.equal(report.domestic.size, 10);
  assert.equal(report.domesticRoads.size, 6);
  assert.equal(report.sections, 35);
  assert.equal(report.complaints, 17);
  assert.equal(report.asks, 2);
  assert.equal(placeTest(seed.sections, seed.gazetteer, "baringo", "roads"), true);
  assert.equal(placeTest(seed.sections, seed.gazetteer, "kisumu", "refrigeration"), true);
  assert.equal(placeTest(seed.sections, seed.gazetteer, "machakos", "roads"), false);
  assert.equal(countyOf("machakos.mwala.wamunyu", seed.gazetteer), "machakos");
});

test("sector disagreement", () => {
  const mismatches = seed.members.filter((member) => {
    const identity = seed.sections.find((section) => section.speakerId === member.id && section.type === "identity" && section.confidence >= 0.8);
    return identity && identity.industry !== member.sector;
  });
  assert.deepEqual(mismatches.map((member) => member.id), ["mwala-hives"]);
});

test("match and placement", () => {
  const requirement = seed.requirements.find((item) => item.id === "R-ELENA");
  assert.ok(requirement);
  const ranked = rankFor(seed.members, requirement);
  const byId = Object.fromEntries(ranked.map((row) => [row.member.id, row]));
  assert.equal(byId["kitui-blossom"].score, 96);
  assert.equal(byId["savanna-gold"].score, 55);
  assert.equal(byId["isiolo-drylands"].score, 38);
  assert.equal(byId["isiolo-drylands"].gated, true);
  assert.equal(readinessStage(byId["kitui-blossom"].member), 2);
  assert.equal(readinessStage(byId["savanna-gold"].member), 2);
  assert.equal(readinessStage(byId["isiolo-drylands"].member), 0);
  const cover = coverage(seed.members, requirement);
  assert.equal(cover.strict.total, 1580);
  assert.equal(cover.strict.pct, 79);
  assert.equal(cover.relaxed.total, 2600);
  assert.equal(cover.relaxed.pct, 130);
  const means = placementMeans(seed.stands, "uhuru-2026");
  assert.deepEqual(
    means.map((row) => row.mean),
    [23, 9, 3],
  );
  assert.equal(honeySpeakers(seed.sections).size, 5);
  const issues = issueIndex(seed.sections);
  const roads = issues.find((row) => row.issue === "roads");
  assert.equal(roads?.label, "6 of 14");
  const baringo = countyRows(seed.sections, seed.gazetteer, ["roads"]).find((row) => row.id === "baringo");
  assert.equal(baringo?.cells[0].label, "4 of 5");
});
