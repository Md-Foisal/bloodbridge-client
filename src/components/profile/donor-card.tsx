"use client";

import QRCode from "qrcode";
import { motion, useMotionValue, useReducedMotion, useSpring } from "motion/react";
import { useEffect, useState } from "react";
import { region } from "@/components/home/map/current";
import { makeProjection } from "@/components/home/map/region";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  CARD_COLORS as C,
  CARD_NOTES,
  CARD_MAP as MAP,
  CARD_W,
  cardHost,
  chipColors,
  groupSize,
  groupText,
  type DonorCardData,
} from "@/lib/donor-card-png";
import { initials } from "@/lib/format";
import { SITE_NAME } from "@/lib/site";
import { cn } from "@/lib/utils";

// the card is drawn on an 856 x 540 grid and scales with its own width
const u = (n: number) => `${(n / CARD_W) * 100}cqw`;
const at = (x: number, y: number): React.CSSProperties => ({ position: "absolute", left: u(x), top: u(y) });
const type = (size: number, weight: number, color: string, spacing = 0): React.CSSProperties => ({
  fontSize: u(size),
  fontWeight: weight,
  color,
  lineHeight: 1,
  letterSpacing: spacing ? `${spacing}em` : undefined,
  whiteSpace: "nowrap",
});

function Small({ x, y, children }: { x: number; y: number; children: React.ReactNode }) {
  return <span style={{ ...at(x, y), ...type(19, 600, C.muted, 0.08), textTransform: "uppercase" }}>{children}</span>;
}

function Mark() {
  return (
    <>
      <svg viewBox="0 0 30 30" aria-hidden style={{ ...at(44, 40), width: u(40), height: u(40) }}>
        <circle cx="6" cy="8" r="2.6" fill={C.dot} />
        <circle cx="23" cy="6" r="2.6" fill={C.dot} />
        <circle cx="24" cy="23" r="2.6" fill={C.dot} />
        <circle cx="13" cy="17" r="5.4" fill={C.red} />
      </svg>
      <span style={{ ...at(96, 45), ...type(32, 700, C.ink, -0.015) }}>{SITE_NAME}</span>
    </>
  );
}

