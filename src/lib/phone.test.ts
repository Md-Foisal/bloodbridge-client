import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { cleanPhone, phoneError } from "./phone";

describe("phone", () => {
  it("accepts real numbers and nothing", () => {
    for (const v of ["", "+880 1712 345678", "01712-345678", "+44 20 7946 0958"]) assert.equal(phoneError(v), null, v);
  });
  it("refuses short or odd ones", () => {
    for (const v of ["+880 17 12", "12345", "+880 1712 abc678", "++8801712345678"]) assert.ok(phoneError(v), v);
  });
  it("tidies spaces", () => assert.equal(cleanPhone("  +880   1712 345678 "), "+880 1712 345678"));
});
