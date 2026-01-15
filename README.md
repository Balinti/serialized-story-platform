# Serialized Story Platform

A creator-first "owned-audience" serialized fiction platform where authors publish episodes, readers can try instantly (no signup), and creators can later monetize via memberships.

## Features

- **Public Reader Experience**: Browse and read episodes without signing up
- **Demo Mode**: Full demo serial with reading progress tracking in localStorage
- **Reader Notes**: Take notes on episodes (localStorage for anonymous, DB for authenticated)
- **Soft Signup Prompt**: Non-intrusive prompt after meaningful engagement
- **Creator Dashboard**: Create and manage serials, seasons, and episodes
- **Markdown Editor**: Write episodes with live preview
- **Content Labels**: Categorize content with labels
- **Trust & Safety**: AI disclosure labels and 18+ age gate
- **Stripe Integration**: Creator SaaS subscription (gracefully hidden if not configured)

## File Structure

```
app/
  layout.tsx                           # Root layout
  page.tsx                             # Landing page
  app/try/page.tsx                     # Demo reader experience
  s/[slug]/page.tsx                    # Public serial page
  s/[slug]/e/[episodeSlug]/page.tsx    # Public episode page
  auth/sign-in/page.tsx                # Sign in page
  auth/sign-up/page.tsx                # Sign up page
  dashboard/page.tsx                   # Creator dashboard
  dashboard/serials/[id]/page.tsx      # Serial settings
  dashboard/serials/[id]/seasons/page.tsx   # Seasons management
  dashboard/serials/[id]/episodes/page.tsx  # Episodes management
  account/page.tsx                     # Account settings
  api/stripe/create-checkout-session/route.ts  # Stripe checkout
  api/stripe/webhook/route.ts          # Stripe webhook handler
  api/migrate-local/route.ts           # Migrate localStorage to DB

components/
  Reader.tsx                           # Markdown reader with font size control
  EpisodeList.tsx                      # Episode navigation sidebar
  SoftSignupPrompt.tsx                 # Non-intrusive signup banner
  AgeGateModal.tsx                     # 18+ verification modal
  MarkdownEditor.tsx                   # Markdown editor with preview
  ReaderNotes.tsx                      # Notes component for episodes
  EpisodeActions.tsx                   # Mark as finished button

lib/
  supabase/
    server.ts                          # Server-side Supabase client
    client.ts                          # Browser Supabase client
    middleware.ts                      # Auth middleware helper
  stripe.ts                            # Stripe client
  env.ts                               # Environment validation
  localProgress.ts                     # localStorage helpers
  slug.ts                              # Slug generation
  types.ts                             # TypeScript types
  demoData.ts                          # Demo serial content

supabase/
  schema.sql                           # Database schema
  rls.sql                              # Row Level Security policies

middleware.ts                          # Next.js middleware for auth
```

## Database Schema (Supabase)

### Tables

- **profiles**: User profiles (id, email, display_name, created_at)
- **serials**: Stories/books (id, creator_id, slug, title, description, cover_path, ai_disclosure, content_labels, is_18_plus, created_at, updated_at)
- **seasons**: Optional episode grouping (id, serial_id, title, order_index, created_at)
- **episodes**: Story chapters (id, serial_id, season_id, slug, title, body_md, status, publish_at, is_members_only, order_index, created_at, updated_at)
- **reading_progress**: User reading history (id, user_id, episode_id, finished_at, last_read_at, created_at, updated_at)
- **reader_notes**: User notes on episodes (id, user_id, episode_id, body, created_at)
- **follows**: User serial follows (id, user_id, serial_id, created_at)
- **subscriptions**: Creator SaaS subscriptions (id, user_id, stripe_customer_id, stripe_subscription_id, status, price_id, current_period_end, created_at, updated_at)

## API Routes

- `POST /api/stripe/create-checkout-session` - Create Stripe checkout session for Pro upgrade
- `POST /api/stripe/webhook` - Handle Stripe webhook events
- `POST /api/migrate-local` - Migrate localStorage data to database on signup

## UI Pages

- `/` - Landing page with "Try it now" CTA
- `/app/try` - Demo reader experience (no auth required)
- `/s/[slug]` - Public serial page
- `/s/[slug]/e/[episodeSlug]` - Public episode reader
- `/auth/sign-in` - Sign in page
- `/auth/sign-up` - Sign up page
- `/dashboard` - Creator dashboard (auth required)
- `/dashboard/serials/[id]` - Edit serial settings
- `/dashboard/serials/[id]/seasons` - Manage seasons
- `/dashboard/serials/[id]/episodes` - Manage episodes
- `/account` - Account settings

## Environment Variables

### Used from Shared Team Vars (via Vercel)

| Variable | Type | Description |
|----------|------|-------------|
| `NEXT_PUBLIC_SUPABASE_URL` | Public | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Public | Supabase anonymous key |
| `SUPABASE_SERVICE_ROLE_KEY` | Server | Supabase service role key (for webhooks) |
| `STRIPE_SECRET_KEY` | Server | Stripe secret key |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Public | Stripe publishable key |
| `STRIPE_WEBHOOK_SECRET` | Server | Stripe webhook signing secret |
| `DATABASE_URL` | Server | PostgreSQL connection string (for migrations) |

### Project-Specific Variables

| Variable | Type | Description |
|----------|------|-------------|
| `NEXT_PUBLIC_APP_URL` | Public | `https://serialized-story-platform.vercel.app` |
| `NEXT_PUBLIC_STRIPE_PRO_PRICE_ID` | Public | Stripe Price ID for Pro plan (optional) |

## Setup Instructions

1. **Clone the repository**

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   - Copy `.env.example` to `.env.local`
   - Fill in Supabase and Stripe credentials

4. **Run database migrations**
   - Execute `supabase/schema.sql` in your Supabase SQL editor
   - Execute `supabase/rls.sql` to set up Row Level Security

5. **Run locally**
   ```bash
   npm run dev
   ```

6. **Deploy to Vercel**
   ```bash
   npx vercel
   ```

## Service Status

### ACTIVE (using shared env vars)
- Supabase (Auth, Database, RLS)
- Stripe (Payments, Webhooks)
- Vercel (Hosting)

### INACTIVE (needs setup)
- `NEXT_PUBLIC_STRIPE_PRO_PRICE_ID` - Required for showing Pro upgrade UI
  - Feature affected: Creator Pro subscription upgrade button (hidden if not configured)

## License

MIT
