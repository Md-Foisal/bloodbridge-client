import ChatWidget from "@/components/chat/chat-widget";
import Footer from "./footer";
import Navbar from "./navbar";

export default function SiteShell({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
      <ChatWidget />
    </>
  );
}
