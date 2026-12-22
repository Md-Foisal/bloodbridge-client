import Link from "next/link";
import { LogoMark } from "@/components/layout/logo";

interface Props {
  title: string;
  description: string;
  children: React.ReactNode;
  footer: { text: string; href: string; link: string };
  wide?: boolean;
}

export default function AuthCard({ title, description, children, footer, wide }: Props) {
  return (
    <section className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-12 sm:py-16">
      <div className={wide ? "w-full max-w-2xl" : "w-full max-w-[27rem]"}>
        <div className="overflow-hidden rounded-xl border bg-card">
          <div className="px-6 pt-7 sm:px-8 sm:pt-8">
            <LogoMark className="size-8" />
            <h1 className="mt-5 text-[1.75rem] leading-tight font-semibold tracking-tight">{title}</h1>
            <p className="mt-2 leading-normal text-muted-foreground">{description}</p>
          </div>
          <div className="px-6 py-7 sm:px-8">{children}</div>
          <p className="border-t bg-muted/40 px-6 py-4 text-center text-[0.9375rem] text-muted-foreground sm:px-8">
            {footer.text}{" "}
            <Link href={footer.href} className="font-semibold text-foreground underline underline-offset-4 hover:text-primary">
              {footer.link}
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}
