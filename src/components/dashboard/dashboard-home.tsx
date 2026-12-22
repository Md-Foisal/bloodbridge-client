"use client";

import { useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { toast } from "sonner";
import DonorHome from "./donor-home";
import StaffHome from "./staff-home";
import { useDashboardUser } from "./user-context";

export default function DashboardHome() {
  const user = useDashboardUser();
  const params = useSearchParams();
  const denied = params.get("denied");

  useEffect(() => {
    if (denied) toast.error("That page is not available for your role");
  }, [denied]);

  return user.role === "donor" ? <DonorHome /> : <StaffHome />;
}
