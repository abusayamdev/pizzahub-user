# PizzaHub Client

PizzaHub is a pizza ordering & delivery platform. Customers discover local
pizza shops, browse approved menus and place orders; vendors (restaurants)
manage their menu, orders and subscription; admins manage users, approve
menu items and monitor transactions.

- **Live site:** https://pizzahub-sage.vercel.app
- **Client repository:** https://github.com/abusayamdev/pizzahub-user
- **Server repository:** https://github.com/abusayamdev/pizzahub-server

## Important Features

- Public home with hero, featured items (live from the database), pizza
  categories, "Why Choose PizzaHub?" and "How PizzaHub Works" sections with
  Framer Motion scroll animations
- Browse Menu with search, category & location filters, price sorting,
  loading skeletons and empty states
- Item details with vendor info, Premium badge, reviews & ratings
  (customers can rate/review), favorites, and an order form
  (delivery date/address/message) — guests are redirected to sign in
- Better Auth sign-in/sign-up (email + password, optional Google), role-based
  redirects, and a session-aware navbar (updates immediately on auth change,
  dark-mode toggle included)
- Separate role-guarded dashboards (server-side layout guards):
  - **Vendor:** overview stats + chart, menu CRUD with ImgBB image upload,
    incoming orders (accept/reject), Premium subscription (Stripe Checkout)
  - **Customer:** overview stats, my orders (cancel pending), favorites,
    profile settings
  - **Admin:** platform statistics, user management (search/filter/block/
    unblock/role), menu approvals (approve/reject/delete with reason),
    read-only transactions
- Toast notifications (Sonner) instead of browser alerts, custom 404 page,
  unauthorized page, loading states throughout
- Pizza theme: warm reds, oranges and cream; fully responsive

## Technology Stack (npm packages)

| Package | Purpose |
|---|---|
| `next` / `react` | App Router frontend |
| `typescript` | Type safety |
| `tailwindcss` | Utility styling (v4) |
| `@base-ui/react`, `class-variance-authority`, `cn` | shadcn/ui foundation |
| `lucide-react` | Icons |
| `better-auth` | Auth client (sessions, sign-in/up, social) |
| `framer-motion` | Homepage/menu animations |
| `sonner` | Toast notifications |
| `next-themes` | Dark/light mode |

## Installation & Running Locally

Prerequisites: Node.js 18+ and the PizzaHub server running
(see the server repository README).

```bash
git clone https://github.com/abusayamdev/pizzahub-user.git
cd pizzahub-user
npm install
cp .env.example .env.local   # then fill in real values (see below)
npm run dev                  # http://localhost:3000
```

Production build: `npm run build && npm run start`.

### Demo accounts (seeded by the server's `scripts/seed.mjs`)

| Role | Email | Password |
|---|---|---|
| Admin | admin@pizzahub.local | Admin123! |
| Vendor (Premium) | vendor@pizzahub.local | Vendor123! |
| Customer | customer@pizzahub.local | Customer123! |

## Environment Variables

| Variable | Required | Description |
|---|---|---|
| `NEXT_PUBLIC_SERVER_URL` | Yes | Express API base URL (e.g. `http://localhost:5000`) |
| `NEXT_PUBLIC_IMGBB_API_KEY` | For image upload | ImgBB key used by the vendor menu form; without it, paste an image URL instead |

Never commit real `.env.local` values — only `.env.example` belongs in git.

## Routes

- Public: `/`, `/menu`, `/menu/[id]`, `/login`, `/register`
- Private: `/dashboard/vendor/**`, `/dashboard/customer/**`,
  `/dashboard/admin/**`, `/payment/success`, `/payment/cancel`
- `/unauthorized` for wrong-role access

Dashboard routes are guarded on the server (layout checks the Better Auth
session forwarded to the API) **and** every API is re-checked on the server —
changing the URL to another role's dashboard never works.

## Challenge Notes

- **Search & sorting:** `/menu` sends `search`, `category`, `location`,
  `sort` (`price_asc` / `price_desc` / `newest` / `oldest`) and pagination
  parameters to the API; the server implements the filtering/sorting.
- **Token verification:** browsers keep the Better Auth session cookie; the
  server also accepts `Authorization: Bearer <session-token>` verified
  against its session store (see server README “Challenge Implementation
  Notes”). Invalid/expired tokens are rejected with 401.
- Payments are vendor-subscription only (Stripe Checkout + webhook on the
  server); customer food orders use the order form without Stripe, per the
  assignment update.
