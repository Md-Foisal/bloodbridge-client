import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { postAgainHref, postAgainPrefill } from "./post-again";
import type { DonationRequest } from "./types";

describe("post again", () => {
  it("copies the request but leaves the date and time empty", () => {
    const old = {
      _id: "a1", recipientName: "Rahima", hospitalName: "City Hospital", fullAddress: "Ward 4, Road 2", bloodGroup: "B+",
      recipientDistrictId: "1", recipientUpazilaId: "2", donationDate: "2026-12-01", donationTime: "10:30",
      requestMessage: "Surgery tomorrow morning", status: "done", unitsNeeded: 2, confirmedCount: 2,
    } as unknown as DonationRequest;
    const p = postAgainPrefill(old);
    assert.equal(p.recipientName, "Rahima");
    assert.equal(p.unitsNeeded, 2);
    assert.equal(p.donationDate, "");
    assert.equal(p.donationTime, "");
    assert.equal(p.confirmedCount, 0);
    assert.equal(postAgainHref("a1"), "/dashboard/create-donation-request?from=a1");
  });
});
