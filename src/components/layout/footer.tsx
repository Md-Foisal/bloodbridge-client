import Link from "next/link";
import { Mail, Phone } from "lucide-react";
import { BUILT_BY, CONTACT_EMAIL, CONTACT_PHONE, SITE_NAME, SOCIAL_LINKS } from "@/lib/site";
import { BackToTop, FooterLive } from "./footer-live";
import Logo from "./logo";
import XLogo, { FacebookIcon, GithubIcon, LinkedinIcon } from "./x-logo";

const groups = [
  {
    title: "Donate",
    links: [
      { href: "/donation-requests", label: "Donation requests" },
      { href: "/search", label: "Search donors" },
      { href: "/register", label: "Join as a donor" },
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
  {
    title: "About",
    links: [
      { href: "/about", label: `About ${SITE_NAME}` },
      { href: "/eligibility", label: "Who can give blood?" },
      { href: "/privacy", label: "Privacy" },
      { href: "/terms", label: "Terms" },
    ],
  },
];

const ICONS = { github: GithubIcon, linkedin: LinkedinIcon, facebook: FacebookIcon, x: XLogo };
const socials = SOCIAL_LINKS.map((s) => ({ ...s, Icon: ICONS[s.key] }));

const footLink = "underline-offset-4 hover:text-foreground hover:underline";

export default function Footer() {
  return (
    <footer className="mt-auto border-t bg-card">
      {/* phones: brand and socials on top, then the link groups two by two (Donate | Account, About | Contact) */}
      <div className="wrap grid grid-cols-2 gap-x-6 gap-y-10 py-14 lg:grid-cols-4 xl:grid-cols-[1.5fr_1fr_1fr_1fr_1.25fr] xl:gap-8">
        <div className="col-span-2 space-y-4 lg:col-span-4 xl:col-span-1">
          <Logo />
          <p className="max-w-xs text-muted-foreground">
            Blood requests and donors listed by blood group and area. Exact group matches show first.
          </p>
          <ul className="flex gap-2">
            {socials.map(({ href, label, Icon }) => (
              <li key={label}>
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${label} profile`}
                  className="flex size-10 items-center justify-center rounded-full border text-muted-foreground hover:border-foreground hover:text-foreground"
                >
                  <Icon className="size-4" />
                </a>
              </li>
            ))}
          </ul>
        </div>
        {groups.map((g) => (
          <nav key={g.title} aria-label={g.title} className="min-w-0 space-y-4">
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
        <div className="min-w-0 space-y-4">
          <h2 className="eyebrow">Contact</h2>
          <ul className="space-y-2.5 text-muted-foreground">
            <li>
              <a href={`tel:${CONTACT_PHONE.replace(/[^+\d]/g, "")}`} className={`flex items-center gap-2 ${footLink}`}>
                <Phone className="size-4 shrink-0" aria-hidden /> {CONTACT_PHONE}
              </a>
            </li>
            <li>
              <a href={`mailto:${CONTACT_EMAIL}`} className={`flex items-center gap-2 ${footLink}`}>
                <Mail className="size-4 shrink-0" aria-hidden /> <span className="min-w-0">
                  {/* a narrow column breaks the address after the @, not in the middle of a word */}
                  {CONTACT_EMAIL.split("@")[0]}@<wbr />
                  {CONTACT_EMAIL.split("@")[1]}
                </span>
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
        <div className="wrap grid gap-3 pt-5 pb-24 text-sm text-muted-foreground sm:pr-24 sm:pb-5 lg:grid-cols-[auto_1fr_auto] lg:items-center lg:gap-8">
          <p>
            © {new Date().getFullYear()} {SITE_NAME} <span aria-hidden>·</span> Built by{" "}
            <a href={BUILT_BY.href} target="_blank" rel="noopener noreferrer" className="font-semibold text-foreground underline-offset-4 hover:underline">
              {BUILT_BY.name}
            </a>
          </p>
          <FooterLive />
          <BackToTop />
          <p className="lg:col-span-3">For a medical emergency, call your local emergency number first.</p>
        </div>
      </div>
    </footer>
  );
}
