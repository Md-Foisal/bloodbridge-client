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
import { userRowCard } from "@/lib/row-cards";
import type { Me } from "@/lib/types";
import { cn } from "@/lib/utils";
import RowMenu from "./row-menu";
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
    <div className="overflow-hidden rounded-xl border bg-card">
      <div className="flex flex-col gap-2.5 border-b p-3 sm:flex-row sm:flex-wrap sm:items-center sm:px-4">
        <form
          className="relative w-full sm:w-72"
          onSubmit={(e) => {
            e.preventDefault();
            setTerm(search.trim());
            setPage(1);
          }}
        >
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name or email" aria-label="Search users" className="pl-9" />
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
        {query.data && (
          <p className="px-1 text-sm text-muted-foreground tabular-nums sm:ml-auto" aria-live="polite">
            <span className="font-semibold text-foreground">{query.data.meta.total.toLocaleString()}</span> {query.data.meta.total === 1 ? "user" : "users"}
          </p>
        )}
      </div>

      {query.isPending ? (
        <TableSkeleton rows={6} cols={6} className="rounded-none border-0" />
      ) : query.isError ? (
        <div className="p-4">
          <ErrorState message={errorMessage(query.error)} onRetry={() => query.refetch()} />
        </div>
      ) : rows.length === 0 ? (
        <EmptyState className="rounded-none border-0" title="No users found" description="Try another filter or search." />
      ) : (
        <>
          {/* phones get cards, the table starts at md */}
          <ul className={cn("divide-y md:hidden", query.isPlaceholderData && "opacity-60")} aria-label="Users">
            {rows.map((u) => {
              const c = userRowCard(u, u.id === me.id);
              return (
                <li key={u.id} className="flex items-start gap-3 p-4" data-row-card>
                  <Avatar className="size-10">
                    <AvatarImage src={c.image ?? undefined} alt={c.title} className="object-cover" />
                    <AvatarFallback>{initials(c.title)}</AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold">
                      {c.title}
                      {c.self && <span className="ml-2 rounded-full border px-1.5 py-px text-[0.6875rem] font-semibold text-muted-foreground">You</span>}
                    </p>
                    <p className="truncate text-sm text-muted-foreground">{c.email}</p>
                    <div className="mt-2 flex flex-wrap items-center gap-1.5">
                      {c.bloodGroup && <BloodBadge group={c.bloodGroup} variant="quiet" />}
                      <span className="text-sm capitalize">{c.role}</span>
                      <Badge
                        variant="secondary"
                        className={cn("gap-1.5 border-0 capitalize", c.status === "active" ? "bg-success/12 text-success" : "bg-destructive/12 text-destructive")}
                      >
                        <span aria-hidden className="size-1.5 rounded-full bg-current" />
                        {c.status}
                      </Badge>
                    </div>
                  </div>
                  <RowMenu
                    label={`Actions for ${c.title}`}
                    actions={c.actions}
                    onAction={(key) => {
                      if (key === "block") setPending({ user: u, kind: "status", value: "blocked" });
                      if (key === "unblock") setPending({ user: u, kind: "status", value: "active" });
                      if (key === "make-volunteer") setPending({ user: u, kind: "role", value: "volunteer" });
                      if (key === "make-admin") setPending({ user: u, kind: "role", value: "admin" });
                    }}
                  />
                </li>
              );
            })}
          </ul>
          <div className={`hidden overflow-x-auto md:block ${query.isPlaceholderData ? "opacity-60 transition-opacity" : ""}`}>
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/40 hover:bg-muted/40">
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
                          <span className="font-semibold">
                            {u.name}
                            {self && <span className="ml-2 rounded-full border px-1.5 py-px text-[0.6875rem] font-semibold text-muted-foreground">You</span>}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="text-muted-foreground">{u.email}</TableCell>
                      <TableCell>{u.bloodGroup ? <BloodBadge group={u.bloodGroup} variant="quiet" /> : <span className="text-muted-foreground">–</span>}</TableCell>
                      <TableCell>
                        <span className="inline-flex items-center gap-1.5 text-sm font-medium capitalize">
                          {u.role === "admin" ? (
                            <ShieldCheck className="size-3.5 text-muted-foreground" aria-hidden />
                          ) : u.role === "volunteer" ? (
                            <HandHeart className="size-3.5 text-muted-foreground" aria-hidden />
                          ) : (
                            <UserRound className="size-3.5 text-muted-foreground" aria-hidden />
                          )}
                          {u.role}
                        </span>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant="secondary"
                          className={cn("gap-1.5 border-0 capitalize", u.status === "active" ? "bg-success/12 text-success" : "bg-destructive/12 text-destructive")}
                        >
                          <span aria-hidden className="size-1.5 rounded-full bg-current" />
                          {u.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon-sm" aria-label={`Actions for ${u.name}`} disabled={self} className="text-muted-foreground hover:text-foreground">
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
        </>
      )}
      <PaginationBar meta={query.data?.meta} onPage={setPage} className="border-t px-4 py-3" />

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
