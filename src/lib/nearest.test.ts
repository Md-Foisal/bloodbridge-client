import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { region } from "@/components/home/map/current";
import { listPlaces, nearestDistricts, neighbours, OUTSIDE_KM } from "./nearest";

describe("nearest districts", () => {
  it("finds Dhaka from a spot in Dhaka", () => {
    const [first] = nearestDistricts(region, 23.7808, 90.4125);
    assert.equal(first.name, "Dhaka");
    assert.ok(first.km < 15);
  });
  it("finds Sylhet from Sylhet town", () => {
    assert.equal(nearestDistricts(region, 24.8949, 91.8687)[0].name, "Sylhet");
  });
  it("knows a far spot is outside the country", () => {
    assert.ok(nearestDistricts(region, 51.5074, -0.1278)[0].km > OUTSIDE_KM);
  });
  it("lists the districts next to one, without itself", () => {
    const dhaka = region.points.find((p) => p.name === "Dhaka")!;
    const n = neighbours(region, dhaka.id);
    assert.equal(n.length, 3);
    assert.ok(!n.some((d) => d.id === dhaka.id));
    assert.ok(n[0].km <= n[2].km);
  });
  it("joins names in plain English", () => {
    assert.equal(listPlaces(["A", "B", "C"]), "A, B and C");
    assert.equal(listPlaces(["A"]), "A");
  });
});
