import type { Metadata } from "next";
import Link from "next/link";
import DocPage, { DocList, DocSection, docLink } from "@/components/site/doc-page";
import { SITE_NAME } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy",
  description: `What ${SITE_NAME} stores about you, what other people can see, and what it never does with your details.`,
};

export default function PrivacyPage() {
  return (
    <DocPage
      title="Privacy"
      lead={`What ${SITE_NAME} stores, who can see it and what it is used for. ${SITE_NAME} is a demonstration project, so please do not put sensitive real information into it.`}
    >
      <DocSection title="What is stored">
        <DocList>
          <li>
            <strong className="font-semibold">Your account:</strong> name, email, profile photo, blood group, district and upazila. Your password is
            stored as a hash, never as plain text. A phone number is optional. If you add one, only the person who posted a request and that
            request&apos;s confirmed donors can see it.
          </li>
          <li>
            <strong className="font-semibold">Optional profile details:</strong> a cover photo, the date of your last donation and whether you are
            available to give right now.
          </li>
          <li>
            <strong className="font-semibold">Requests you post:</strong> the recipient&apos;s name, blood group, area, hospital, address, date, time
            and your message, together with your name and email as the requester.
          </li>
          <li>
            <strong className="font-semibold">Requests you take as a donor:</strong> your name and email are added to the request.
          </li>
          <li>
            <strong className="font-semibold">Funding:</strong> the amount, the date and the name and email of your account.
          </li>
          <li>
            <strong className="font-semibold">Contact form:</strong> the name, email and message you send.
          </li>
        </DocList>
      </DocSection>

      <DocSection title="What other people can see">
        <DocList>
          <li>
            <strong className="font-semibold">Donor search, open to everyone:</strong> your photo, name, blood group, district and upazila, whether you
            are available, and the date you can give again if you donated recently. Your email is not shown.
          </li>
          <li>
            <strong className="font-semibold">Open requests, open to everyone:</strong> while a request waits for a donor, the public list shows the
            patient&apos;s name, blood group, hospital, area, date and time. It does not show who posted it, their email, the full address or the
            message.
          </li>
          <li>
            <strong className="font-semibold">Logged in members:</strong> the full page of a request and the funding list with names and amounts but no
            emails. Once a donor confirms, their name and email show only to the person who posted the request, the donors on it, and volunteers
            and admins.
          </li>
          <li>
            <strong className="font-semibold">Volunteers and admins:</strong> volunteers see all requests. Admins also see the list of accounts and the
            messages sent through the contact form.
          </li>
          <li>
            <strong className="font-semibold">The home page:</strong> a few profile photos without names, and a feed of recent activity that never
            names anyone.
          </li>
        </DocList>
      </DocSection>

      <DocSection title="Other services involved">
        <DocList>
          <li>Login is handled inside the app, with accounts kept in its own database. There is no login through another company.</li>
          <li>Photos you upload are kept at an image hosting service, ImgBB, and the site stores the link.</li>
          <li>
            Funding payments go through the SSLCommerz sandbox, a test mode. Your name, email and district are passed to it with the amount. Card
            details are entered on its pages and never reach {SITE_NAME}.
          </li>
          <li>
            Questions typed into the assistant are sent to Google&apos;s Gemini model to write the answer. {SITE_NAME} does not save the conversation;
            it is gone when you close or reload the page.
          </li>
        </DocList>
      </DocSection>

      <DocSection title="What is not done">
        <p>Your details are not sold, rented or shared for advertising. The site has no ads, no analytics scripts and no tracking across other sites.</p>
      </DocSection>

      <DocSection title="Cookies and browser storage">
        <p>
          The only cookies are the ones that keep you logged in. They are set when you log in, last about a week and are removed when you log out.
          Your browser also remembers a few display choices on your own device, such as the light or dark theme. There are no advertising or tracking
          cookies.
        </p>
      </DocSection>

      <DocSection title="Changing or removing your details">
        <p>
          You can edit your profile from the dashboard at any time, except the email. You can edit or delete a request while it is still pending. To
          have your account removed, write through the contact form from the email you registered with.
        </p>
      </DocSection>

      <DocSection title="Contact">
        <p>
          For any question about your details, use the{" "}
          <Link href="/#contact" className={docLink}>
            contact form
          </Link>
          . The rules for using the site are in the{" "}
          <Link href="/terms" className={docLink}>
            terms
          </Link>
          .
        </p>
      </DocSection>
    </DocPage>
  );
}
