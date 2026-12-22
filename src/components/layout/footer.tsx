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
    ],
  },
  {
    title: "Account",
    links: [
      { href: "/login", label: "Login" },
      { href: "/dashboard", label: "Dashboard" },
      { href: "/funding", label: "Funding" },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="mt-auto border-t bg-muted/40">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-4">
        <div className="space-y-3 md:col-span-2">
          <Logo />
          <p className="max-w-sm text-sm text-muted-foreground">
            Connecting people who need blood with donors nearby, in every district of Bangladesh.
          </p>
          <div className="flex gap-3 text-muted-foreground">
            <a href="https://x.com" target="_blank" rel="noreferrer" aria-label="X" className="hover:text-foreground">
              <XLogo className="size-5" />
            </a>
            <a href="https://facebook.com" target="_blank" rel="noreferrer" aria-label="Facebook" className="hover:text-foreground">
              <FacebookIcon className="size-5" />
            </a>
            <a href="https://linkedin.com" target="_blank" rel="noreferrer" aria-label="LinkedIn" className="hover:text-foreground">
              <LinkedinIcon className="size-5" />
            </a>
          </div>
        </div>
        {groups.map((g) => (
          <div key={g.title} className="space-y-3">
            <p className="text-sm font-semibold">{g.title}</p>
            <ul className="space-y-2 text-sm text-muted-foreground">
              {g.links.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="hover:text-foreground">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-5 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>
            © {new Date().getFullYear()} {SITE_NAME}. All rights reserved.
          </p>
          <div className="flex gap-4">
            <a href={`tel:${CONTACT_PHONE.replace(/[^+\d]/g, "")}`} className="flex items-center gap-1.5 hover:text-foreground">
              <Phone className="size-4" /> {CONTACT_PHONE}
            </a>
            <a href={`mailto:${CONTACT_EMAIL}`} className="flex items-center gap-1.5 hover:text-foreground">
              <Mail className="size-4" /> {CONTACT_EMAIL}
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
