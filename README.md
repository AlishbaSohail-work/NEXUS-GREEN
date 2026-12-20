# NEXUS · GREEN (version 2)

NEXUS is the container app with two sections: **GREEN** (farm planning and booking machines, trucks and workers; built) and **VAMO** (pick & drop; "Coming soon").
Everything in this guide uses **free plans only**.

## What is new in version 2
- **Sign in with Google** (free) as the main login; SMS code stays available for later (needs a paid SMS provider). No anonymous accounts.
- **My Fields**: up to 10 fields per farmer. Each field keeps its own crop, acres, costs, map location, season and bookings. GREEN opens straight on your field, so the crop page is no longer repeated every time. A "New season" card appears when Rabi/Kharif changes.
- **All 41 Punjab districts + Islamabad** in sign-up and location.
- **7-day weather forecast** for each field (Open-Meteo, free) with rain, heat and frost tips.
- **Report a problem** on every booking, with reason chips, a note and a **voice note** (up to 60 s, private).
- **Alerts when the app is closed** (Web Push, free) when a provider accepts, is on the way, arrives, finishes.
- **Invisible bot check** (Cloudflare Turnstile, free) for SMS sign-in. Most people never see it.
- **Security**: database rules rewritten and tested (see "Security"). No CNIC. Phones and exact field pins are shared only after a provider accepts. Prices can't be changed after sending. Photos are checked before showing.
- **Speed**: images 3-6x smaller (WebP), fonts and the Supabase library bundled, quick splash after the first launch, app opens from the cache.
- **Demo mode** with 4 sample profiles (below).
- First-launch language picker with voice, face ratings (😠 to 😍), privacy policy and terms pages.

## Files
| File | What it is |
|---|---|
| `index.html` | Page shell, icons, splash, Content Security Policy |
| `css/app.css` | All styles |
| `js/i18n.js` | All text in English, Roman Urdu, Urdu and Punjabi (Shahmukhi) + voice-guide lines |
| `js/places.js` | Punjab districts and Islamabad |
| `js/app.js` | Navigation, search, menu, sign-in, NASA advice, costs, mandi |
| `js/trip.js` | Roles, requests, counter-offers, live tracking, provider screens |
| `js/more.js` | My Fields, forecast, demo mode, language picker, bot check, reports, push alerts |
| `config.js` | Your settings (all public values; never put a secret here) |
| `sw.js` | Offline cache + push alerts |
| `_headers` | Security headers for Cloudflare Pages / Netlify |
| `privacy.html`, `terms.html` | Privacy policy and terms (English + Urdu) |
| `supabase.sql` | The whole database, security rules and functions (run once) |
| `supabase/functions/` | `tts` (natural voice), `push` (alerts), `delete-account` |
| `assets/` | Images, fonts, voice clips, Leaflet and Supabase libraries |

## Try it on a laptop (no phone needed)
1. In this folder run `python3 -m http.server 8000` and open http://localhost:8000 in Chrome.
2. Press **F12**, click the phone icon (Toggle device toolbar) and pick e.g. "Pixel 7". Now it looks and feels like a phone. In the DevTools "Sensors" tab you can also fake a GPS location.
3. Menu → **Try the demo** and pick a profile.

### Demo profiles
| Profile | What you can try |
|---|---|
| **Ahmed Khan** (farmer) | 3 fields (wheat, mustard, one with an old season), past booking slips, forecast, advice, cost, mandi, booking a tractor, live tracking, rating, report with voice note, add/edit/delete a field |
| **Riaz Harvester** (machine owner) | Provider dashboard, receiving sample farmer requests, accept / counter-offer, on the way, start and finish work, earnings |
| **Khan Goods Transport** (truck owner) | Same as above for Mazda and truck trips |
| **Usman Team** (workers) | Same for a 6-person team (harvesting, picking) |

The demo is safe to leave on in the live app: it **never signs in and never talks to the database**. Its data lives only in the browser under a separate `demo_` store, the sample people are made up, and "Exit demo" removes it all. Real accounts are untouched. To hide it, set `demo:false` in `config.js`.

## Put it online (free)
**Cloudflare Pages** (recommended, free, fast in Pakistan, reads `_headers`): dash.cloudflare.com → Workers & Pages → Create → Pages → **Upload assets** → drag this folder. You get `https://<name>.pages.dev`. (Netlify Drop also works and also reads `_headers`.)
After each new upload, bump the version in `sw.js` (`const C='nexus-v4'` → `nexus-v5`).

