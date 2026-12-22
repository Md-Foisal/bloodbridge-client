import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { canGiveTo, canReceiveFrom } from "./compatibility";
import { BLOOD_GROUPS } from "./constants";
import { bloodNeed, helpHref, needLevel, needTrend } from "./need";
import { shortageHint, shortages } from "./band-insights";

// the demo seed today: ready / open
const SEED = { "A+": [17, 8], "A-": [2, 1], "B+": [12, 8], "B-": [0, 3], "AB+": [4, 0], "AB-": [1, 0], "O+": [15, 6], "O-": [2, 4] } as const;
const rows = Object.entries(SEED).map(([bloodGroup, [ready, open]]) => ({ bloodGroup, ready, open }));

describe("red cell compatibility", () => {
  it("matches the standard table", () => {
    assert.deepEqual(canReceiveFrom("O-"), ["O-"]);
    assert.deepEqual(canReceiveFrom("B-"), ["B-", "O-"]);
    assert.deepEqual(canReceiveFrom("A+"), ["A+", "A-", "O+", "O-"]);
    assert.deepEqual(canReceiveFrom("AB+"), [...BLOOD_GROUPS]);
    assert.deepEqual(canGiveTo("O-"), [...BLOOD_GROUPS]);
    assert.deepEqual(canGiveTo("AB+"), ["AB+"]);
  });
  it("gives and receives the same way round", () => {
    for (const d of BLOOD_GROUPS) for (const p of BLOOD_GROUPS) assert.equal(canGiveTo(d).includes(p), canReceiveFrom(p).includes(d), `${d} -> ${p}`);
  });
  it("lets Rh negative patients take only negative blood", () => {
    for (const p of BLOOD_GROUPS.filter((g) => g.endsWith("-"))) assert.ok(canReceiveFrom(p).every((g) => g.endsWith("-")), p);
  });
});

describe("need level", () => {
  it("is short, tight or covered", () => {
    assert.equal(needLevel(4, 2), "short");
    assert.equal(needLevel(8, 12), "tight");
    assert.equal(needLevel(8, 17), "covered");
    assert.equal(needLevel(3, 3), "tight");
    assert.equal(needLevel(0, 0), "covered");
  });
  it("reads the seed the way the spec does", () => {
    const { cards, summary } = bloodNeed(rows, false);
    const level = (g: string) => cards.find((c) => c.bloodGroup === g)?.level;
    assert.deepEqual([level("B-"), level("O-"), level("A+"), level("B+"), level("AB+")], ["short", "short", "covered", "tight", "covered"]);
    assert.equal(summary.text, "B− and O− are short right now");
  });
  it("never disagrees with the stats band", () => {
    const band = shortages(rows.map((r) => ({ bloodGroup: r.bloodGroup, count: r.ready })), rows.map((r) => ({ bloodGroup: r.bloodGroup, count: r.open })));
    const need = bloodNeed(rows, false);
    for (const g of BLOOD_GROUPS) assert.equal(band.find((b) => b.bloodGroup === g)?.short, need.cards.find((c) => c.bloodGroup === g)?.level === "short", g);
    assert.equal(shortageHint(band).text, need.summary.text);
  });
  it("lets urgency break a tie only", () => {
    const tie = [
      { bloodGroup: "A-", open: 2, ready: 1, critical: 0 },
      { bloodGroup: "B-", open: 2, ready: 1, critical: 2 },
    ];
    assert.equal(bloodNeed(tie, false).summary.text, "B− and A− are short right now");
  });
});

describe("need card", () => {
  const card = (g: string, loggedIn = false) => bloodNeed(rows, loggedIn).cards.find((c) => c.bloodGroup === g)!;
  it("writes the counts", () => {
    assert.equal(card("A+").text, "8 open · 17 ready");
    assert.equal(card("AB+").text, "No open requests · 4 ready");
  });
  it("says who can give, with the ready donors across those groups", () => {
    assert.equal(card("B-").receiveText, "B− patients can receive from B−, O− · 2 ready");
    assert.equal(card("O-").givesText, "O− can give to everyone");
    assert.equal(card("A+").givesText, null);
  });
  it("sends helpers to requests or to register with the group filled in", () => {
    assert.deepEqual(card("B-").action, { kind: "help", label: "I'm B−, I can help", href: "/register?bloodGroup=B-" });
    assert.equal(card("B-", true).action.href, "/donation-requests?bloodGroup=B-");
    assert.equal(card("A+").action.kind, "see");
    assert.equal(helpHref("AB+", true), "/donation-requests?bloodGroup=AB%2B");
  });
  it("shows a trend against yesterday, red only when a short group grows", () => {
    assert.deepEqual(needTrend(4, 2, "short"), { direction: "up", text: "+2 since yesterday", alert: true });
    assert.deepEqual(needTrend(4, 2, "tight"), { direction: "up", text: "+2 since yesterday", alert: false });
    assert.equal(needTrend(1, 3, "short")?.text, "−2 since yesterday");
    assert.equal(needTrend(2, 2, "short")?.direction, "flat");
    assert.equal(needTrend(2, undefined, "short"), null);
  });
});
