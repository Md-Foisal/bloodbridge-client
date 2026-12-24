import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { bagsLabel, bagsLeft, forMeNote } from "./for-me";

describe("requests you can help", () => {
  it("counts the bags still needed", () => {
    assert.equal(bagsLeft({ status: "pending" }), 1);
    assert.equal(bagsLeft({ status: "pending", unitsNeeded: 3 }), 3);
    assert.equal(bagsLeft({ status: "inprogress", unitsNeeded: 3, confirmedCount: 1 }), 2);
    assert.equal(bagsLeft({ status: "inprogress", bagsStillNeeded: 2 }), 2);
    assert.equal(bagsLabel(1), "1 bag needed");
    assert.equal(bagsLabel(2), "2 bags needed");
  });
  it("says why nothing is shown", () => {
    assert.equal(forMeNote(), null);
    assert.equal(forMeNote({ reason: "not_eligible", nextEligibleDate: "2027-01-12T00:00:00.000Z" }), "You can give again from 12 Jan 2027. Requests will show here then.");
    assert.match(forMeNote({ reason: "unavailable" }) ?? "", /not available/);
    assert.match(forMeNote({ reason: "no_blood_group" }) ?? "", /blood group/);
  });
});
