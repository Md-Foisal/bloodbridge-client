import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { cardState, shareText, shareUrl } from "./share";

describe("share", () => {
  it("builds the public link and the text without names", () => {
    assert.equal(shareUrl("https://x.org/", "abc"), "https://x.org/r/abc");
    assert.equal(shareText({ bloodGroup: "B-", hospitalName: "City Hospital", recipientDistrict: "Dhaka", donationDate: "2026-12-26" }), "B− blood needed at City Hospital, Dhaka on 26 Dec 2026. Can you help?");
  });
  it("says where the request stands", () => {
    assert.equal(cardState({ status: "pending" }), "Still looking for a donor.");
    assert.equal(cardState({ status: "pending", datePassed: true }), "The date has passed.");
    assert.equal(cardState({ status: "done" }), "A donor gave blood. Thank you.");
  });
});
