# MDS Meat

Website for MDS Meat: Qurbani, Sadqa, Aqiqa and meat goats and sheep. English at `/`, Urdu at `/ur`.
Orders go through WhatsApp. Built with Next.js.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000. To use the admin page, create a `.env.local` file:

```
ADMIN_PASSWORD=choose-a-password
```

## Admin page

Go to `/admin` to add, edit, delete and reorder animals, upload photos, and change rates and the WhatsApp number.
Changes show on the site straight away.

Where data is saved:
- **On Netlify:** in Netlify Blobs, which keeps it across deploys.
- **Locally:** in `data/store.json`, with photos in `data/uploads/`.

## Deploy (Netlify)

1. Import this repository in Netlify. The build settings come from `netlify.toml`.
2. Under Site configuration → Environment variables, add `ADMIN_PASSWORD`. Its scope must include Functions.
3. Deploy, then log in at `/admin`.

## Where things are

| What | File |
|---|---|
| Page text (English and Urdu) | `lib/i18n.ts` |
| Starting animals and rates (used once, on first run) | `lib/data.ts` |
| Colours and design | `app/globals.css` |
| Public page | `app/(site)/[lang]/page.tsx` |
| Admin page | `app/(admin)/admin/` |
