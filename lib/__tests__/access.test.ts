import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { advanceGate, contactOpen, partyLabel, projectState } from "../access";
import { withHeardSections } from "../checks";
import { countyOf } from "../hearing";
import { monthlyVolume } from "../match";
import type { IntroRequest, Member, Seed } from "../types";

const seed = JSON.parse(readFileSync(new URL("../../docs/soko-seed.json", import.meta.url), "utf8")) as Seed;

test("party labels stay honest", () => {
  const elena = seed.counterparties.find((item) => item.id === "elena")!;
  const yusuf = seed.counterparties.find((item) => item.id === "yusuf")!;
  const wanjiku = seed.counterparties.find((item) => item.id === "wanjiku")!;
  assert.equal(partyLabel(elena, "honey"), "Northern Europe food importer");
  assert.equal(partyLabel(yusuf, "fisheries"), "Gulf food importer");
  assert.equal(partyLabel(wanjiku), "East Africa fund");
});

test("a mentor request is not gated and a buy request to Isiolo is", () => {
  const isiolo = seed.members.find((item) => item.id === "isiolo-drylands")!;
  assert.deepEqual(advanceGate({ purpose: "mentor" }, "awaiting_member", [isiolo]), { ok: true });
  const buy = advanceGate({ purpose: "buy" }, "awaiting_member", [isiolo]);
  assert.equal(buy.ok, false);
  if (!buy.ok) assert.equal(buy.reason, "mentoring_route");
});

test("a stage 0 file without the mentoring flag names the document gap", () => {
  const bare = { ...seed.members[0], kncciFlag: undefined, documents: [{ type: "KEBS", status: "not_started", expiry: null }] } as Member;
  const gate = advanceGate({ purpose: "buy" }, "awaiting_member", [bare]);
  assert.equal(gate.ok, false);
  if (!gate.ok) assert.equal(gate.reason, "no_verified_document");
});

test("contact opens only after introduction and acceptance, and not after a decline", () => {
  const intro = {
    id: "INT-1",
    counterpartyId: "elena",
    memberIds: ["savanna-gold"],
    purpose: "buy",
    message: "",
    status: "closed",
    history: [{ status: "closed", at: "", by: "u-amina" }],
    kncciNotes: [],
    memberAccepted: { "savanna-gold": true },
  } as IntroRequest;
  assert.equal(contactOpen(intro, "savanna-gold"), false);
  intro.history.push({ status: "introduced", at: "", by: "u-kncci" });
  assert.equal(contactOpen(intro, "savanna-gold"), true);
  intro.memberDeclined = { "savanna-gold": { reason: "timing", at: "" } };
  assert.equal(contactOpen(intro, "savanna-gold"), false);
});

test("monthly volume sums every product in the family", () => {
  const kitui = seed.members.find((item) => item.id === "kitui-blossom")!;
  const doubled = {
    ...kitui,
    products: [kitui.products[0], { ...kitui.products[0], id: "extra", monthlyVolume: 100 }],
  };
  assert.equal(monthlyVolume(kitui), kitui.products[0].monthlyVolume);
  assert.equal(monthlyVolume(doubled), (kitui.products[0].monthlyVolume ?? 0) + 100);
});

test("the public projection keeps the offer and drops the private file", () => {
  const view = projectState(seed, { kind: "public" });
  assert.ok(view.members.length > 0);
  assert.ok(view.members.every((member) => member.contact === "" && member.seekingInvestment === null));
  assert.equal(view.sections.length, 0);
  assert.equal(view.requirements.length, 0);
  assert.equal(view.introRequests.length, 0);
  assert.ok(view.stands.filter((stand) => stand.eventId === "uhuru-2026").every((stand) => stand.hall === ""));
});

test("a county officer cannot read another county's notes or contact", () => {
  const view = projectState(seed, { kind: "county", userId: "u-machakos", county: "machakos" });
  assert.ok(view.sections.every((section) => countyOf(section.placeId, seed.gazetteer) === "machakos"));
  const kitui = view.members.find((member) => member.id === "kitui-blossom");
  assert.equal(kitui?.contact, "");
  const local = view.members.find((member) => countyOf(member.placeId, seed.gazetteer) === "machakos" && member.contact);
  assert.ok(local);
});

test("consent filter leaves the seed hearing intact", () => {
  assert.equal(withHeardSections(seed).length, seed.sections.length);
});
