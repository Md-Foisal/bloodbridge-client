"use client";

import { createContext, useContext, useMemo, useState } from "react";

// the blood group picked in the hero search, shared with the map so it can colour the districts by it
interface HeroGroup {
  group: string;
  setGroup: (group: string) => void;
}

const HeroGroupContext = createContext<HeroGroup | null>(null);

export function HeroGroupProvider({ children }: { children: React.ReactNode }) {
  const [group, setGroup] = useState("");
  const value = useMemo(() => ({ group, setGroup }), [group]);
  return <HeroGroupContext.Provider value={value}>{children}</HeroGroupContext.Provider>;
}

// null outside the hero
export function useHeroGroup() {
  return useContext(HeroGroupContext);
}
