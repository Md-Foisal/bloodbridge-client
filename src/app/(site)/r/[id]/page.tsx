import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Button } from "@/components/ui/button";
import { URGENCY_LABEL } from "@/lib/constants";
import { formatDate, formatTime } from "@/lib/format";
import { cardState, shareText } from "@/lib/share";
import { SITE_NAME } from "@/lib/site";
import { getCard } from "./data";

type Props = { params: Promise<{ id: string }> };

// the address people share: open to everyone (and to the link previews of chat apps), with only the
// public part of the request. the full request, with the people, stays behind the login
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const card = await getCard((await params).id);
  if (!card) return { title: "Donation request", robots: { index: false } };
  const title = `${card.bloodGroup.replace("-", "−")} blood needed in ${card.recipientDistrict}`;
  return { title, description: shareText(card), robots: { index: false }, openGraph: { title, description: shareText(card), siteName: SITE_NAME, type: "website" } };
}

export default async function SharedRequestPage({ params }: Props) {
  const { id } = await params;
  const card = await getCard(id);
  if (!card) notFound();
  const open = card.status === "pending" && !card.datePassed;
  return (
    <section className="wrap py-14 md:py-20">
      <div className="mx-auto max-w-xl rounded-2xl border bg-card p-6 sm:p-8">
        <div className="flex items-center gap-5">
          <div
            aria-label={`Blood group ${card.bloodGroup}`}
            className="flex size-20 shrink-0 items-center justify-center rounded-full bg-primary text-[1.75rem] font-bold tracking-tight text-primary-foreground"
          >
            {card.bloodGroup.replace("-", "−")}
          </div>
          <div className="min-w-0">
            <p className="eyebrow">{card.urgency && card.urgency !== "normal" ? URGENCY_LABEL[card.urgency] : "Blood request"}</p>
            <h1 className="mt-1.5 text-2xl leading-tight font-semibold tracking-tight break-words">{card.hospitalName}</h1>
            <p className="mt-1 text-muted-foreground">
              {card.recipientUpazila ? `${card.recipientUpazila}, ` : ""}
              {card.recipientDistrict}
            </p>
          </div>
        </div>
        <p className="mt-6 border-t pt-5 text-[1.0625rem] tabular-nums">
          {formatDate(card.donationDate)}
          {card.donationTime ? ` at ${formatTime(card.donationTime)}` : ""}
        </p>
        <p className="mt-1 text-muted-foreground">{cardState(card)}</p>
        <div className="mt-7 flex flex-wrap gap-3">
          {open && (
            <Button asChild size="lg">
              <Link href={`/donation-requests/${card.id}`}>See the request and help</Link>
            </Button>
          )}
          <Button asChild size="lg" variant="outline">
            <Link href="/donation-requests">Other requests near you</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
