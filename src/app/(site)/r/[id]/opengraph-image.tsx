import { ImageResponse } from "next/og";
import { URGENCY_LABEL } from "@/lib/constants";
import { formatDate, formatTime } from "@/lib/format";
import { MARK_BOX, MARK_CUTS, MARK_DROP, MARK_H } from "@/lib/logo-mark";
import { cardState } from "@/lib/share";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import { getCard } from "./data";

export const alt = "A blood request";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const RED = "#b4121f";
const INK = "#14201d";
const MUTED = "#5d6b66";
const PAGE = "#f1f4ee";

// the logo as a picture: the drop with the bridge cut out
const mark = `data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${MARK_BOX}"><mask id="m" maskUnits="userSpaceOnUse" x="-2" y="0" width="${MARK_H}" height="${MARK_H}"><rect x="-2" width="${MARK_H}" height="${MARK_H}" fill="#fff"/><g fill="none" stroke="#000" stroke-linecap="round">${MARK_CUTS.map((c) => `<path d="${c.d}" stroke-width="${c.width}"/>`).join("")}</g></mask><path d="${MARK_DROP}" fill="${RED}" mask="url(#m)"/></svg>`,
)}`;

// the preview a chat app shows for a shared request: group, hospital, place, date. no names, no contacts
export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const card = await getCard((await params).id);
  const host = SITE_URL.replace(/^https?:\/\//, "");
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", background: PAGE, padding: 72, color: INK }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <img src={mark} width={52} height={52} alt="" />
          <div style={{ fontSize: 34, fontWeight: 700, letterSpacing: -0.5 }}>{SITE_NAME}</div>
        </div>
        {card ? (
          <div style={{ display: "flex", alignItems: "center", gap: 56, marginTop: 64, flex: 1 }}>
            <div
              style={{ width: 260, height: 260, borderRadius: 999, background: RED, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 104, fontWeight: 700, letterSpacing: -2 }}
            >
              {card.bloodGroup.replace("-", "−")}
            </div>
            <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
              <div style={{ display: "flex", fontSize: 26, fontWeight: 700, letterSpacing: 3, textTransform: "uppercase", color: MUTED }}>
                {card.urgency && card.urgency !== "normal" ? `${URGENCY_LABEL[card.urgency]} · blood needed` : "Blood needed"}
              </div>
              <div style={{ display: "flex", fontSize: 58, fontWeight: 700, lineHeight: 1.1, marginTop: 14, letterSpacing: -1 }}>{card.hospitalName}</div>
              <div style={{ display: "flex", fontSize: 34, color: MUTED, marginTop: 14 }}>
                {card.recipientUpazila ? `${card.recipientUpazila}, ${card.recipientDistrict}` : card.recipientDistrict}
              </div>
              <div style={{ display: "flex", fontSize: 34, marginTop: 30 }}>
                {formatDate(card.donationDate)}
                {card.donationTime ? ` at ${formatTime(card.donationTime)}` : ""}
              </div>
              <div style={{ display: "flex", fontSize: 28, color: MUTED, marginTop: 8 }}>{cardState(card)}</div>
            </div>
          </div>
        ) : (
          <div style={{ display: "flex", flex: 1, alignItems: "center", fontSize: 60, fontWeight: 700 }}>Find blood donors near the patient</div>
        )}
        <div style={{ display: "flex", fontSize: 26, color: MUTED }}>{host}</div>
      </div>
    ),
    size,
  );
}
