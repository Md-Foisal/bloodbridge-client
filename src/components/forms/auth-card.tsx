import Link from "next/link";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";

interface Props {
  title: string;
  description: string;
  children: React.ReactNode;
  footer: { text: string; href: string; link: string };
  wide?: boolean;
}

export default function AuthCard({ title, description, children, footer, wide }: Props) {
  return (
    <section className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-12">
      <Card className={wide ? "w-full max-w-2xl" : "w-full max-w-md"}>
        <CardHeader>
          <CardTitle className="text-2xl">{title}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </CardHeader>
        <CardContent>{children}</CardContent>
        <CardFooter className="justify-center text-sm text-muted-foreground">
          {footer.text}&nbsp;
          <Link href={footer.href} className="font-medium text-primary underline-offset-4 hover:underline">
            {footer.link}
          </Link>
        </CardFooter>
      </Card>
    </section>
  );
}
