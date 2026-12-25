# BloodBridge

BloodBridge helps a patient's family find a blood donor nearby. They post a request with the hospital, the date and the blood group, and donors in the same district see it and say "I'll come". Volunteers and admins keep an eye on every request so nobody is left waiting.

This repo is the website (Next.js). The API is a separate Express app.

- **Demo video:** https://youtu.be/vxqs34ngfAM
- **Live site:** https://joinbloodbridge.vercel.app
- **Live API:** https://bloodbridge-api.vercel.app
- **Server repo:** https://github.com/Md-Foisal/bloodbridge-server

## What you can do

- **Anyone:** browse open requests by blood group and district, search donors by group, district and upazila (PDF download), and register.
- **AI assistant:** ask general questions about eligibility, preparation, donating and aftercare. It reminds you to see a doctor for personal advice.
- **Donors:** press Donate on a request, create and manage their own requests, and edit their profile (the email never changes).
- **Volunteers:** a dashboard with request charts, and all requests with a status change.
- **Admins:** platform totals and charts, all users (block, unblock, make volunteer or admin), full control of requests, the message inbox and story approval.
- **Funding:** give through SSLCommerz and see every fund in a table.
- **Home map:** red where a request is open, green where a donor was found in the last 48 hours.
- **Requests:** urgency, a countdown to the donation time, a share link and a printable poster.
- **Profile:** a donor card with a QR code and a countdown to the next eligible date.
- **Notifications** when someone donates to your request, a request closes or your role changes.
- **Contact form** with an admin message inbox, and a **report** button on requests.
- **Stories:** donors, families and volunteers write them; an admin approves them before they show on the home page.
- **Donation certificate** for a finished donation.
- **Email alerts:** matching donors hear about a new request, and the requester hears when someone presses Donate.
- **Installable app** with an offline page.
- **Accessible:** built to respect reduced motion.

A blocked user can still log in with email and password and look around, but can't create requests or make other changes.

**Donating safely and after**
- Donate warns you when your 90-day rest is not over or your blood group doesn't match, and says why.
- A confirmed donor can withdraw with "I can't make it", and the requester is told.
- Requests can ask for 1 to 4 units; several donors can confirm until it is filled.
- The requester confirms the donation and can leave a short thank-you note.
- An optional phone number, shown only to the requester and that request's confirmed donors.
- "Include compatible groups" and real paging in donor search, and "Open in Maps" on a request.
- A daily email tells donors when they can give again.

## Optional tasks (all three done)

- **Animation:** page and component animations with Motion (Framer Motion, the `motion` package).
- **PDF download:** donor search results download as a PDF.
- **Charts:** daily, weekly and monthly donation requests on the admin and volunteer dashboard.

## Can I donate?

A short check on the home page, for anyone wondering if they can give today. It's a general guide; the blood bank always decides.

- **Five quick questions**: age, weight, last donation, how you feel today, and recent tattoos or piercings. Answer with the buttons or the Y and N keys, and go Back to change an answer.
- **A clear result**: yes or not yet, with the reason for each answer that matters and when you can try again (for example, once 90 days have passed since your last donation).
- **Who can I give to?**: a second tab. Pick your blood group to see who your red cells can help, from the standard compatibility table.
- **Join as a donor**: the button carries your blood group to sign-up, so it's already picked there.
- **Three short facts beside it**: how long it takes, what your blood is split into, and the 90 days between donations.

## Demo roles

There are three demo accounts (admin, volunteer and donor). Their logins are shared privately, not in this repo.

## Tech stack

Next.js (App Router), TypeScript, Tailwind CSS, shadcn/ui, Better Auth with the MongoDB adapter, TanStack Query, Motion, Recharts. API: Express, TypeScript, MongoDB, JWT role checks. Payments: SSLCommerz (sandbox). Chatbot: Google Gemini.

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

next, react, react-dom, typescript, tailwindcss, @tailwindcss/turbopack, tw-animate-css, shadcn/ui (radix-ui, class-variance-authority, cn), better-auth, @better-auth/mongo-adapter, mongodb, @tanstack/react-query, motion, recharts, sonner, lucide-react, date-fns, jspdf, jspdf-autotable, next-themes, qrcode, cmdk, server-only.

## Run it locally

```bash
npm install
cp .env.example .env.local
npm run dev
```

Every variable is explained in `.env.example`.

- **Required:** `NEXT_PUBLIC_APP_URL`, `NEXT_PUBLIC_API_URL`, `BETTER_AUTH_URL`, `BETTER_AUTH_SECRET`, `MONGODB_URI`, `DB_NAME`, `IMGBB_API_KEY`.
- **Optional:** `NEXT_PUBLIC_CONTACT_EMAIL`, `NEXT_PUBLIC_CONTACT_PHONE`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `FACEBOOK_CLIENT_ID`, `FACEBOOK_CLIENT_SECRET`.

The daily eligibility email runs on the server and needs `CRON_SECRET` there (see the server repo).

### Google and Facebook login

Add the keys (`GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `FACEBOOK_CLIENT_ID`, `FACEBOOK_CLIENT_SECRET`) and register these callback URLs with each provider. Without the keys the buttons stay hidden.

| Provider | Callback URL (live) | Callback URL (local) |
| --- | --- | --- |
| Google | `https://joinbloodbridge.vercel.app/api/auth/callback/google` | `http://localhost:3000/api/auth/callback/google` |
| Facebook | `https://joinbloodbridge.vercel.app/api/auth/callback/facebook` | `http://localhost:3000/api/auth/callback/facebook` |

For Google, also add the site address under Authorized JavaScript origins. For Facebook, add it under App Domains and ask for the `email` permission. The server must be running too (see the server repo). An admin is made from the database with `npm run make-admin -- <email>` in the server repo.
