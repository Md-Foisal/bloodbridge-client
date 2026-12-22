"use client";

import { keepPreviousData, useMutation, useQuery } from "@tanstack/react-query";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { CircleCheck, CircleX, HandCoins, Loader2, Undo2 } from "lucide-react";
import { toast } from "sonner";
import EmptyState from "@/components/shared/empty-state";
import ErrorState from "@/components/shared/error-state";
import PaginationBar from "@/components/shared/pagination-bar";
import TableSkeleton from "@/components/shared/table-skeleton";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { endpoints, errorMessage } from "@/lib/api";
import { formatDate, formatTaka } from "@/lib/format";
import { MONTHLY_FUNDING_GOAL } from "@/lib/site";
import { cn } from "@/lib/utils";

const PRESETS = [100, 500, 1000, 2000];
const MIN = 10;
const MAX = 500000;

const results = {
  success: { icon: CircleCheck, title: "Payment successful", text: "Thank you. Your fund is now in the list below.", tone: "border-success/40 bg-success/10 text-success" },
  failed: { icon: CircleX, title: "Payment failed", text: "Nothing was charged. Please try again or use another method.", tone: "border-destructive/40 bg-destructive/10 text-destructive" },
  cancelled: { icon: Undo2, title: "Payment cancelled", text: "You cancelled the payment, nothing was charged.", tone: "border-warn/40 bg-warn/10 text-warn" },
} as const;

export default function FundingView() {
  const params = useSearchParams();
  const router = useRouter();
  const payment = params.get("payment") as keyof typeof results | null;
  const result = payment && results[payment] ? results[payment] : null;

  const [page, setPage] = useState(1);
  const [open, setOpen] = useState(false);
  const [amount, setAmount] = useState("500");

  const query = useQuery({
    queryKey: ["fundings", page],
    queryFn: () => endpoints.fundings({ page, limit: 10 }),
    placeholderData: keepPreviousData,
  });

  useEffect(() => {
    if (!result) return;
    if (payment === "success") toast.success(result.title);
    else toast.error(result.title);
  }, [payment, result]);

  const checkout = useMutation({
    mutationFn: (value: number) => endpoints.checkout(value),
    onSuccess: ({ url }) => {
      // sslcommerz hosts the payment page, it sends the user back to /funding after
      window.location.assign(url);
    },
    onError: (err) => toast.error(errorMessage(err)),
  });

  function pay(e: React.FormEvent) {
    e.preventDefault();
    const value = Number(amount);
    if (!Number.isFinite(value) || value < MIN) return toast.error(`The smallest amount is ৳${MIN}`);
    if (value > MAX) return toast.error(`The largest amount is ${formatTaka(MAX)}`);
    checkout.mutate(Math.round(value));
  }

  const rows = query.data?.data ?? [];
  const total = query.data?.meta.totalAmount;
  const month = query.data?.meta.monthAmount;
  const monthName = new Date().toLocaleString("en", { month: "long" });
  const percent = month !== undefined ? Math.min(100, Math.round((month / MONTHLY_FUNDING_GOAL) * 100)) : 0;

  return (
    <div className="space-y-8">
      {result && (
        <div role="status" className={cn("flex items-start gap-3 rounded-xl border p-4", result.tone)}>
          <result.icon className="mt-0.5 size-5 shrink-0" aria-hidden />
          <div className="flex-1">
            <p className="font-semibold">{result.title}</p>
            <p className="text-sm text-foreground">{result.text}</p>
          </div>
          <Button variant="ghost" size="sm" onClick={() => router.replace("/funding")}>
            Dismiss
          </Button>
        </div>
      )}

      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <Card className="lg:min-w-72">
          <CardContent className="flex items-center gap-4">
            <div className="flex size-11 items-center justify-center rounded-full bg-primary/10 text-primary">
              <HandCoins className="size-5" aria-hidden />
            </div>
            <div>
              <p className="eyebrow">Total raised</p>
              <p className="mt-0.5 text-3xl leading-none font-semibold tracking-tight">{total !== undefined ? formatTaka(total) : "…"}</p>
            </div>
          </CardContent>
        </Card>
        {month !== undefined && (
          <Card className="flex-1">
            <CardContent className="space-y-3">
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <p className="eyebrow">{monthName} goal</p>
                <p className="text-sm text-muted-foreground tabular-nums">
                  <span className="font-semibold text-foreground">{formatTaka(month)}</span> of {formatTaka(MONTHLY_FUNDING_GOAL)}
                </p>
              </div>
              <Progress
                value={percent}
                aria-label={`${percent}% of this month's goal`}
                className="h-2 [&>[data-slot=progress-indicator]]:bg-foreground"
              />
              <p className="text-sm text-muted-foreground">
                {percent >= 100 ? "This month's costs are covered. Thank you." : `${percent}% of this month's hosting and upkeep is covered.`}
              </p>
            </CardContent>
          </Card>
        )}
        <Button size="lg" onClick={() => setOpen(true)}>
          <HandCoins /> Give fund
        </Button>
      </div>

      {query.isPending ? (
        <TableSkeleton rows={6} cols={4} />
      ) : query.isError ? (
        <ErrorState message={errorMessage(query.error)} onRetry={() => query.refetch()} />
      ) : rows.length === 0 ? (
        <EmptyState icon={<HandCoins className="size-5" />} title="No funds yet" description="Be the first one to support the platform." />
      ) : (
        <div className="overflow-x-auto rounded-xl border bg-card">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead className="w-12">#</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Funding date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((f, i) => (
                <TableRow key={f._id}>
                  <TableCell className="text-muted-foreground">{(page - 1) * 10 + i + 1}</TableCell>
                  <TableCell className="font-semibold">{f.name}</TableCell>
                  <TableCell className="tabular-nums">{formatTaka(f.amount)}</TableCell>
                  <TableCell>{formatDate(f.paidAt ?? f.createdAt)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
      <PaginationBar meta={query.data?.meta} onPage={setPage} />

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Give fund</DialogTitle>
            <DialogDescription>Your money helps us keep the platform running. You will pay on the secure SSLCommerz page.</DialogDescription>
          </DialogHeader>
          <form onSubmit={pay} className="grid gap-4">
            <div className="grid grid-cols-4 gap-2">
              {PRESETS.map((p) => (
                <Button key={p} type="button" variant={Number(amount) === p ? "default" : "outline"} onClick={() => setAmount(String(p))}>
                  ৳{p}
                </Button>
              ))}
            </div>
            <div className="grid gap-2">
              <Label htmlFor="amount">Amount (BDT)</Label>
              <Input id="amount" type="number" inputMode="numeric" min={MIN} max={MAX} value={amount} onChange={(e) => setAmount(e.target.value)} />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setOpen(false)} disabled={checkout.isPending}>
                Cancel
              </Button>
              <Button type="submit" disabled={checkout.isPending}>
                {checkout.isPending && <Loader2 className="animate-spin" />} Pay {Number(amount) > 0 ? formatTaka(Number(amount)) : ""}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
