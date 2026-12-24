import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { certificateData } from "./certificate";

describe("certificateData", () => {
  it("formats what the certificate shows", () => {
    const c = certificateData(
      { requestId: "6b2c1b00bbcc7637db290e9c", bloodGroup: "B-", hospitalName: "City Hospital", recipientUpazila: "Dohar", recipientDistrict: "Dhaka", donationDate: "2026-12-26", confirmedByRequester: true },
      " Tahsin Rahman ",
      "https://x.org/",
    );
    assert.equal(c.name, "Tahsin Rahman");
    assert.equal(c.group, "B−");
    assert.equal(c.place, "Dohar, Dhaka");
    assert.equal(c.date, "26 Dec 2026");
    assert.equal(c.number, "BB-20261226-290E9C");
    assert.equal(c.host, "x.org");
    assert.equal(c.fileName, "bloodbridge-certificate-2026-12-26.png");
    assert.equal(c.confirmed, true);
  });
});
