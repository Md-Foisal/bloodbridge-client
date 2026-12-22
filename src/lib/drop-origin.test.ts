import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { bangladesh } from "../components/home/map/bangladesh";
import { dropGroup, dropOrigin, donorsByDistrict } from "./drop-origin";

const name = (id: string) => bangladesh.points.find((p) => p.id === id)!.name;
const idOf = (n: string) => bangladesh.points.find((p) => p.name === n)!.id;
const CTG = idOf("Chattogram");
const FENI = idOf("Feni");
const DHAKA = idOf("Dhaka");

describe("dropGroup", () => {
  it("prefers the hero group, then the request group, else any", () => {
    assert.equal(dropGroup("O-", "B+"), "O-");
    assert.equal(dropGroup("", "B+"), "B+");
    assert.equal(dropGroup(null, undefined), null);
  });
});

describe("dropOrigin", () => {
  it("is local when the chosen district has a matching donor", () => {
    const o = dropOrigin(bangladesh, CTG, { [CTG]: 2, [FENI]: 1 }, "O-")!;
    assert.equal(o.local, true);
    assert.equal(o.from?.id, CTG);
    assert.equal(o.km, 0);
    assert.equal(o.label, "O- donors in Chattogram");
  });

  it("starts from the nearest district that has a donor, not just the nearest district", () => {
    // Feni is close to Chattogram, Dhaka is far; only Dhaka has donors
    const o = dropOrigin(bangladesh, CTG, { [DHAKA]: 3 }, "AB-")!;
    assert.equal(o.local, false);
    assert.equal(o.from?.id, DHAKA);
    assert.match(o.label, /^Nearest AB- donors: Dhaka, \d+ km$/);
    assert.ok(o.km > 150 && o.km < 300, `Dhaka to Chattogram is about 200 km, got ${o.km}`);
  });

  it("picks the closer of two districts with donors", () => {
    const o = dropOrigin(bangladesh, CTG, { [DHAKA]: 5, [FENI]: 1 }, "O-")!;
    assert.equal(o.from?.id, FENI);
    assert.equal(o.label, `Nearest O- donors: ${name(FENI)}, ${o.km} km`);
  });

  it("ignores districts with zero donors", () => {
    const o = dropOrigin(bangladesh, CTG, { [FENI]: 0, [DHAKA]: 1 }, null)!;
    assert.equal(o.from?.id, DHAKA);
    assert.match(o.label, /^Nearest donors: Dhaka, \d+ km$/);
  });

  it("says so when no district has a match", () => {
    const o = dropOrigin(bangladesh, CTG, {}, "AB-")!;
    assert.equal(o.from, null);
    assert.equal(o.local, false);
    assert.equal(o.label, "No AB- donors yet");
  });

  it("returns null for an unknown or missing district", () => {
    assert.equal(dropOrigin(bangladesh, "999", { [DHAKA]: 1 }, null), null);
    assert.equal(dropOrigin(bangladesh, null, { [DHAKA]: 1 }, null), null);
  });

  it("does not depend on the order of the points", () => {
    const flipped = { ...bangladesh, points: [...bangladesh.points].reverse() };
    const donors = { [DHAKA]: 1, [FENI]: 1, [idOf("Cumilla")]: 1 };
    assert.equal(dropOrigin(flipped, CTG, donors, null)?.from?.id, dropOrigin(bangladesh, CTG, donors, null)?.from?.id);
  });
});

describe("donorsByDistrict", () => {
  it("turns coverage rows into counts", () => {
    assert.deepEqual(donorsByDistrict([{ districtId: "47", donors: 4 }, { districtId: "8", donors: 1 }]), { "47": 4, "8": 1 });
    assert.deepEqual(donorsByDistrict(undefined), {});
  });
});
