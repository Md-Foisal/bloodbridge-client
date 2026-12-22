"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Ban, CheckCircle2, HandHeart, MoreVertical, Search, ShieldCheck, UserRound } from "lucide-react";
import { toast } from "sonner";
import ConfirmDialog from "@/components/shared/confirm-dialog";
import EmptyState from "@/components/shared/empty-state";
import ErrorState from "@/components/shared/error-state";
import PaginationBar from "@/components/shared/pagination-bar";
import TableSkeleton from "@/components/shared/table-skeleton";
import { BloodBadge } from "@/components/shared/status-badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { endpoints, errorMessage } from "@/lib/api";
import { PAGE_SIZE, type Role, type UserStatus } from "@/lib/constants";
import { initials } from "@/lib/format";
import type { Me } from "@/lib/types";
import StatusFilter from "./status-filter";
import { useDashboardUser } from "./user-context";

const statusOptions = [
  { value: "active", label: "Active" },
  { value: "blocked", label: "Blocked" },
] as const;

const roleOptions = [
  { value: "donor", label: "Donor" },
  { value: "volunteer", label: "Volunteer" },
  { value: "admin", label: "Admin" },
] as const;

type Pending = { user: Me; kind: "status"; value: UserStatus } | { user: Me; kind: "role"; value: Role };

export default function UsersTable() {
  const me = useDashboardUser();
  const qc = useQueryClient();
  const [status, setStatus] = useState("");
  const [role, setRole] = useState("");
  const [search, setSearch] = useState("");
  const [term, setTerm] = useState("");
  const [page, setPage] = useState(1);
  const [pending, setPending] = useState<Pending | null>(null);

  const query = useQuery({
    queryKey: ["users", status, role, term, page],
    queryFn: () => endpoints.users({ status, role, search: term, page, limit: PAGE_SIZE }),
    placeholderData: keepPreviousData,
  });

  const change = useMutation({
    mutationFn: (p: Pending) => (p.kind === "status" ? endpoints.setUserStatus(p.user.id, p.value) : endpoints.setUserRole(p.user.id, p.value)),
    onSuccess: (_d, p) => {
      toast.success(
        p.kind === "status"
          ? `${p.user.name} is now ${p.value}`
          : `${p.user.name} is now ${p.value === "admin" ? "an admin" : `a ${p.value}`}`,
      );
      qc.invalidateQueries({ queryKey: ["users"] });
      qc.invalidateQueries({ queryKey: ["stats"] });
      setPending(null);
    },
    onError: (err) => toast.error(errorMessage(err)),
  });

  const rows = query.data?.data ?? [];

  const confirmText = (p: Pending) => {
    if (p.kind === "status") {
      return p.value === "blocked"
        ? { title: `Block ${p.user.name}?`, desc: "They won't be able to create donation requests until you unblock them.", label: "Block" }
        : { title: `Unblock ${p.user.name}?`, desc: "They will be able to create donation requests again.", label: "Unblock" };
    }
    return p.value === "admin"
      ? { title: `Make ${p.user.name} an admin?`, desc: "Admins can manage every user and every request.", label: "Make admin" }
      : { title: `Make ${p.user.name} a volunteer?`, desc: "Volunteers can see all requests and update their status.", label: "Make volunteer" };
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <form
          className="relative w-full sm:max-w-xs"
          onSubmit={(e) => {
            e.preventDefault();
            setTerm(search.trim());
            setPage(1);
          }}
        >
          <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name or email" className="pl-9" />
        </form>
        <StatusFilter
          value={status}
          options={statusOptions}
          onChange={(v) => {
            setStatus(v);
            setPage(1);
          }}
        />
        <StatusFilter
          label="Filter by role"
          allLabel="All roles"
          value={role}
          options={roleOptions}
          onChange={(v) => {
            setRole(v);
            setPage(1);
          }}
        />
        {query.data && <p className="text-sm text-muted-foreground sm:ml-auto">{query.data.meta.total} users</p>}
      </div>

      {query.isPending ? (
        <TableSkeleton rows={6} cols={6} />
      ) : query.isError ? (
        <ErrorState message={errorMessage(query.error)} onRetry={() => query.refetch()} />
      ) : rows.length === 0 ? (
        <EmptyState title="No users found" description="Try another filter or search." />
      ) : (
        <div className={`overflow-x-auto rounded-xl border ${query.isPlaceholderData ? "opacity-60" : ""}`}>
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50">
                <TableHead>User</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Blood</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((u) => {
                const self = u.id === me.id;
                return (
                  <TableRow key={u.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <Avatar className="size-9">
                          <AvatarImage src={u.image ?? undefined} alt={u.name} className="object-cover" />
                          <AvatarFallback>{initials(u.name)}</AvatarFallback>
                        </Avatar>
                        <span className="font-medium">
                          {u.name}
                          {self && <span className="ml-1 text-xs text-muted-foreground">(you)</span>}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground">{u.email}</TableCell>
                    <TableCell>{u.bloodGroup ? <BloodBadge group={u.bloodGroup} /> : "-"}</TableCell>
                    <TableCell>
                      <Badge variant="secondary" className="capitalize">
                        {u.role}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant={u.status === "active" ? "outline" : "destructive"} className="capitalize">
                        {u.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon-sm" aria-label={`Actions for ${u.name}`} disabled={self}>
                            <MoreVertical />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-48">
                          <DropdownMenuLabel>Manage user</DropdownMenuLabel>
                          <DropdownMenuSeparator />
                          {u.status === "active" ? (
                            <DropdownMenuItem variant="destructive" onSelect={() => setPending({ user: u, kind: "status", value: "blocked" })}>
                              <Ban /> Block
                            </DropdownMenuItem>
                          ) : (
                            <DropdownMenuItem onSelect={() => setPending({ user: u, kind: "status", value: "active" })}>
                              <CheckCircle2 /> Unblock
                            </DropdownMenuItem>
                          )}
                          {u.role === "donor" && (
                            <DropdownMenuItem onSelect={() => setPending({ user: u, kind: "role", value: "volunteer" })}>
                              <HandHeart /> Make volunteer
                            </DropdownMenuItem>
                          )}
                          {u.role !== "admin" && (
                            <DropdownMenuItem onSelect={() => setPending({ user: u, kind: "role", value: "admin" })}>
                              <ShieldCheck /> Make admin
                            </DropdownMenuItem>
                          )}
                          {u.role === "admin" && (
                            <DropdownMenuItem disabled>
                              <UserRound /> Already an admin
                            </DropdownMenuItem>
                          )}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}
      <PaginationBar meta={query.data?.meta} onPage={setPage} />

      {pending && (
        <ConfirmDialog
          open
          onOpenChange={(open) => !open && setPending(null)}
          title={confirmText(pending).title}
          description={confirmText(pending).desc}
          confirmLabel={confirmText(pending).label}
          destructive={pending.kind === "status" && pending.value === "blocked"}
          loading={change.isPending}
          onConfirm={() => change.mutate(pending)}
        />
      )}
    </div>
  );
}
