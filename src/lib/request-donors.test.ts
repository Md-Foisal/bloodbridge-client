import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { donorList, hasRoom, isDonorOf, mapsUrl, statusHeading, unitsLine, withdrawLabel } from "./request-donors";

const d1 = { id: "a", name: "Rafi Ahmed", email: "r@x.org", at: "2026-12-20" };

describe("request donors", () => {
  it("falls back to the single donor", () => {
    assert.deepEqual(donorList({ donor: { id: "a", name: "R", email: "r@x" } }), [{ id: "a", name: "R", email: "r@x", at: "" }]);
    assert.deepEqual(donorList({ donors: [d1], donor: null }), [d1]);
    assert.deepEqual(donorList({}), []);
    assert.equal(isDonorOf({ donors: [d1] }, "a"), true);
    assert.equal(isDonorOf({ donors: [d1] }, "b"), false);
  });
  it("knows when there is room for another donor", () => {
    assert.equal(hasRoom({ status: "pending" }), true);
    assert.equal(hasRoom({ status: "pending", datePassed: true }), false);
    assert.equal(hasRoom({ status: "inprogress", unitsNeeded: 2, confirmedCount: 1 }), true);
    assert.equal(hasRoom({ status: "inprogress", unitsNeeded: 2, confirmedCount: 2 }), false);
    assert.equal(hasRoom({ status: "inprogress", donor: { id: "a", name: "R", email: "e" } }), false);
    assert.equal(hasRoom({ status: "done", unitsNeeded: 3, confirmedCount: 1 }), false);
  });
  it("writes the units line only for several bags", () => {
    assert.equal(unitsLine({}), null);
    assert.equal(unitsLine({ unitsNeeded: 1, confirmedCount: 1 }), null);
    assert.equal(unitsLine({ unitsNeeded: 3, confirmedCount: 2 }), "2 of 3 donors confirmed");
    assert.equal(unitsLine({ unitsNeeded: 2 }), "0 of 2 donors confirmed");
  });
  it("titles the panel by status", () => {
    assert.equal(statusHeading({ status: "done" }), "This request was completed");
    assert.equal(statusHeading({ status: "canceled" }), "This request was canceled");
    assert.equal(statusHeading({ status: "inprogress", confirmedCount: 1 }), "A donor is on the way");
    assert.equal(statusHeading({ status: "inprogress", confirmedCount: 2 }), "Donors are on the way");
  });
  it("links the hospital on google maps", () => {
    assert.equal(
      mapsUrl({ hospitalName: "Dhaka Medical College Hospital", recipientUpazila: "Ramna", recipientDistrict: "Dhaka" }),
      "https://www.google.com/maps/search/?api=1&query=Dhaka%20Medical%20College%20Hospital%2C%20Ramna%2C%20Dhaka%2C%20Bangladesh",
    );
    assert.equal(withdrawLabel("not_well"), "I'm not feeling well");
  });
});
