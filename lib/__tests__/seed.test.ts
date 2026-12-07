import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import type { Seed } from "../types";

const seed = JSON.parse(readFileSync(new URL("../../docs/soko-seed.json", import.meta.url), "utf8")) as Seed;
const places = new Set(seed.gazetteer.map((place) => place.id));
const members = new Set(seed.members.map((member) => member.id));
const recordings = new Set(seed.recordings.map((recording) => recording.id));
const sections = new Set(seed.sections.map((section) => section.id));

test("every place, speaker, recording and link in the seed resolves", () => {
  for (const member of seed.members) assert.ok(places.has(member.placeId), member.placeId);
  for (const section of seed.sections) {
    assert.ok(places.has(section.placeId), section.placeId);
    if (section.otherPlaceId) assert.ok(places.has(section.otherPlaceId), section.otherPlaceId);
    if (section.linkedSectionId) assert.ok(sections.has(section.linkedSectionId), section.linkedSectionId);
    assert.ok(members.has(section.speakerId), section.speakerId);
    assert.ok(recordings.has(section.recordingId), section.recordingId);
  }
  for (const user of seed.users) {
    if (user.memberId) assert.ok(members.has(user.memberId), user.memberId);
    if (user.county) assert.ok(places.has(user.county), user.county);
  }
  const uhuru = seed.stands.filter((stand) => stand.eventId === "uhuru-2026");
  assert.equal(uhuru.length, 9);
});
