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
  - Districts with open requests glow. Hover one to see the group, the hospital and when blood is needed.
  - A red drop travels from the nearest district to the one you picked.
  - When someone posts a new request while you're on the page, a ripple spreads from that district.
  - Double-click or pinch to zoom into a division. In dark mode it becomes a night map with softly twinkling lights.
- Hero extras: one search bar that drives the map, a live line (critical requests right now, the last donation), donor photos with the donor count, a "Need blood now?" link, and stats that count up as you scroll.
- "Blood needed now": a need level for all 8 groups from the open requests, plus a "Just now" feed of recent activity shown without names.
- "Can I donate?" quiz: five quick questions with a friendly answer. It's a general guide; the blood bank decides.
- Sample stories (clearly marked as placeholders) and an FAQ.
- Motion is turned off for people who ask their system for reduced motion.

## Demo roles

There are three demo accounts, one each for admin, volunteer and donor. The logins are shared with the assignment submission, not in this repo.

## How it works

- Login is Better Auth (email and password) with the MongoDB adapter. New accounts are always active donors. The role can't be sent from the browser.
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

Every variable is explained in `.env.example`. The server must be running too (see the server repo). An admin is made from the database with `npm run make-admin -- <email>` in the server repo.
