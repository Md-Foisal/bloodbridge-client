"use client";

import { useQuery } from "@tanstack/react-query";
import { endpoints } from "@/lib/api";
import { useSession } from "@/lib/auth-client";

// fresh profile from the api (role and status always come from the db)
export function useMe(enabled = true) {
  return useQuery({
    queryKey: ["me"],
    queryFn: async () => (await endpoints.me()).data,
    enabled,
  });
}

// session first (cookie), profile after, so the ui never flashes a logged out state
export function useCurrentUser() {
  const { data: session, isPending } = useSession();
  const me = useMe(Boolean(session));
  return {
    session,
    user: me.data,
    isLoggedIn: Boolean(session),
    isPending: isPending || (Boolean(session) && me.isPending),
    refetch: me.refetch,
  };
}
