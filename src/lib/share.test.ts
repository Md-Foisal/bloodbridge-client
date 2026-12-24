import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { cardOpen, cardState, shareText, shareUrl } from "./share";

describe("share", () => {
  it("builds the public link and the text without names", () => {
    assert.equal(shareUrl("https://x.org/", "abc"), "https://x.org/r/abc");
    assert.equal(shareText({ bloodGroup: "B-", hospitalName: "City Hospital", recipientDistrict: "Dhaka", donationDate: "2026-12-26" }), "B− blood needed at City Hospital, Dhaka on 26 Dec 2026. Can you help?");
  });
  it("says where the request stands", () => {
    assert.equal(cardState({ status: "pending" }), "Still looking for a donor.");
    assert.equal(cardState({ status: "pending", datePassed: true }), "The date has passed.");
    assert.equal(cardState({ status: "done" }), "A donor gave blood. Thank you.");
    assert.equal(cardState({ status: "inprogress" }), "A donor is on the way.");
    assert.equal(cardState({ status: "inprogress", unitsNeeded: 2, confirmedCount: 1 }), "1 of 2 donors confirmed. One more donor is needed.");
  });
  it("says how many donors are still needed", () => {
    assert.equal(cardState({ status: "inprogress", unitsNeeded: 4, confirmedCount: 2 }), "2 of 4 donors confirmed. 2 more donors are needed.");
  });
  it("stays open while bags are left", () => {
    assert.equal(cardOpen({ status: "pending" }), true);
    assert.equal(cardOpen({ status: "pending", datePassed: true }), false);
    assert.equal(cardOpen({ status: "inprogress", unitsNeeded: 3, confirmedCount: 2 }), true);
    assert.equal(cardOpen({ status: "inprogress", unitsNeeded: 2, confirmedCount: 2 }), false);
    assert.equal(cardOpen({ status: "inprogress" }), false);
  });
});
