// the brand name lives only here, change it once and the whole site follows
export const SITE_NAME = "BloodBridge";
export const SITE_TAGLINE = "Find blood donors near the patient, fast";
export const SITE_URL = (process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000").replace(/\/$/, "");

// contact details come from env on the live site, the fallbacks follow the site name
const slug = SITE_NAME.toLowerCase().replace(/[^a-z0-9]+/g, "");
export const CONTACT_EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL || `support@${slug}.org`;
export const CONTACT_PHONE = process.env.NEXT_PUBLIC_CONTACT_PHONE || "+880 1700-000000";
// set NEXT_PUBLIC_CONTACT_PHONE to a number you actually answer before going live

// funding page goal bar, in BDT per calendar month
export const MONTHLY_FUNDING_GOAL = 50000;

// the maker's profiles, in this order across the site (footer). open in a new tab
export const SOCIAL_LINKS = [
  { key: "github", label: "GitHub", href: "https://github.com/Md-Foisal" },
  { key: "linkedin", label: "LinkedIn", href: "https://www.linkedin.com/in/md-foisal-395848142/" },
  { key: "facebook", label: "Facebook", href: "https://www.facebook.com/foisal7475" },
  { key: "x", label: "X", href: "https://x.com/mffoisal8" },
] as const;
export const BUILT_BY = { name: "MD. FOISAL", href: "https://github.com/Md-Foisal" };