function Qr({ link, x, y, size }: { link: string; x: number; y: number; size: number }) {
  const [src, setSrc] = useState("");
  useEffect(() => {
    let live = true;
    QRCode.toDataURL(link, { margin: 0, width: 320, errorCorrectionLevel: "M", color: { dark: C.ink, light: C.tile } }).then(
      (v) => live && setSrc(v),
      () => live && setSrc(""),
    );
    return () => {
      live = false;
    };
  }, [link]);
  return (
    <span
      style={{ ...at(x, y), width: u(size), height: u(size), padding: u(8), borderRadius: u(8), background: C.tile, border: `1px solid ${C.line}` }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {src && <img src={src} alt="" className="block size-full" />}
    </span>
  );
}

// the region as dots with the donor's district ringed, the same drawing as the request poster
function Dots({ districtId }: { districtId: string | null }) {
  const flat = makeProjection(region.points, 400, 0);
  const s = Math.min(MAP.w / flat.width, MAP.h / flat.height);
  const left = MAP.w - flat.width * s;
  const top = (MAP.h - flat.height * s) / 2;
  const home = region.points.find((p) => p.id === districtId);
  const hit = home ? flat.project(home.lat, home.lon) : null;
  return (
    <svg viewBox={`0 0 ${MAP.w} ${MAP.h}`} aria-hidden style={{ ...at(MAP.x, MAP.y), width: u(MAP.w), height: u(MAP.h), overflow: "visible" }}>
      {region.points.map((p) => {
        if (p.id === districtId) return null;
        const q = flat.project(p.lat, p.lon);
        return <circle key={p.id} cx={left + q.x * s} cy={top + q.y * s} r={3.2} fill={C.dot} />;
      })}
      {hit && (
        <>
          <circle cx={left + hit.x * s} cy={top + hit.y * s} r={16} fill={C.paper} />
          <circle cx={left + hit.x * s} cy={top + hit.y * s} r={6.5} fill={C.red} />
          <circle cx={left + hit.x * s} cy={top + hit.y * s} r={14} fill="none" stroke={C.red} strokeWidth={2} />
        </>
      )}
    </svg>
  );
}

const face: React.CSSProperties = {
  position: "absolute",
  inset: 0,
  borderRadius: u(28),
  background: C.paper,
  border: `1px solid ${C.line}`,
  backfaceVisibility: "hidden",
  WebkitBackfaceVisibility: "hidden",
  overflow: "hidden",
};

function Front({ d }: { d: DonorCardData }) {
  const chip = chipColors(d.chip.tone);
  const size = groupSize(d.bloodGroup);
  return (
    <>
      <Mark />
      <span
        style={{
          position: "absolute",
          right: u(44),
          top: u(38),
          height: u(44),
          padding: `0 ${u(18)}`,
          gap: u(9),
          borderRadius: u(22),
          background: chip.fill,
          ...type(20, 600, chip.text),
        }}
        className="inline-flex items-center"
      >
        <span aria-hidden style={{ width: u(9), height: u(9), borderRadius: "50%", background: "currentColor" }} />
        {d.chip.label}
      </span>

      <Small x={48} y={132}>
        Blood group
      </Small>
      <span style={{ ...at(42, 160), ...type(size, 700, C.red, -0.03) }}>{groupText(d.bloodGroup)}</span>

      <Small x={400} y={196}>
        Donor ID
      </Small>
      <span style={{ ...at(400, 224), ...type(28, 600, C.ink, 0.02) }}>{d.donorId}</span>
      <Small x={400} y={284}>
        Member since
      </Small>
      <span style={{ ...at(400, 312), ...type(28, 600, C.ink) }}>{d.memberSince ?? "-"}</span>

      <Dots districtId={d.districtId} />

      <span aria-hidden style={{ ...at(48, 396), width: u(CARD_W - 96), height: 1, background: C.line }} />

      <Avatar style={{ ...at(48, 420), width: u(72), height: u(72) }} className="after:border-[#c8d1c9] after:mix-blend-normal dark:after:mix-blend-normal">
        <AvatarImage src={d.image ?? undefined} alt={d.name} className="object-cover" />
        <AvatarFallback style={{ ...type(24, 600, C.ink), background: "#e6ebe3" }}>{initials(d.name)}</AvatarFallback>
      </Avatar>
      <span style={{ ...at(140, 426), ...type(30, 600, C.ink, -0.012), maxWidth: u(540), lineHeight: 1.15 }} className="truncate">
        {d.name}
      </span>
      <span style={{ ...at(140, 465), ...type(21, 400, C.muted), maxWidth: u(540), lineHeight: 1.15 }} className="truncate">
        {d.place || "Location not set"}
      </span>

      <Qr link={d.link} x={712} y={408} size={96} />
    </>
  );
}

function Back({ d }: { d: DonorCardData }) {
  const cols: [string, string, number][] = [
    ["Donations", String(d.donations), 48],
    ["Last donation", d.lastDonation, 250],
    ["Next eligible", d.nextEligible, 500],
  ];
  return (
    <>
      <Mark />
      <span style={{ position: "absolute", right: u(48), top: u(52), ...type(19, 600, C.muted, 0.08), textTransform: "uppercase" }}>Donor card</span>
      <span style={{ ...at(48, 122), ...type(34, 600, C.ink, -0.017) }}>Show this card at the blood bank</span>
      {cols.map(([l, v, x]) => (
        <span key={l}>
          <Small x={x} y={196}>
            {l}
          </Small>
          <span style={{ ...at(x, 224), ...type(28, 600, C.ink, -0.008) }}>{v}</span>
        </span>
      ))}
      <span aria-hidden style={{ ...at(48, 280), width: u(CARD_W - 96), height: 1, background: C.line }} />
      {CARD_NOTES.map((n, i) => (
        <span key={n} style={{ ...at(48, 304 + i * 34), ...type(21, 400, C.muted) }}>
          {n}
        </span>
      ))}
      <span style={{ ...at(48, 446), ...type(19, 400, C.muted) }}>Scan to find donors with this group nearby</span>
      <span style={{ ...at(48, 474), ...type(22, 600, C.ink) }}>{cardHost(d.link)}</span>
      <Qr link={d.link} x={680} y={364} size={128} />
    </>
  );
}

// the donor card: 1.586 like a bank card, the light palette in both themes.
// it leans a few degrees towards the pointer and turns over to show its back
export default function DonorCard({ data, flipped = false, className }: { data: DonorCardData; flipped?: boolean; className?: string }) {
  const reduce = useReducedMotion();
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const spring = { stiffness: 170, damping: 24, mass: 0.6 };
  const rotateX = useSpring(rx, spring);
  const rotateY = useSpring(ry, spring);

  function lean(e: React.PointerEvent<HTMLDivElement>) {
    if (reduce || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    ry.set(px * 9);
    rx.set(-py * 7);
  }
  function rest() {
    rx.set(0);
    ry.set(0);
  }

  return (
    <div
      className={cn("@container w-full", className)}
      style={{ perspective: "1400px" }}
      onPointerMove={lean}
      onPointerLeave={rest}
      role="img"
      aria-label={`Donor card of ${data.name}, blood group ${data.bloodGroup ?? "not set"}, ${data.donorId}, ${flipped ? "back" : "front"} side`}
    >
      <motion.div style={{ rotateX, rotateY, transformStyle: "preserve-3d", aspectRatio: "856 / 540" }} className="relative w-full">
        <motion.div
          initial={false}
          animate={{ rotateY: flipped ? 180 : 0 }}
          transition={reduce ? { duration: 0 } : { duration: 0.55, ease: [0.3, 0.1, 0.2, 1] }}
          style={{ transformStyle: "preserve-3d" }}
          className="absolute inset-0 rounded-[3.27cqw] shadow-[0_1px_2px_rgb(19_34_30/0.08),0_18px_36px_-20px_rgb(19_34_30/0.35)]"
        >
          <div style={face} aria-hidden={flipped}>
            <Front d={data} />
          </div>
          <div style={{ ...face, transform: "rotateY(180deg)" }} aria-hidden={!flipped}>
            <Back d={data} />
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}
