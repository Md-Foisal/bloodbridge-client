"use client";

import StatsBand from "./stats/stats-band";
import { useBandData } from "./stats/use-band-data";

// the band under the hero. the look is in stats/stats-band.tsx, the data comes through stats/use-band-data.ts
export default function StatsStrip({ regionSize, unit }: { regionSize: number; unit: string }) {
  return <StatsBand data={useBandData()} regionSize={regionSize} unit={unit} />;
}
