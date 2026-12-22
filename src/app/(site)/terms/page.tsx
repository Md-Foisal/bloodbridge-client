import type { Metadata } from "next";
import Link from "next/link";
import DocPage, { DocList, DocSection, docLink } from "@/components/site/doc-page";
import { SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: "Terms",
  description: `The short, plain rules for using ${SITE_NAME}, a demonstration project for finding blood donors.`,
};

export default function TermsPage() {
  return (
    <DocPage eyebrow="Terms" title="Terms of use" lead={`The plain rules for using ${SITE_NAME}. By creating an account or posting a request you agree to them.`}>
      <DocSection title="A demonstration service">
        <p>
          {SITE_NAME} is a demonstration project made for a developer portfolio. It is offered as it is, without any guarantee that it stays online,
          and its data may be reset at any time. Do not rely on it as your only way to find blood.
        </p>
      </DocSection>

      <DocSection title="Not medical advice">
        <p>
          Nothing on the site, including the compatibility chart, the eligibility guidance and the assistant, is medical advice. Whether someone can
          give or receive blood is decided by the hospital or blood service, which tests and cross-matches every donation. In an emergency, call your
          local emergency number first.
        </p>
      </DocSection>

      <DocSection title="Your account">
        <DocList>
          <li>Give accurate details, above all your blood group and your area. Other people act on them.</li>
          <li>Keep your password to yourself. What is done from your account is your responsibility.</li>
          <li>Keep your availability and last donation date up to date, so nobody calls on you when you cannot give.</li>
        </DocList>
      </DocSection>

      <DocSection title="Requests and donations">
        <DocList>
          <li>Post a request only for a real patient, with the correct hospital, date and time.</li>
          <li>There is no guarantee that a donor will be found, or that a donor who takes a request will arrive.</li>
          <li>Giving blood here is voluntary and unpaid. Do not ask for or offer money for blood.</li>
          <li>Close your request when it is done or no longer needed, so donors do not travel for nothing.</li>
          <li>Use the details you find here only to arrange a donation.</li>
        </DocList>
      </DocSection>

      <DocSection title="Misuse">
        <p>
          False requests, harassment, spam or collecting other people&apos;s details are not allowed. An admin can block an account that does any of
          these. A blocked account can still log in and read, but cannot post requests or take them.
        </p>
      </DocSection>

      <DocSection title="Funding">
        <p>
          The funding page runs on the SSLCommerz sandbox, a test mode. Payments there are demonstrations: use the test details the payment page
          offers, and no real money is moved.
        </p>
      </DocSection>

      <DocSection title="Changes and contact">
        <p>
          These terms may change as the project changes; the date at the top shows the latest version. How your details are handled is on the{" "}
          <Link href="/privacy" className={docLink}>
            privacy page
          </Link>
          . Questions go through the{" "}
          <Link href="/#contact" className={docLink}>
            contact form
          </Link>
          .
        </p>
      </DocSection>
    </DocPage>
  );
}
