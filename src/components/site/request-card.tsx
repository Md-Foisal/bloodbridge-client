"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { CalendarDays, Clock, MapPin } from "lucide-react";
import { BloodBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { formatDate, formatTime } from "@/lib/format";
import type { DonationRequest } from "@/lib/types";

export default function RequestCard({ request: r, index = 0 }: { request: DonationRequest; index?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: (index % 4) * 0.05, duration: 0.35 }}
      className="h-full"
    >
      <Card className="h-full">
        <CardContent className="flex-1 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs text-muted-foreground">Recipient</p>
              <p className="truncate text-lg font-semibold">{r.recipientName}</p>
            </div>
            <BloodBadge group={r.bloodGroup} className="h-9 min-w-12 text-base" />
          </div>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li className="flex items-center gap-2">
              <MapPin className="size-4 shrink-0" />
              <span className="truncate">
                {r.recipientUpazila}, {r.recipientDistrict}
              </span>
            </li>
            <li className="flex items-center gap-2">
              <CalendarDays className="size-4 shrink-0" /> {formatDate(r.donationDate)}
            </li>
            <li className="flex items-center gap-2">
              <Clock className="size-4 shrink-0" /> {formatTime(r.donationTime)}
            </li>
          </ul>
        </CardContent>
        <CardFooter>
          <Button asChild variant="outline" className="w-full">
            <Link href={`/donation-requests/${r._id}`}>View details</Link>
          </Button>
        </CardFooter>
      </Card>
    </motion.div>
  );
}
