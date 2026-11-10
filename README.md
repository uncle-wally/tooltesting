This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Creative Tracker (`/tracker`)

A local-first creative tracking sheet. It needs no Supabase project or login: data is kept in
the browser's local storage, and when Supabase is not configured every other route redirects here.

- **Import**: upload a CSV from Meta Ads Manager, Motion or Looker Studio, or paste rows copied from
  a Google Sheet. Columns are matched automatically and can be corrected before importing. Exports
  that only carry rates (CTR, CPA, thumbstop, hold rate) are converted back to counts.
- **Verdicts**: each creative is marked Scale, Fatiguing, Iterate, Cut or Testing against your target
  CPA, minimum spend and frequency cap, all editable on the page.
- **Diagnosis**: hook rate, hold rate, CTR and conversion rate are compared with the account average
  to show which stage of the funnel is the weak link.
- **Ideas and tasks**: a rules playbook (`lib/tracker/engine.ts`) proposes next steps, and the top
  one for each creative becomes a task on import. Tasks and verdicts export to CSV.
- **AI ideas (optional)**: set `ANTHROPIC_API_KEY` to enable a "More ideas with AI" button on each
  creative. `/api/tracker/ideas` is not behind login, so restrict access before deploying it publicly.
