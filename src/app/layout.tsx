import type { Metadata, Viewport } from "next";
import { Anek_Latin, Geist_Mono } from "next/font/google";
import ThemeProvider from "@/components/layout/theme-provider";
import Providers from "@/components/providers";
import ServiceWorker from "@/components/layout/service-worker";
import { SITE_NAME, SITE_TAGLINE, SITE_URL } from "@/lib/site";
import "./globals.css";

// one family for headings and text, the mono is only for code-like bits
const anek = Anek_Latin({ variable: "--font-sans", subsets: ["latin"], display: "swap" });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${SITE_NAME} | ${SITE_TAGLINE}`, template: `%s | ${SITE_NAME}` },
  description: "Find blood donors by group and location, post a blood request and help a patient in your district.",
  appleWebApp: { capable: true, title: SITE_NAME, statusBarStyle: "default" },
};

// the browser bar takes the page colour, light or dark
export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f1f4ee" },
    { media: "(prefers-color-scheme: dark)", color: "#0e1816" },
  ],
};

const REVEAL_NOW = `try{Object.defineProperty(window,"$RT",{configurable:true,get:function(){},set:function(){}})}catch(e){}`;

// before the first paint: mark <html> if this browser was signed in last time, so the header draws the
// right placeholder while the session is checked (see the navbar)
const SIGNED_IN_HINT = `try{if(localStorage.getItem("signed-in")==="1")document.documentElement.setAttribute("data-signed-in","")}catch(e){}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${anek.variable} ${geistMono.variable} h-full antialiased`} suppressHydrationWarning>
      <head>
        {/* react holds streamed content back until 300 ms after the loading skeleton was painted.
            the skeleton still shows while data loads; this only lets the page appear the moment it arrives */}
        <script dangerouslySetInnerHTML={{ __html: REVEAL_NOW }} />
        <script dangerouslySetInnerHTML={{ __html: SIGNED_IN_HINT }} />
      </head>
      <body className="min-h-full flex flex-col">
        <ThemeProvider>
          <Providers>{children}</Providers>
          <ServiceWorker />
        </ThemeProvider>
      </body>
    </html>
  );
}
