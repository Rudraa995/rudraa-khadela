# rudraa-khadela

Login/signup demo using **Better Auth** (JWT via JWKS) with a **Next.js** frontend and a **FastAPI** backend. No gateway, no JWT shared-secret (asymmetric JWKS), session cookies for the web app.

## Stack

- Frontend: Next.js 16 (App Router) + Better Auth + `jwt` plugin (EdDSA/Ed25519 keys, JWKS)
- Backend: FastAPI (Python) verifying the Better Auth JWT via remote JWKS
- DB: SQLite (`auth.db`) for Better Auth (users, sessions, jwks)

## Run

### 1. Frontend

```bash
cd frontend
npm install
# migrate DB (creates auth.db)
npx auth migrate --yes
npm run dev   # http://localhost:3000
```

### 2. Backend

```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload --port 8000   # http://localhost:8000
```

Open http://localhost:3000, sign up, then the dashboard fetches a JWT and calls FastAPI `/api/me`.

## Environment

- `frontend/.env.local` — `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `NEXT_PUBLIC_BACKEND_URL`, and optionally `RESEND_API_KEY` + `RESEND_FROM` for real email delivery (otherwise the verification link is printed to the dev server console).
- `backend/.env` — `JWKS_URL`, `JWT_ISSUER`, `JWT_AUDIENCE`, `FRONTEND_ORIGIN`

## Email existence check

`POST /api/check-email` (body: `{ email }`) returns `{ exists, verified }`. The login page uses it to show "No account found. Please sign up first." for unregistered emails instead of a generic error.

## Email verification flow

1. Sign up → account created, no session. A verification email is sent (logged to the Next.js console in dev).
2. Click the link in the email → email is verified, user is auto-signed-in, redirected to `/dashboard`.
3. Trying to log in before verifying shows "Please verify your email" + a "Resend verification email" button.
4. `emailAndPassword.requireEmailVerification = true` blocks unverified sign-in; `sendOnSignIn = true` re-sends the verification email on each attempt.
5. Dedicated page `/resend-verification`: enter an email → if not registered, "No account found"; if already verified, "already verified"; otherwise the verification link is sent to that email. Linked from the login page.

## Social login (Google / GitHub)

1. Create an OAuth app:
   - Google: https://console.cloud.google.com/apis/credentials → Create Credentials → OAuth client ID (Web application). Authorized redirect URI: `http://localhost:3000/api/auth/callback/google` (and your prod URL).
   - GitHub: https://github.com/settings/developers → New OAuth App. Authorization callback URL: `http://localhost:3000/api/auth/callback/github`.
2. Copy the Client ID and Client Secret into `frontend/.env.local`:
   ```
   GOOGLE_CLIENT_ID=...
   GOOGLE_CLIENT_SECRET=...
   GITHUB_CLIENT_ID=...
   GITHUB_CLIENT_SECRET=...
   NEXT_PUBLIC_GOOGLE_ENABLED=true
   NEXT_PUBLIC_GITHUB_ENABLED=true
   ```
3. Restart `npm run dev`. The Google/GitHub buttons will appear on `/login` and `/signup`.

## Notes

- Better Auth issues JWTs signed with its managed EdDSA key; the public JWKS is exposed at `/api/auth/jwks`.
- FastAPI verifies tokens with `PyJWKClient` against that JWKS (no shared secret).
- No gateway is used; the browser calls FastAPI directly with `Authorization: Bearer <jwt>`.