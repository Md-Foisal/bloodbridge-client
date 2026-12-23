import ChatWidget from "@/components/chat/chat-widget";
import ClosingCall from "./closing-call";
import Footer from "./footer";
import Navbar from "./navbar";

export default function SiteShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-foreground focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-background"
      >
        Skip to content
      </a>
      <Navbar />
      <main id="main" className="flex-1">
        {children}
      </main>
      <ClosingCall />
      <Footer />
      <ChatWidget />
    </>
  );
}
