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

## Demo roles

There are three demo accounts, one each for admin, volunteer and donor. The logins are shared with the assignment submission, not in this repo.

## How it works

- Login is Better Auth (email and password) with the MongoDB adapter. New accounts are always active donors. The role can't be sent from the browser.
- For the API, the site asks Better Auth for a short JWT and sends it as a Bearer token. The server checks it against the site's public keys and reads the role from the database on every call.
- Avatars go to ImgBB through a small route on this site, so the ImgBB key never reaches the browser.
- District and upazila lists come from the bangladesh-geocode data and are bundled with the site.

## Packages

next, react, typescript, tailwindcss, shadcn/ui (radix-ui), better-auth, @better-auth/mongo-adapter, mongodb, @tanstack/react-query, motion, recharts, sonner, lucide-react, date-fns, jspdf, jspdf-autotable, next-themes.

## Run it locally

```bash
npm install
cp .env.example .env.local
npm run dev
```

Every variable is explained in `.env.example`. The server must be running too (see the server repo). An admin is made from the database with `npm run make-admin -- <email>` in the server repo.
