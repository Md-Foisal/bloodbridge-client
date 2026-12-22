"use client";

import { createContext, useContext, useMemo, useState } from "react";

// one district for the whole hero: the search's district select and the map read and write the same value,
// so picking a district in the search moves the map, and a map stop shows up in the search
interface HeroDistrict {
  districtId: string;
  setDistrictId: (id: string) => void;
}

const HeroDistrictContext = createContext<HeroDistrict | null>(null);

export function HeroDistrictProvider({ initial = "", children }: { initial?: string; children: React.ReactNode }) {
  const [districtId, setDistrictId] = useState(initial);
  const value = useMemo(() => ({ districtId, setDistrictId }), [districtId]);
  return <HeroDistrictContext.Provider value={value}>{children}</HeroDistrictContext.Provider>;
}

// null outside the provider, so the search still works on its own anywhere else
export function useHeroDistrict() {
  return useContext(HeroDistrictContext);
}
