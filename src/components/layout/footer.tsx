import Link from "next/link";
import { Mail, Phone } from "lucide-react";
import { CONTACT_EMAIL, CONTACT_PHONE, SITE_NAME } from "@/lib/site";
import Logo from "./logo";
import XLogo, { FacebookIcon, LinkedinIcon } from "./x-logo";

const groups = [
  {
    title: "Donate",
    links: [
      { href: "/donation-requests", label: "Donation requests" },
      { href: "/search", label: "Search donors" },
      { href: "/register", label: "Join as a donor" },
      { href: "/eligibility", label: "Who can give blood?" },
    ],
  },
  {
    title: "Account",
    links: [
      { href: "/login", label: "Log in" },
      { href: "/dashboard", label: "Dashboard" },
      { href: "/funding", label: "Funding" },
    ],
  },
];

const legal = [
  { href: "/about", label: "About" },
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
];

const socials = [
  { href: "https://x.com", label: "X", Icon: XLogo },
  { href: "https://facebook.com", label: "Facebook", Icon: FacebookIcon },
  { href: "https://linkedin.com", label: "LinkedIn", Icon: LinkedinIcon },
];

const footLink = "underline-offset-4 hover:text-foreground hover:underline";

export default function Footer() {
  return (
    <footer className="mt-auto border-t bg-card">
      <div className="wrap grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1.2fr]">
        <div className="space-y-4">
          <Logo />
          <p className="max-w-xs text-muted-foreground">
            Blood requests and donors listed by group and area, so the nearest match is found first.
          </p>
          <ul className="flex gap-2">
            {socials.map(({ href, label, Icon }) => (
              <li key={label}>
                <a
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`${SITE_NAME} on ${label}`}
                  className="flex size-10 items-center justify-center rounded-full border text-muted-foreground hover:border-foreground hover:text-foreground"
                >
                  <Icon className="size-4" />
                </a>
              </li>
            ))}
          </ul>
        </div>
        {groups.map((g) => (
          <nav key={g.title} aria-label={g.title} className="space-y-4">
            <h2 className="eyebrow">{g.title}</h2>
            <ul className="space-y-2.5 text-muted-foreground">
              {g.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className={footLink}>
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
        <div className="space-y-4">
          <h2 className="eyebrow">Contact</h2>
          <ul className="space-y-2.5 text-muted-foreground">
            <li>
              <a href={`tel:${CONTACT_PHONE.replace(/[^+\d]/g, "")}`} className={`flex items-center gap-2 ${footLink}`}>
                <Phone className="size-4 shrink-0" aria-hidden /> {CONTACT_PHONE}
              </a>
            </li>
            <li>
              <a href={`mailto:${CONTACT_EMAIL}`} className={`flex items-center gap-2 ${footLink}`}>
                <Mail className="size-4 shrink-0" aria-hidden /> {CONTACT_EMAIL}
              </a>
            </li>
            <li>
              <Link href="/#contact" className={footLink}>
                Send a message
              </Link>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t">
        <div className="wrap flex flex-col gap-1 pt-5 pb-24 text-sm sm:pb-5 sm:pr-24 text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {SITE_NAME}. For a medical emergency, call your local emergency number first.
          </p>
          <nav aria-label="About and legal">
            <ul className="flex flex-wrap gap-x-5 gap-y-1">
              {legal.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className={footLink}>
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </div>
    </footer>
  );
}
