"use client";

import { createContext, useContext } from "react";
import type { Role, UserStatus } from "@/lib/constants";

export interface DashboardUser {
  id: string;
  name: string;
  email: string;
  image: string | null;
  role: Role;
  status: UserStatus;
}

const UserContext = createContext<DashboardUser | null>(null);

// the dashboard layout reads the session on the server and hands it down here,
// so pages know who is logged in on the first paint, even after a reload
export function DashboardUserProvider({ user, children }: { user: DashboardUser; children: React.ReactNode }) {
  return <UserContext.Provider value={user}>{children}</UserContext.Provider>;
}

export function useDashboardUser() {
  const user = useContext(UserContext);
  if (!user) throw new Error("useDashboardUser must be used inside the dashboard");
  return user;
}
