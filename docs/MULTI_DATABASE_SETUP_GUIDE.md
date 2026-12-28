# Multi-Database Production Architecture & Setup Guide

**The Centennial School · Shriram Centennial Education Foundation**  
*Centennial Discovery and Play Hub*

This project supports a **Database-per-Branch (Hub-and-Spoke)** production model so every franchisee/owner owns a completely isolated database while **Main Central Admin (`/admin`)** aggregates only non-PII KPI counts.

```mermaid
flowchart LR
  Admin["Main Central Admin (/admin)"] --> CentralDB["Central Admin Supabase DB\n(Control Plane: schools, owners, KPI snapshots)"]
  CentralDB -->|"Aggregate-only sync\n(zero child PII)"| B1["Branch A Supabase DB\n(Panipat TDI City)"]
  CentralDB -->|"Aggregate-only sync\n(zero child PII)"| B2["Branch B Supabase DB\n(Sector 35 Noida)"]
  CentralDB -->|"Aggregate-only sync\n(zero child PII)"| B3["Branch N Supabase DB\n(New Franchisee)"]
```

---

## 1. Set Up the Main Central Admin Database (Once)

1. Create a dedicated Supabase project (recommended region: **Mumbai `ap-south-1`**), e.g. `centennial-central-admin`.
2. Open **SQL Editor** and run [`supabase/central-admin-schema.sql`](../supabase/central-admin-schema.sql).
3. Create your Central Admin login inside **Authentication → Users**.
4. Insert your user UUID into `public.central_admins`:
   ```sql
   insert into public.central_admins (user_id, display_name, email)
   values ('<YOUR-AUTH-USER-UUID>', 'Main Admin', 'admin@your-domain.com');
   ```
5. Store the Central Admin environment variables in your Central Admin hosting environment (never commit secrets):
   ```env
   CENTRAL_SUPABASE_URL=https://<central-project>.supabase.co
   CENTRAL_SUPABASE_SERVICE_ROLE_KEY=<server-only-secret>
   ```

---

## 2. Onboard a New Branch / Owner (Database-per-Owner)

When Main Admin clicks **Add School Branch** in **`/admin`**:

1. **Assign the Owner:** Enter the Branch Name, City/State, **Owner Name**, and **Owner Email**.
2. **Create a Separate Supabase Project for the Owner:**
   - Sign in to [Supabase Dashboard](https://supabase.com/dashboard) → **New Project**.
   - Recommended project name: `centennial-<branch-slug>`.
   - Recommended region: **Mumbai (`ap-south-1`)**.
3. **Run the Branch Schema SQL:**
   - Open **SQL Editor → New Query** in that branch's Supabase project.
   - Paste and run [`supabase/branch-school-schema.sql`](../supabase/branch-school-schema.sql).
   - This enables **RLS on every table**, creates `is_first_owner_setup()`, and exposes the aggregate-only `get_central_metrics_summary()` RPC (zero child names/PII).
4. **Copy Public Connection Credentials:**
   - Go to **Project Settings → API** and copy:
     - **Project URL** (`https://<branch-ref>.supabase.co`)
     - **Publishable Key** (`sb_publishable_...` or `anon` key)
   - *Security rule:* **Never** paste a `service_role` or `sb_secret_` key into the frontend or Central Admin browser UI.
5. **Deploy the Branch App (Recommended: Subdomain per Branch):**
   - E.g. `panipat.centennialplayhub.in` → set these two env vars in Vercel:
     ```env
     NEXT_PUBLIC_SUPABASE_URL=https://<branch-ref>.supabase.co
     NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=<branch-publishable-key>
     ```
6. **Paste Connection Details & Run Live Test in `/admin`:**
   - Click **DB Setup Guide** on the branch card → paste Project URL & Publishable Key → click **Test Live Connection**.
   - `/api/admin/branch-health` safely validates HTTPS, checks reachability, and pulls the live aggregate KPIs from `get_central_metrics_summary()`.
7. **Invite the Assigned Owner & Go Live:**
   - In the branch's Supabase **Authentication → Users**, invite the assigned Owner email.
   - On first login (when `is_first_owner_setup()` is `true`), assign their role `'owner'` in `public.user_roles`:
     ```sql
     insert into public.user_roles (user_id, role)
     values ('<OWNER-AUTH-USER-UUID>', 'owner');
     ```

---

## 3. Data Privacy & Production Security Checklist

- [ ] Row Level Security (RLS) enabled on **every** table in both Central Admin DB and every Branch DB.
- [ ] `service_role` / `sb_secret_` keys exist **only** in server environment variables — never in `NEXT_PUBLIC_*` or browser storage.
- [ ] Central Admin sync pulls **aggregate counts only** (`active_students`, `active_teachers`, `classes_count`, `sessions_last_7d`, `observations_last_30d`) — never children's names, photos, or notes.
- [ ] Every branch's `get_central_metrics_summary()` RPC is tested and verified.
- [ ] Automated daily backups (Supabase Point-in-Time Recovery or scheduled export) enabled for production branches.
