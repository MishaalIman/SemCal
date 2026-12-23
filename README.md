# Dayglass
Requires Node.js 18+.

    npm install
    npm run dev       # open the printed localhost URL
    npm run build     # production build in dist/
    npm run preview   # serve the build

VS Code: File > Open Folder > dayglass, then Terminal > New Terminal and run the commands above.

## iPhone
Deploy `dist/` to an HTTPS host at the domain root (Netlify, Vercel, Cloudflare Pages).
Open the URL in Safari, tap Share, then Add to Home Screen. Offline use needs the HTTPS build.

## Structure
- src/lib/repository.js: storage (swap for Supabase)
- src/lib/dates.js: calendar maths
- src/components/: month grid, day panel, event form
- public/: PWA manifest, service worker, icons

## Notes
- Data lives in this browser only. A home-screen app on iPhone has separate storage from Safari.
- Sample events are placeholders; edit them in repository.js.

## Adding Supabase later
Create `events` (id text, title, date, time, category, notes, user_id) with row-level security,
implement the five repository methods with supabase-js, and add sign-in. Shared calendars
also need `calendars` and `calendar_members` tables and a calendar_id on each event.

## Categories
Use "Edit categories" in the app. Defaults are in src/lib/categories.js.
