# TenaCycle — Architecture, Threat Model & Deployment Guide

## 1. Architecture Overview
TenaCycle is a survivor-centered Ethiopian GBV Protection and Women Empowerment platform built with:
- **Frontend**: React + TypeScript + Tailwind CSS + Lucide Icons
- **Backend**: Express (`server.ts`) with modular services (`server/admin.ts`, `server/gemini.ts`, `server/privacy.ts`, `server/safety.ts`, `server/store.ts`)
- **Database & Storage**: Supabase PostgreSQL (`supabase/migrations/20261205000001_initial_schema.sql` & `20261205000002_rls_policies.sql`) with 28 tables, Row Level Security (RLS), and a private `evidence-private` storage bucket.

## 2. Threat Model & Privacy Safeguards
| Threat Vector | Mitigation |
| :--- | :--- |
| **Shared Devices / Abusive Partners** | Discreet menstrual cycle calendar default; Quick Exit (`Esc` twice or button) clears in-memory state, stops audio/TTS, locks session, and returns to the neutral calendar. Sensitive data is never stored in URLs or `localStorage`. |
| **Compromised Accounts** | Short-lived session tokens (2-hour admin expiration), Fayda Digital ID verification, and notifications disabled by default. |
| **Malicious Insiders / Over-privileged Admins** | Separation of `admin_ops` from `case_supervisor`. Administrators cannot view raw evidence, survivor identities, or unredacted case details. Analytics suppress groups with `< 5` reports (k-anonymity). |
| **Unauthorized Case Access** | PostgreSQL RLS enforces `survivor_profile_id = current_profile_id()` for survivors and `is_authorized_for_report(id)` for verified action takers. |

## 3. Sandbox vs. Production Mode
- **Sandbox (`APP_MODE="sandbox"`)**: Uses `/api/auth/fayda/sandbox` and sandbox emergency dispatch. Never contacts real police services.
- **Production (`APP_MODE="production"`)**: Configure `FAYDA_CLIENT_ID`, `FAYDA_CLIENT_SECRET`, `FAYDA_ISSUER_URL`, `EMERGENCY_PROVIDER_API_URL`, `EMERGENCY_PROVIDER_API_KEY`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` (server-only), and `APP_ENCRYPTION_KEY`.

## 4. Demo Accounts (Fictional Data)
- **Administrator**: Passcode `TenaAdmin2026!` (or `ADMIN_ACCESS_CODE` env var)
- **Donation Target Account**: `003111332674001` (requires admin reconciliation)

## 5. Vercel Deployment
1. Push repository to GitHub/GitLab.
2. Import project in Vercel and set all environment variables from `.env.example`.
3. Run `supabase db push` to apply `supabase/migrations/*.sql`.
4. Deploy with `npm run build`.