## Set up the real backend (all free)
**Step 1. Supabase project.** supabase.com → New project (free plan, region: Singapore or Mumbai). SQL Editor → paste all of `supabase.sql` → Run.
Authentication → Sign In / Providers: make sure **Allow anonymous sign-ins is OFF**.
Free plan note: a project with no activity for 7 days is paused; open the dashboard and press Restore. Limits: 50,000 users a month, 500 MB database, 1 GB files.

**Step 2. config.js.** Project Settings → API: copy the **Project URL** and the **anon / publishable** key into `config.js`. (Never the `service_role` key.)

**Step 3. Google sign-in.** Google Cloud Console → APIs & Services → OAuth consent screen (External, app name NEXUS, your email) → Credentials → Create OAuth client ID → Web application. Authorized redirect URI: `https://<your-project>.supabase.co/auth/v1/callback`. Copy the client ID and secret into Supabase → Authentication → Providers → Google. Then Authentication → URL Configuration: Site URL = your `pages.dev` address, and add it to Redirect URLs.

**Step 4. Edge functions.** Install the Supabase CLI, then in this folder: `supabase login`, `supabase link --project-ref <ref>`, then:
`supabase functions deploy delete-account` and `supabase secrets set ALLOWED_ORIGIN=https://<name>.pages.dev`.

**Step 5. Invisible bot check (only needed with SMS sign-in).** dash.cloudflare.com → Turnstile → Add widget (mode: **Invisible** or Managed) for your domain. Put the **site key** in `config.js` → `turnstileKey`, and the **secret key** in Supabase → Authentication → Attack Protection → Enable CAPTCHA → Turnstile.

**Step 6. SMS sign-in (optional, paid).** Supabase → Providers → Phone, choose an SMS provider that reaches Pakistani numbers, then `otp:true` in `config.js`. Add test numbers with fixed codes to test for free.

**Step 7. Alerts when the app is closed (free).**
1. `npx web-push generate-vapid-keys` → put the **public** key in `config.js` → `vapidKey`.
2. `supabase secrets set VAPID_PUBLIC_KEY=... VAPID_PRIVATE_KEY=... VAPID_SUBJECT=mailto:you@example.com PUSH_SECRET=<a long random text>`
3. `supabase functions deploy push --no-verify-jwt`
4. In the SQL editor: `insert into app_settings values ('push_url','https://<ref>.supabase.co/functions/v1/push'), ('push_secret','<the same long random text>');`
On iPhone, alerts work only after "Add to Home Screen" (iOS 16.4+).

**Step 8. Natural Urdu voice (optional).** Azure → Speech resource (free F0 tier) → `supabase secrets set AZURE_SPEECH_KEY=... AZURE_REGION=...` → `supabase functions deploy tts`. Only signed-in users can use it (120 clips/hour each). Recorded clips in `assets/voice/` are used first (see `assets/voice/RECORDING-SCRIPT.md`).

**Step 9. Admin.** Sign in once, then in SQL: `insert into admins select id from auth.users where email='you@example.com';`
Verify a provider (after looking at their selfie in Storage → selfies): `update pv_profiles set verified=true where id='...';`
Read reports: Table editor → `reports` (voice notes are in Storage → reports).
Add mandi prices: `insert into mandi_prices values ('Rawalpindi Mandi','wheat',100,'2026-12-20','AMIS');`

**Step 10. Help number.** Put your WhatsApp number in `config.js` → `support` (e.g. `923001234567`).

## Security (what protects users)
- Row Level Security on every table: each user reaches only their own rows.
- Providers are listed only through `nearby_providers()`: distance, not exact location; no phone numbers.
- Requests are created only by `send_request()`, which checks the provider, service, price range (30%-200% of the list rate), date, location, and limits (10 open requests, 30 per hour). Names and prices are written by the server.
- A trigger allows only the next valid step by the right person; rates, quantities and amounts can't be edited; the final amount is calculated by the database; each side can rate once.
- The farmer's phone and exact pin reach a provider only after the provider accepts (`my_contacts()`).
- Files: each user can write only in their own folder; selfies and voice notes are private.
- Content Security Policy, HSTS, no framing (`_headers`); photos from other users are checked before display.
- Tested on Postgres 16: direct inserts, price changes, skipping steps, double ratings, reading others' rows/files, anonymous users and report flooding are all refused.

## What is real, what is not yet
- Mandi prices are estimates until you add real ones (step 9). Crop advice is guidance from NASA climate data.
- VAMO is "Coming soon".
- Background GPS while the phone screen is off needs a native Android app later (Capacitor); in the browser, tracking runs while the app is open.
- OpenStreetMap tiles are fine for a pilot; switch to a tile provider before large scale.
