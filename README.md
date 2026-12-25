# uzair-ayesha-events-albums

A shared photo album for Uzair and Ayesha's wedding. Guests scan one QR code, pick the event they're at, and send in their photos and videos. No app and no sign-up.

Uploads for each event open on the day it happens. Until the reveal date, guests only see a countdown. After that, the album opens by itself for everyone.

## Pages

| Page | What it's for |
| --- | --- |
| `/` | Home page with the countdown, all four events, and the album once it's open |
| `/dhamaal`, `/haldi`, `/nikah`, `/walima` | Upload page for each event |
| `/admin` | Look through uploads, hide, delete or download them |
| `/admin/board` | Makes the printable board with the QR code |

It's built with Next.js and React. The files live in a private Cloudflare R2 bucket, and phones upload straight to it, so big videos don't go through the site's own server.

## Run it locally

You'll need Node.js 20.9 or newer.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Fill in `.env.local`, then open http://localhost:3000. The pages load without any storage details, but uploads and the album need R2 set up first.

| Variable | What to put there |
| --- | --- |
| `R2_ACCOUNT_ID` | Your Cloudflare account ID |
| `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY` | From the R2 API token |
| `R2_BUCKET` | Bucket name, `uzair-ayesha-wedding` by default |
| `ADMIN_PASSWORD` | Password for `/admin`, 12 characters or more |
| `UPLOADS_ALWAYS_OPEN` | `1` lets you test uploads before the event dates. Leave it empty otherwise. |

## Set up Cloudflare R2

1. In the Cloudflare dashboard, go to R2 and create a bucket called `uzair-ayesha-wedding`. Keep public access off.
2. In the bucket's settings, add this CORS policy with your real site address:

   ```json
   [
     {
       "AllowedOrigins": ["https://YOUR-SITE.vercel.app", "http://localhost:3000"],
       "AllowedMethods": ["GET", "PUT", "HEAD"],
       "AllowedHeaders": ["content-type"],
       "MaxAgeSeconds": 3600
     }
   ]
   ```

3. Create an API token with "Object Read & Write" access, limited to this bucket. Copy the keys somewhere safe.

If uploads fail in the browser but the keys are right, check the CORS policy first. The address has to match exactly, with no slash at the end.

## Deploy on Vercel

Import the repo in Vercel, add the variables above under Project > Settings > Environment Variables, and deploy. If you change a variable later, redeploy for it to take effect.

## Before the board goes to print

- [ ] Upload a photo and a video from both an iPhone and an Android phone
- [ ] Delete the test files in `/admin`
- [ ] Remove `UPLOADS_ALWAYS_OPEN` and redeploy
- [ ] Open `/admin/board` on the live site, not localhost, because the QR code uses whatever address you're on
- [ ] Download the PNG, print it, and scan the printed copy before putting it up

## Good to know

- Dates, venues, the reveal time and the size limits are all in `lib/config.js`.
- Photos can be up to 15 MB and videos up to 50 MB. Large photos are shrunk on the phone before they're sent.
- Uploads stop at 9 GB in total, to stay under R2's free 10 GB.
- Hiding a photo keeps the file but guests can't see it. Deleting is permanent.
- In the bucket, each event has its own folder: `uzair-ayesha-wedding/<event>/`, with `media`, `thumbs` and `hidden` inside.

---

Made by [Nexora Solutions](https://nexorasoln.com).
