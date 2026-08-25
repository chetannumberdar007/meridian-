# Student Portfolio — Register / Login starter

A simple student portfolio page (React + Vite) backed by a real API
(Express + Prisma + Supabase PostgreSQL) implementing two features:

1. **Register** — name, email, password → validated → password hashed with
   bcrypt → user row created in Supabase via Prisma.
2. **Login** — email + password checked against the stored hash → on success,
   a JWT is issued → the frontend stores it and uses it to recognize the
   signed-in user (including across page refresh, via `GET /api/auth/me`).

```
meridian/
├── backend/     Express API + Prisma schema
└── frontend/    React portfolio page (Vite)
```

To personalize the page, edit the constants at the top of
`frontend/src/pages/Portfolio.jsx` (`NAME`, `TAGLINE`, `ABOUT`, `SKILLS`,
`PROJECTS`, `CONTACT_EMAIL`).

## 1. Set up Supabase

1. Create a project at supabase.com.
2. Go to **Project Settings → Database → Connection string** and copy:
   - the **pooled** connection (port 6543) → `DATABASE_URL`
   - the **direct** connection (port 5432) → `DIRECT_URL`

Prisma needs both: the pooled one at runtime, the direct one for running
migrations (Supabase's pooler doesn't support the session features
migrations need).

## 2. Backend

```bash
cd backend
cp .env.example .env
# edit .env: paste your Supabase URLs, and set a random JWT_SECRET
#   node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"

npm install
npm run prisma:migrate     # creates the `users` table in Supabase
npm run dev                 # http://localhost:4000
```

`GET http://localhost:4000/api/health` should return `{"ok":true}`.

## 3. Frontend

```bash
cd frontend
cp .env.example .env        # defaults are fine for local dev
npm install
npm run dev                 # http://localhost:5173
```

The dev server proxies `/api/*` to `http://localhost:4000`, so both servers
just need to be running side by side.

## How auth works

- **Register** (`POST /api/auth/register`): validates name/email/password
  server-side, rejects duplicate emails, hashes the password with bcrypt
  (12 salt rounds — the plaintext password is never stored or logged), then
  creates the user with Prisma and returns a JWT + the new user.
- **Login** (`POST /api/auth/login`): looks the user up by email, compares
  the submitted password against the stored hash with `bcrypt.compare`, and
  returns a JWT on success. The error message is identical whether the
  email doesn't exist or the password is wrong, so login can't be used to
  find out which emails are registered.
- **Recognizing the user**: the frontend keeps the JWT in `localStorage` and
  sends it as `Authorization: Bearer <token>` on `GET /api/auth/me`. The
  `requireAuth` middleware verifies the token's signature and expiry before
  any protected route runs.

## Notes / next steps

- `localStorage` is used for simplicity; for production, consider an
  httpOnly cookie to reduce XSS exposure, plus refresh-token rotation.
- Add rate limiting to `/api/auth/login` and `/api/auth/register` before
  deploying publicly.
- The Prisma schema (`backend/prisma/schema.prisma`) has just a `User`
  model — extend it as the product grows.
