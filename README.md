# My-website-either-hero-section-

Abhi Arya Photographer Studio website.

## Development

Install dependencies and start the Next.js development server:

```sh
npm ci
npm run dev
```

Build and run the production server locally:

```sh
npm run build
npm start
```

The existing Tailwind source and generated stylesheets are kept as-is. Use
`npm run watch:css` only when intentionally changing the styles.

## Supabase authentication setup

The site uses `@supabase/ssr` for browser and server clients, and the Next.js
request proxy refreshes auth sessions. Copy `.env.example` to `.env.local` for local work.
Set the same `NEXT_PUBLIC_SUPABASE_URL` and
`NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` values in the Vercel project settings.
The publishable key is intended for browser use; never use a `service_role`
key here.

The sign-up, email verification and sign-in UI remains wired to Supabase Auth.
In Supabase Auth settings:

1. Enable email confirmations and add the deployed Vercel URL to the allowed
   redirect URLs.
2. Configure Google and Apple OAuth credentials before using those provider
   buttons.

The homepage reads `id` and `name` from `public.todos`. Apply the migration in
`supabase/migrations/` to the Supabase project before using the updates section.
It enables RLS and grants `anon` and `authenticated` roles read-only access;
client-side writes are not allowed. If the SQL was run manually in the dashboard,
the table already exists but the Supabase CLI migration history is not updated;
reconcile that history before applying migrations with the CLI.

## Deployment

Connect this GitHub repository to Vercel to enable automatic deployments. The
GitHub Actions workflow runs the Next.js production build on pushes to `main`;
Vercel needs the Supabase environment variables above before deployment.
