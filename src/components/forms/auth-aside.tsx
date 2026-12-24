import { ShieldCheck } from "lucide-react";
import { region } from "@/components/home/map/current";
import MiniMap from "@/components/home/map/mini-map";
import { cn } from "@/lib/utils";
import AuthStat from "./auth-stat";

// the quiet panel beside the login and register forms on wide screens: the soft land map, one live number
// and one line on what other people can see. phones get the form alone
export default function AuthAside({ pinned }: { pinned?: boolean }) {
  return (
    <aside className={cn("hidden lg:order-first lg:block", pinned && "lg:sticky lg:top-28 lg:self-start")}>
      <MiniMap region={region} dot={10} className="w-40" />
      <div className="mt-10">
        <AuthStat />
      </div>
      <p className="mt-8 flex max-w-[21rem] gap-3 border-t pt-6 leading-relaxed text-muted-foreground">
        <ShieldCheck aria-hidden className="mt-1 size-5 shrink-0 text-foreground" />
        <span>A phone number is optional and only shown to the people on a request with you. The donor search shows only your photo, name, blood group and area.</span>
      </p>
    </aside>
  );
}
