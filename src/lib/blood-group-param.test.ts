import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { bloodGroupParam } from "./blood-group-param";
import { BLOOD_GROUPS } from "./constants";

describe("bloodGroup link param", () => {
  it("accepts all 8 groups as sent (URL-decoded)", () => {
    for (const g of BLOOD_GROUPS) assert.equal(bloodGroupParam(g), g);
    assert.equal(bloodGroupParam(decodeURIComponent("AB%2B")), "AB+");
  });
  it("reads an unencoded + that arrived as a space", () => {
    assert.equal(bloodGroupParam("A "), "A+");
    assert.equal(bloodGroupParam("AB "), "AB+");
  });
  it("ignores anything else", () => {
    for (const bad of [undefined, "", "a-", "C+", "O", "A+ ", "B−", "<script>", "A-,B-"]) assert.equal(bloodGroupParam(bad), "", String(bad));
    assert.equal(bloodGroupParam(["A-", "B-"]), "");
  });
});
