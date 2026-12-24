"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Download, LayoutDashboard, LogOut } from "lucide-react";
import { toast } from "sonner";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { clearToken } from "@/lib/api";
import { signOut } from "@/lib/auth-client";
import { clearSnapshots } from "@/lib/snapshot";
import { initials } from "@/lib/format";
import { useInstallOffer } from "@/lib/install-prompt";

export function useLogout() {
  const router = useRouter();
  return async () => {
    await signOut();
    clearToken();
    // the last dashboard numbers belong to this user, not the next person on this device
    clearSnapshots();
    // pages the service worker kept may show this person's menu
    navigator.serviceWorker?.controller?.postMessage("clear-pages");
    toast.success("You are logged out");
    router.push("/");
    router.refresh();
  };
}

export default function UserMenu({ name, email, image }: { name: string; email: string; image?: string | null }) {
  const logout = useLogout();
  const app = useInstallOffer();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="rounded-full outline-none focus-visible:ring-2 focus-visible:ring-ring" aria-label="Open user menu">
        <Avatar className="size-9">
          <AvatarImage src={image ?? undefined} alt={name} />
          <AvatarFallback>{initials(name)}</AvatarFallback>
        </Avatar>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel className="font-normal">
          <p className="truncate font-medium">{name}</p>
          <p className="truncate text-xs text-muted-foreground">{email}</p>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href="/dashboard">
            <LayoutDashboard /> Dashboard
          </Link>
        </DropdownMenuItem>
        {app.available && (
          <DropdownMenuItem onSelect={app.install}>
            <Download /> Install app
          </DropdownMenuItem>
        )}
        <DropdownMenuItem onSelect={logout}>
          <LogOut /> Log out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
