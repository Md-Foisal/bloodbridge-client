import { cache } from "react";
import { publicGet } from "@/lib/public-api";
import type { RequestCard } from "@/lib/share";

// one read per visit, shared by the page, its metadata and the share image
export const getCard = cache((id: string) => publicGet<RequestCard>(`/requests/${encodeURIComponent(id)}/card`));
