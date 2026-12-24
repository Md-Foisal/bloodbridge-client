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
  icons: { apple: "/icons/apple-touch-icon.png" },
  appleWebApp: { capable: true, title: SITE_NAME, statusBarStyle: "default" },
};

// the browser bar takes the page colour, light or dark
export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f1f4ee" },
    { media: "(prefers-color-scheme: dark)", color: "#0e1816" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${anek.variable} ${geistMono.variable} h-full antialiased`} suppressHydrationWarning>
      <body className="min-h-full flex flex-col">
        <ThemeProvider>
          <Providers>{children}</Providers>
          <ServiceWorker />
        </ThemeProvider>
      </body>
    </html>
  );
}
