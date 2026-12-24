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

**More features**
- A live map of Bangladesh on the home page: red where a request is open, green where a donor was found in the last 48 hours, and a short tour from the donor's district to the patient's.
- Stats under the hero with 7 day, 6 month and all time ranges, and a "Blood needed now" card for each blood group.
- Open requests refresh every minute, with urgency (critical, urgent, normal) and a countdown to the donation time.
- Donor card on the profile with a QR code, downloadable as a PNG, and a countdown to the next eligible date.
- Notifications when someone donates to your request, a request closes or your role changes.
- Share a request by link or as a printable poster; the link opens a public card without names or contacts.
- FAQ with search, a contact form with topics, and an admin inbox for the messages.
- Continue with Google or Facebook, and install the site like an app with an offline page.
- Ctrl/Cmd + K to jump to any dashboard page; tables turn into cards on phones.
- Reduced motion is respected everywhere, and Lighthouse gives 100 for accessibility, best practices and SEO on desktop.

**New this round**
- Donate checks: the 90 day rest and blood group compatibility are checked before you can donate, with the reason shown.
- "I can't make it": the confirmed donor can step back, and the request returns to pending.
- The requester confirms the donation and can leave a short thank-you note.
- Requests can ask for 1 to 4 units, and several donors can confirm until it is filled.
- An optional phone number, shown only to the requester and the confirmed donor.
- "Include compatible groups" in donor search, and real paging there.
- A "You can donate again" email when your 90 days are over.
- "Open in Maps" on the request details page.

## Can I donate?

A short check on the home page, for anyone wondering if they can give today. It's a general guide; the blood bank always decides.

- **Five quick questions**: age, weight, last donation, how you feel today, and recent tattoos or piercings. Answer with the buttons or the Y and N keys, and go Back to change an answer.
- **A clear result**: yes or not yet, with the reason for each answer that matters and when you can try again (for example, once 90 days have passed since your last donation).
- **Who can I give to?**: a second tab. Pick your blood group to see who your red cells can help, from the standard compatibility table.
- **Join as a donor**: the button carries your blood group to sign-up, so it's already picked there.
- **Three short facts beside it**: how long it takes, what your blood is split into, and the 90 days between donations.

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
