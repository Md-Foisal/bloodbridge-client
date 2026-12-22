import Link from "next/link";
import { Droplet } from "lucide-react";
import { SITE_NAME } from "@/lib/site";
import { cn } from "@/lib/utils";

export default function Logo({ className }: { className?: string }) {
  return (
    <Link href="/" className={cn("flex items-center gap-2 font-semibold tracking-tight", className)}>
      <Droplet className="size-5 fill-primary text-primary" aria-hidden />
      <span>{SITE_NAME}</span>
    </Link>
  );
}
