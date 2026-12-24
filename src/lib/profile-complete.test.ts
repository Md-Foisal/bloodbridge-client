import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { isProfileComplete } from "./profile-complete";

describe("isProfileComplete", () => {
  it("needs a real group, a district and an upazila", () => {
    assert.equal(isProfileComplete({ bloodGroup: "B-", districtId: "47", upazilaId: "367" }), true);
    assert.equal(isProfileComplete({ bloodGroup: "B-", districtId: "47" }), false);
    assert.equal(isProfileComplete({ bloodGroup: "X", districtId: "47", upazilaId: "367" }), false);
    assert.equal(isProfileComplete({ districtId: "47", upazilaId: "367" }), false);
    assert.equal(isProfileComplete(null), false);
  });
});
