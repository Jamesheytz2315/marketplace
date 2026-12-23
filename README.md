# Marketplace

A Facebook-style marketplace. Post an item with a photo, browse by category, search, and message the seller. No login needed.

Built with Next.js 16, React 19, Supabase, Tailwind CSS and shadcn/ui.

## Features

- **Create a listing** with a photo, title, price, category, email, location and description, and see a live preview as you type
- **Browse** all listings in a responsive grid, or pick one of 19 categories
- **Search** by keyword in titles and descriptions, across everything or inside one category
- **Listing page** with the photo, full details and the seller's email
- **Message Seller** saves the buyer's email and message in Supabase
- **Your listings** shows what you posted from this browser

Sellers are not emailed when a message arrives. Messages are saved in the `messages` table.

## Pages

| Path | What it shows |
| --- | --- |
| `/` | All listings, newest first (`?q=` searches) |
| `/category/[slug]` | One category |
| `/item/[id]` | One listing, with the message form |
| `/create` | Choose a listing type |
| `/create/item` | The listing form and preview |
| `/your-listings` | Listings created in this browser |
| `/seller-help` | Tips for sellers |

## Run it locally

1. Create a Supabase project and run [`supabase/schema.sql`](supabase/schema.sql) in its SQL editor. It creates both tables, the photo bucket and the access rules.
2. Copy `.env.example` to `.env.local` and fill in your project URL and public key.
3. Run `npm install`, then `npm run dev`, and open http://localhost:3000.

## Deploy

Import the repository on Vercel and add the same two environment variables:
`NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.

## Security

The Supabase key in the browser is meant to be public, so the database decides what a visitor can do:

- Visitors can read and add listings. They can add messages but never read them, so buyers' emails and messages stay private.
- Nobody can edit or delete listings, messages or photos through the site.
- A message's `seller_email` is filled in from the listing by the database, so it can't be faked.
- Photos are redrawn as JPEGs before upload, which keeps pages fast and removes hidden details such as GPS position.
- Lengths, prices, categories and email formats are checked in the form and again in the database.
