import type { Metadata } from "next";
import Link from "next/link";
import DocPage, { DocList, DocNote, DocSection, docLink } from "@/components/site/doc-page";
import { SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: "About",
  description: `What ${SITE_NAME} is, who it is for and how a blood request moves from posted to done. A demonstration project, not a medical service.`,
};

export default function AboutPage() {
  return (
    <DocPage
      eyebrow="About"
      title={`About ${SITE_NAME}`}
      lead={`${SITE_NAME} is a place to ask for blood for a patient and to find people nearby who are willing to give it.`}
    >
      <DocNote>
        {SITE_NAME} is a demonstration project made for a developer portfolio. It is not a medical service, a blood bank or an emergency line. In an
        emergency, call your local emergency number or go to the nearest hospital.
      </DocNote>

      <DocSection title="What it does">
        <p>
          When a patient needs blood, the family usually starts by calling everyone they know. {SITE_NAME} puts that search in one place. Requests and
          donors are listed by blood group and area, so the people closest to the hospital are found first.
        </p>
      </DocSection>

      <DocSection title="Who it is for">
        <DocList>
          <li>Anyone who needs blood for a patient and wants to reach donors near the hospital.</li>
          <li>Anyone willing to give blood who wants to be found when their group is needed close to home.</li>
          <li>Volunteers who keep an eye on open requests and help them reach a donor.</li>
        </DocList>
      </DocSection>

      <DocSection title="How it works">
        <DocList ordered>
          <li>
            <strong className="font-semibold">Post a request.</strong> Say which blood group is needed, at which hospital, and on what date and time.
          </li>
          <li>
            <strong className="font-semibold">A donor takes it.</strong> Donors see the open requests, and anyone can{" "}
            <Link href="/search" className={docLink}>
              search donors
            </Link>{" "}
            by group and area. When a donor agrees to help, the request moves to in progress.
          </li>
          <li>
            <strong className="font-semibold">Close it.</strong> After the donation the requester marks the request done, or cancels it if plans change.
          </li>
        </DocList>
      </DocSection>

      <DocSection title="About the data">
        <p>
          The site runs on sample data. Many of the accounts, requests and numbers you see were created to show how the product works. The places come
          from Bangladesh, the dataset this demonstration uses. Nothing in the product depends on that country.
        </p>
        <p>
          How personal details are handled is described on the{" "}
          <Link href="/privacy" className={docLink}>
            privacy page
          </Link>
          , and the rules for using the site are in the{" "}
          <Link href="/terms" className={docLink}>
            terms
          </Link>
          .
        </p>
      </DocSection>

      <DocSection title="Contact">
        <p>
          Questions and corrections are welcome through the{" "}
          <Link href="/#contact" className={docLink}>
            contact form
          </Link>
          .
        </p>
      </DocSection>
    </DocPage>
  );
}
