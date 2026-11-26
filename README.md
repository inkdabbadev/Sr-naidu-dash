# SR Enquiry

Secure staff enquiry dashboard for SR Realty. It shows enquiry types in a menu and displays records as non-interactive sliding cards after staff sign-in.

## Security

- **Do not** create anonymous/public read policies for enquiry tables containing private customer data.
- **Do not** put `SERVICE_ROLE_KEY` in browser/frontend code.
- The dashboard uses the Supabase **anon key** + an authenticated staff user session (`Authorization: Bearer <access_token>` handled by Supabase client).
- Ensure RLS allows authorized staff reads, for example:

```sql
grant select on public.buyer_enquiries to authenticated;

drop policy if exists "Admins read buyer enquiries"
on public.buyer_enquiries;

create policy "Admins read buyer enquiries"
on public.buyer_enquiries
for select
to authenticated
using (
  public.has_role(auth.uid(), 'admin'::public.app_role)
);
```

Apply equivalent secure policies for other enquiry tables as needed.

## Enquiry Types

| Enquiry type | Table |
|---|---|
| Property Enquiry | `leads` |
| Buyer Enquiry | `buyer_enquiries` |
| Realtor Request | `property_requests` |
| Investment Enquiry | `investment_enquiries` |
| Property Management Enquiry | `property_management_enquiries` |

## Setup

1. Install dependencies:

```bash
pnpm install
```

2. Add your Supabase anon key in `.env`:

```env
VITE_SUPABASE_URL=/supabase
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

The Vite development server proxies `/supabase` to `http://srnaidurealty.com:8000`,
so HTTPS DevTunnel pages avoid the browser CORS/mixed-content failure. Configure
the same reverse proxy in production.

3. Start the dev server:

```bash
pnpm dev
```

4. Sign in with an authorized staff/admin account.

## Build

```bash
pnpm build
```
