/**
 * Site lock (payment hold). Off unless the deployment sets
 * NEXT_PUBLIC_SITE_LOCKED=1. While on, only the home page (/ja) can be
 * opened: every other page redirects to it (middleware.ts) and every link,
 * button and form on the page is disabled (layout.tsx).
 * To unlock: remove the variable in Vercel and redeploy.
 */
export const siteLocked = process.env.NEXT_PUBLIC_SITE_LOCKED === '1';
