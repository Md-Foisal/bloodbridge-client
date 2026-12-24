# BloodBridge

BloodBridge helps a patient's family find a blood donor nearby. They post a request with the hospital, the date and the blood group, and donors in the same district see it and say "I'll come". Volunteers and admins keep an eye on every request so nobody is left waiting.

This repo is the website (Next.js). The API is a separate Express app.

- **Live site:** https://joinbloodbridge.vercel.app
- **Live API:** https://bloodbridge-api.vercel.app
- **Server repo:** https://github.com/Md-Foisal/bloodbridge-server

## What you can do

**Without an account**
- See every request that still needs a donor, filter by blood group and district.
- Search donors by blood group, district and upazila, and download the list as a PDF.
- Ask the chat assistant general questions about giving blood.
- Register with your name, email, photo, blood group, district, upazila and a password.

**As a donor**
- Open a request and press Donate. The request moves to "in progress" and the requester sees your name and email.
- Create a request (requester name and email are filled in for you and can't be changed).
- Your dashboard shows your 3 newest requests. Mark them done or canceled while they are in progress, edit, delete (with a confirm step) or view them.
- My Donation Requests lists all of them with a status filter and pages.
- Profile page: read only until you press Edit, then Save. Your email never changes.
- Give money to the platform through SSLCommerz and see every fund in a table.

**As a volunteer**
- Dashboard with totals and daily, weekly and monthly request charts.
- See all requests with a filter and change their status. Nothing else.

**As an admin**
- The same dashboard as volunteers.
- All users: filter by status or role, search, and block, unblock, make volunteer or make admin from a 3 dot menu.
- All requests with full control.

A blocked user can still log in and look around, but can't create requests. A reload on any private page keeps you logged in.

**Extras beyond the brief**
- Fast pages: Lighthouse on desktop gives 100 for accessibility, best practices and SEO. The requests list renders on the server, so its title shows on a phone before any script loads.
- Donor card on the profile: blood group, donor ID, member since, district map and a QR code. It tilts, flips and downloads as a PNG.
- Next eligible date: whole blood needs 90 days between donations, so the profile shows a countdown ring and can add a reminder to Google Calendar or as an .ics file. Donor search puts people who can give now first.
- "Available to donate" switch. Donors who switch it off still show in search, just last.
- Donation history, impact numbers, six badges you earn by donating, a blood group compatibility grid and a profile strength meter.
- Urgency on every request (critical, urgent, normal) with a live countdown to the donation time. Critical ones come first.
- Notification bell: you hear about it when someone donates to your request, when a request is closed, or when an admin changes your role.
- Share a request by link, WhatsApp, Facebook or X, or download a poster with a QR code to print.
- Ctrl/Cmd + K jumps to any dashboard page, and the funding page shows progress toward a monthly goal.
- The profile opens like a social profile: a cover banner (upload your own or keep the default), a large photo with a blood group badge, your name, area and a short stat line.
- A live map of Bangladesh in the hero, drawn from real district boundaries:
  - On a first visit the outline draws itself, the land rises and the open requests light up one by one.
  - Hover a district and it lifts; click it to pick it. The search and the nearest-districts panel follow.
  - Pick a blood group and the districts shade by how many donors of that group live there.
  - Red where a request is open now, green where a donor was found in the last 48 hours (from the public `/api/stats/helped`). If a district is both, red wins. Hover a red one to see the group, the hospital and when blood is needed.
  - A red drop travels from the nearest district to the one you picked.
  - When someone posts a new request while you're on the page, a ripple spreads from that district.
  - Double-click or pinch to zoom into a division. In dark mode it becomes a night map with softly twinkling lights.
- Hero extras: one search bar that drives the map, a live line (critical requests right now, the last donation), donor photos with the donor count, a "Need blood now?" link, and stats that count up as you scroll.
- Stats band under the hero, read as a story: donors → requests → donations → districts reached.
  - Each number has a small 6-month line, a "+N this month" note and, when it went up, a comparison with last month. Switch between 7 days, 6 months and all time.
  - Tap a number for a breakdown (requests by status, donors by blood group). Each step links to the matching page or section.
  - On the minute refresh a changed number rolls to its new value. A tiny map shows which districts have donors, a bar shows the next milestone, and "Share impact" makes a picture of the numbers to download or share.
- "Blood needed now": a card for each of the 8 groups, marked Short, Tight or Covered by comparing open requests with donors ready to give today.
  - Each card shows the change since yesterday and who can give to that group, and has an "I can help" button. Logged out, it opens sign-up with your group already picked.
  - Beside it, a "Just now" feed of new requests and donations, without names, that updates by itself.
- Open requests on the home page and the full requests page refresh every minute and when you come back to the tab. Cards leave and arrive smoothly, without the page jumping.
  - One red per card. The left edge and the dot follow urgency. Times read "Today, 6:30 PM" or "Tomorrow, 4:00 PM", and each card has a small map with the district marked.
  - The requests page keeps its filters, sort and page in the address. It shows a "30 open · 4 critical" strip and splits critical requests from the rest.
- "How a request moves": a sample request travels Pending → In progress → Done as you scroll (it plays by itself on phones).
  - A "Family / Donor / Everyone" switch shows what each person sees at every step, written from the app's real rules, including the cancel branch.
  - Under each step there's a real timing from the database, like "Usually 6 h to find a donor". It's hidden when there's too little data.
- Stories: Donor, Family and Volunteer tabs with arrows. Each shows the story's path through the app and a button that fits it. It moves on by itself and picks up again 15 seconds after you stop clicking. The stories are clearly marked as samples.
- FAQ in two groups (giving blood, privacy and requests) with live search and links to the right place. Every answer has its own link you can copy, and "Still unsure? Write to us" starts a message in the contact form.
- Contact: pick a topic, see a short "Need blood right now?" shortcut to posting a request, and copy the phone or email in one tap. Your draft is kept while you browse, Ctrl/Cmd + Enter sends, and you get a clear thank-you.
- Admin inbox at Dashboard → Messages: filter new and handled messages, open one to read it, reply by email or mark it handled. The sidebar shows how many are new.
- Dashboard: the overview shows the last numbers at once while fresh ones load. Volunteers get a work queue. Tables turn into cards on phones.
- Dashboard headers have live count chips that also work as filters, and one main action per page. The overview says what needs you, like "2 requests need your confirmation".
- Hero map tour: the view jumps between far districts and the drop flies from the nearest matching donor's district to the patient's district. A "Now: …" caption says where the donor comes from ("donor from X") and has a pause button.
- The demo data keeps the map calm: about 8 open requests and 5 recently helped districts at a time, with donors and past requests spread over all 64 districts.
- Profile, donor card, login and register, the 404 page and the dashboard coverage maps all use the same soft land style. Red only shows where blood is needed now.
- Feedback: one message per action. A short toast confirms saves, deletes, a new cover or photo and the availability switch. Form mistakes show under the field, errors are written for people (no raw server text), and toasts are small calm cards.
- Footer: real social links, a closing call to join, a live "donors ready · open requests" line, who built it, and a back to top link.
- New logo: a blood drop with a suspension bridge cut out of it.
- Donor search can start from your location and suggests nearby districts.
- About, privacy, terms and eligibility pages.
- Motion is turned off for people who ask their system for reduced motion.
- Continue with Google or Facebook on login and register (shown only when their keys are set). The same email lands on the same account. A first social sign-in asks for the blood group, district and upazila before anything else opens. Blocked accounts can't come in this way either.
- Install it like an app: a manifest with the logo icons, a service worker for the app shell and static files, and an offline page that offers the last public page you opened. "Install app" sits in the user menu when the browser allows it, with no popup.
- Share a request: the link opens a public card at `/r/:id` with only the blood group, hospital, place, date and urgency (no names or contacts), and chat apps show a preview image of it.
- A thank-you certificate to download for each finished donation in your donation history.
- A pending request whose date has passed shows "Date passed" with an "Update date" action, and leaves the public list and the map until the date changes.
- "Email me about nearby requests" on the profile, on by default.

## Can I donate?

A short check on the home page, for anyone wondering if they can give today. It's a general guide; the blood bank always decides.

- **Five quick questions**: age, weight, last donation, how you feel today, and recent tattoos or piercings. Answer with the buttons or the Y and N keys, and go Back to change an answer.
- **A clear result**: yes or not yet, with the reason for each answer that matters and when you can try again (for example, once 90 days have passed since your last donation).
- **Who can I give to?**: a second tab. Pick your blood group to see who your red cells can help, from the standard compatibility table.
- **Join as a donor**: the button carries your blood group to sign-up, so it's already picked there.
- **Three facts beside it**: about 10 minutes to give, one donation helps up to 3 people, and 90 days between donations.

## Demo roles

There are three demo accounts, one each for admin, volunteer and donor. The logins are shared with the assignment submission, not in this repo.

## How it works

- Login is Better Auth (email and password, plus Google and Facebook when their keys are set) with the MongoDB adapter. New accounts are always active donors. The role can't be sent from the browser.
- For the API, the site asks Better Auth for a short JWT and sends it as a Bearer token. The server checks it against the site's public keys and reads the role from the database on every call.
- Avatars go to ImgBB through a small route on this site, so the ImgBB key never reaches the browser.
- District and upazila lists come from the bangladesh-geocode data and are bundled with the site.

## Map data

- Country outline and rivers: Natural Earth, 1:10m (public domain). Made with Natural Earth.
- District boundaries: Bangladesh Bureau of Statistics (BBS) and OCHA ROAP, via geoBoundaries (CC BY 3.0 IGO). Simplified.
  Runfola, D. et al. (2020) geoBoundaries: A global database of political administrative boundaries. PLoS ONE 15(4): e0231866. https://doi.org/10.1371/journal.pone.0231866
- Upazila points (where a request glows inside its district): centroids worked out from the upazila boundaries of the same source, geoBoundaries gbOpen BGD ADM3, Bangladesh Bureau of Statistics (BBS) and OCHA ROAP (CC BY 3.0 IGO). Only one point per upazila is stored, in `src/components/home/map/bd-upazilas.ts`, loaded with the district shapes.
- The shapes are simplified and stored in `src/components/home/map/bd-geo.ts`. The home page map draws them as one soft raised shape. District shapes for hover, zoom and the donor colours are in `src/components/home/map/bd-districts.ts`, loaded after the page is idle.

## Packages

next, react, typescript, tailwindcss, shadcn/ui (radix-ui), better-auth, @better-auth/mongo-adapter, mongodb, @tanstack/react-query, motion, recharts, sonner, lucide-react, date-fns, jspdf, jspdf-autotable, next-themes, qrcode, cmdk.

## Run it locally

```bash
npm install
cp .env.example .env.local
npm run dev
```

Every variable is explained in `.env.example`.

### Google and Facebook login

Add the keys (`GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `FACEBOOK_CLIENT_ID`, `FACEBOOK_CLIENT_SECRET`) and register these callback URLs with each provider. Without the keys the buttons stay hidden.

| Provider | Callback URL (live) | Callback URL (local) |
| --- | --- | --- |
| Google | `https://joinbloodbridge.vercel.app/api/auth/callback/google` | `http://localhost:3000/api/auth/callback/google` |
| Facebook | `https://joinbloodbridge.vercel.app/api/auth/callback/facebook` | `http://localhost:3000/api/auth/callback/facebook` |

For Google, also add the site address under Authorized JavaScript origins. For Facebook, add it under App Domains and ask for the `email` permission. The server must be running too (see the server repo). An admin is made from the database with `npm run make-admin -- <email>` in the server repo.
