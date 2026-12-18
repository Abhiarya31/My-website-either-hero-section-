# My-website-either-hero-section-

Abhi Arya Photographer Studio website.

## Development

Install dependencies and build the site assets:

```sh
npm install
npm run build
```

The build writes the Tailwind-processed stylesheet to `dist/styles.css` and
copies the installed Supabase browser client to `dist/supabase.js`; both are
loaded by `index.html`. Use `npm run watch:css` to rebuild the stylesheet while
editing.

## Supabase authentication setup

The sign-up, email verification and sign-in UI is wired to Supabase Auth. The
project URL and public publishable key are configured in `src/auth-config.js`.
Before using the flow:

1. In Supabase Auth settings, enable email confirmations and add the deployed
   website URL (including its GitHub Pages path) to the allowed redirect URLs.
2. Configure Google and Apple OAuth credentials in Supabase before using those
   provider buttons.

The publishable key is intended for browser use; never put a `service_role`
key in this website. Account data access must be protected with Supabase Row
Level Security policies. This is a static site, so it uses the installed
`@supabase/supabase-js` browser client. `@supabase/ssr` is not used: it requires
a server-rendered application to manage request cookies and refresh sessions,
which this static site does not provide.
