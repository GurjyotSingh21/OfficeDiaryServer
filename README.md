# OMS Express + PostgreSQL Auth (Docker-ready)

Features:
- Admin-provisioned users
- First-time login forces password reset
- Subsequent logins skip reset
- JWT auth, bcrypt hashing
- PostgreSQL via `pg` (works with Docker)
- Minimal HTML login UI + first-time reset flow

## Quick start

1) Start PostgreSQL via Docker:
```bash
docker compose up -d
```

2) Copy `.env.example` to `.env` and adjust as needed.
- If using Docker DB, set `DB_HOST=db` when the app runs inside Docker. If running the app on your host (not in Docker), use `DB_HOST=localhost`.

3) Create tables:
```bash
psql -U admin -d omsdb -f migrations/create_users.sql
```

4) Install deps & run dev server:
```bash
npm install
npm run dev
```

5) Seed an admin (dev helper):
```bash
cp .env.example .env  # if not already
npm run seed:admin
```
This creates an admin using env vars `ADMIN_SEED_*`. Default email: `admin@example.com`, password: `Admin@123`.

6) Open the UI:
- Visit http://localhost:5000/ (login page)
- Login with the admin credentials. On first login you'll be asked to reset password.
- After resetting, login again; you will not see the reset window anymore.

## API

- `POST /api/auth/login` → `{ email, password }`
  - If first-time: returns `403` with `{ resetRequired: true }`
  - Otherwise returns `{ token, user }`

- `POST /api/auth/reset-password/first-login` → `{ email, currentPassword, newPassword }`
  - Sets new password and marks `must_reset_password=false`

- `GET /api/auth/me` (Auth) → returns JWT user payload

- `POST /api/auth/change-password` (Auth) → `{ oldPassword, newPassword }`

- `POST /api/auth/admin/create-user` (Auth, admin) → `{ name, email, password, role }`
  - Creates a new user with `must_reset_password=true`

## Notes
- For production, change `OMS_JWT_SECRET`, increase `OMS_BCRYPT_SALT_ROUNDS`, and disable the seed script.
- Serve the frontend separately if needed; here it's static files for simplicity.
