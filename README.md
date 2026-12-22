# BloodBridge (client)

A blood donation platform for Bangladesh. People who need blood post a request with the hospital, date and blood group, and donors from the same district can find it and confirm they will come. Admins and volunteers keep the requests moving, and anyone can support the platform with a small fund.

**Live site:** _coming soon_
**Server repo:** _coming soon_

## Key features

- Register with name, email, avatar (uploaded to ImgBB), blood group, district and upazila. Every new account is an active donor.
- Login with email and password (Better Auth). A logged in user stays on a private page after a reload.
- Public list of pending donation requests with blood group and district filters and pagination.
- Private request details page with a Donate button. Confirming moves the request from pending to in progress and saves the donor's name and email.
- Donor search by blood group, district and upazila, with a PDF download of the results.
- Funding page with all funds in a table and a Give Fund button that pays through SSLCommerz.
- Dashboard with a sidebar (no top navbar), full width and a sheet menu on phones.
  - Donor: welcome message, 3 most recent requests with done / cancel / edit / delete / view, my requests with status filter and pagination, create and edit request.
  - Admin: stat cards (donors, funding, requests), daily / weekly / monthly request chart, all users with block / unblock / make volunteer / make admin in a 3 dot menu, all requests with full control.
  - Volunteer: same stats, all requests where only the status can be changed.
  - Profile for everyone: read only form, Edit turns it on, Save turns it off again. Email can't be changed.
- Blocked users can still log in and see their data, but can't create requests.
- Blood donation assistant chatbot (answers come from the server, general information only).
- JWT on every private API call: the app gets a short lived token from Better Auth and the Express server checks it with the public keys and reads the role from the database.
- Loading skeletons, empty states, toasts for every action, confirm dialogs before delete and role changes, a custom 404 and error pages.

## Tech and packages

Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, shadcn/ui (Radix), better-auth with @better-auth/mongo-adapter and the jwt plugin, mongodb, @tanstack/react-query, motion, recharts, sonner, lucide-react, date-fns, jspdf and jspdf-autotable.

## Run it locally

```bash
npm install
cp .env.example .env.local   # fill in the values
npm run dev
```

| Variable | What it is |
| --- | --- |
| `NEXT_PUBLIC_APP_URL` | this app's url |
| `NEXT_PUBLIC_API_URL` | the Express server's url |
| `BETTER_AUTH_URL` | same as the app url |
| `BETTER_AUTH_SECRET` | a long random string |
| `MONGODB_URI` / `DB_NAME` | the same database the server uses |
| `IMGBB_API_KEY` | ImgBB key for avatar uploads (used on the server side only) |

Admins are made from the database (`npm run make-admin -- <email>` in the server repo).
