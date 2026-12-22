import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { groupLabel, lastMilestone, milestoneSinceLastVisit, nextMilestone, parseSeen, shareCard, shortageHint, shortages } from "./band-insights";

const rows = (o: Record<string, number>) => Object.entries(o).map(([bloodGroup, count]) => ({ bloodGroup, count }));
const DONORS = { one: "donor", many: "donors" };

describe("shortages", () => {
  it("marks a group short when it has more open requests than ready donors", () => {
    // the demo seed: B- 0 ready / 3 open, O- 2 / 4, B+ 12 / 8, A- 2 / 1
    const s = shortages(rows({ "B-": 0, "O-": 2, "B+": 12, "A-": 2 }), rows({ "B-": 3, "O-": 4, "B+": 8, "A-": 1 }));
    assert.equal(s.length, 8);
    assert.deepEqual(s.filter((r) => r.short).map((r) => r.bloodGroup), ["B-", "O-"]);
    assert.equal(s.find((r) => r.bloodGroup === "O-")?.badge, "Short");
    assert.equal(s.find((r) => r.bloodGroup === "O-")?.label, "O−");
    assert.equal(s.find((r) => r.bloodGroup === "O-")?.text, "4 open · 2 donors ready");
  });
  it("counts a group with as many donors as requests as covered", () => {
    assert.equal(shortages(rows({ "A+": 3 }), rows({ "A+": 3 })).find((r) => r.bloodGroup === "A+")?.short, false);
  });
  it("never calls a group short without open requests", () => {
    assert.ok(shortages(rows({}), rows({})).every((r) => !r.short));
    assert.equal(shortages(rows({ "AB-": 1 }), rows({})).find((r) => r.bloodGroup === "AB-")?.text, "0 open · 1 donor ready");
  });
  it("handles a missing answer", () => {
    assert.equal(shortages(undefined, undefined).length, 8);
  });
});

describe("shortageHint", () => {
  const hint = (a: Record<string, number>, o: Record<string, number>) => shortageHint(shortages(rows(a), rows(o))).text;
  it("names one short group", () => assert.equal(hint({ "O-": 1 }, { "O-": 2 }), "O− is short right now"));
  it("names two, the shortest first", () => assert.equal(hint({ "O-": 2, "B-": 0 }, { "O-": 4, "B-": 3 }), "B− and O− are short right now"));
  it("counts three or more", () => assert.equal(hint({}, { "O-": 1, "AB-": 1, "B-": 1 }), "3 groups are short right now"));
  it("is calm when nothing is short", () => {
    assert.deepEqual(shortageHint(shortages(rows({ "A+": 5 }), rows({ "A+": 1 }))), { short: false, text: "All groups covered" });
  });
});

describe("nextMilestone", () => {
  it("counts to the next step", () => {
    const m = nextMilestone(81, DONORS);
    assert.deepEqual([m.target, m.from, m.toGo], [100, 50, 19]);
    assert.equal(m.label, "Next: 100 donors · 19 to go");
    assert.equal(Math.round(m.pct * 100), 62);
  });
  it("starts from zero and moves past a reached step", () => {
    assert.equal(nextMilestone(0, DONORS).target, 50);
    assert.equal(nextMilestone(50, DONORS).target, 100);
    assert.equal(nextMilestone(50, DONORS).pct, 0);
  });
  it("goes on in thousands after 1000", () => {
    assert.equal(nextMilestone(1000, DONORS).target, 2000);
    assert.equal(nextMilestone(2450, DONORS).label, "Next: 3,000 donors · 550 to go");
    assert.equal(lastMilestone(2450), 2000);
  });
});

describe("milestoneSinceLastVisit", () => {
  it("only remembers on the first visit", () => {
    const r = milestoneSinceLastVisit("donors", 81, null, DONORS);
    assert.equal(r.reached, null);
    assert.deepEqual(r.seen, { donors: 50 });
  });
  it("celebrates once when a step was passed since the last visit", () => {
    const r = milestoneSinceLastVisit("donors", 101, { donors: 50 }, DONORS);
    assert.equal(r.reached, 100);
    assert.equal(r.text, "Milestone reached: 100 donors");
    assert.equal(milestoneSinceLastVisit("donors", 102, r.seen, DONORS).reached, null);
  });
  it("names the highest step when several were passed", () => {
    assert.equal(milestoneSinceLastVisit("donations", 260, { donations: 50 }, { one: "donation", many: "donations" }).reached, 250);
  });
  it("keeps each number apart and never goes backwards", () => {
    const r = milestoneSinceLastVisit("donors", 90, { donors: 100, donations: 50 }, DONORS);
    assert.equal(r.reached, null);
    assert.deepEqual(r.seen, { donors: 100, donations: 50 });
  });
  it("reads stored data safely", () => {
    assert.deepEqual(parseSeen('{"donors":100,"x":"bad"}'), { donors: 100 });
    assert.equal(parseSeen("not json"), null);
    assert.equal(parseSeen("[1]"), null);
    assert.equal(parseSeen(null), null);
  });
});

describe("shareCard", () => {
  const card = shareCard({
    siteName: "BloodBridge",
    siteUrl: "https://joinbloodbridge.vercel.app/",
    donors: 1081,
    requests: 71,
    donations: 24,
    covered: 61,
    regionSize: 64,
    line: [{ label: "July", value: 1 }, { label: "December", value: 11 }],
    lineLabel: "Donations, last 6 months",
    now: Date.parse("2026-12-23T06:00:00Z"),
  });
  it("holds the four numbers in band order", () => {
    assert.deepEqual(card.numbers.map((x) => x.text), ["1,081", "71", "24", "61/64"]);
  });
  it("names the file and the date in Dhaka time", () => {
    assert.equal(card.fileName, "bloodbridge-impact-2026-12-23.png");
    assert.equal(card.asOf, "As of 23 Dec 2026");
    assert.equal(card.host, "joinbloodbridge.vercel.app");
    assert.deepEqual([card.width, card.height], [1200, 630]);
  });
  it("writes the share text", () => {
    assert.equal(card.shareText, "BloodBridge so far: 1,081 donors, 71 requests, 24 donations, 61 of 64 districts reached.");
  });
  it("drops an empty line", () => {
    assert.deepEqual(shareCard({ ...card, siteName: "X", siteUrl: "x", donors: 0, requests: 0, donations: 0, covered: 0, regionSize: 64, line: [{ label: "July", value: 0 }], lineLabel: "", now: 0 }).line, []);
  });
  it("prints groups with a real minus sign", () => assert.equal(groupLabel("AB-"), "AB−"));
});
