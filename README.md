# Marketplace

A Facebook-style marketplace. Post an item with a photo, browse by category, search, message the seller, and buy with Stripe. No login needed.

Built with Next.js 16, React 19, Supabase, Stripe Connect, Tailwind CSS and shadcn/ui.

## Features

- **Create a listing** with a photo, title, price, category, email, location and description, and see a live preview as you type
- **Browse** all listings in a responsive grid, or pick one of 19 categories
- **Search** by keyword in titles and descriptions, across everything or inside one category
- **Listing page** with the photo, full details and the seller's email
- **Message Seller** saves the buyer's email and message in Supabase
- **Your listings** shows what you posted from this browser
- **Connect with Stripe** signs a seller up on Stripe's own pages, using the email on their listings
- **Buy Now** opens Stripe Checkout for listings whose seller is connected
- **Orders** are saved and the listing is marked as Sold once Stripe confirms the payment

Payments run in Stripe's test mode only. Live keys are refused.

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
| `/connect` | Seller sign-up with Stripe |
| `/order/success` | The buyer's order after paying |
| `/seller-help` | Tips for sellers |

## Run it locally

1. Create a Supabase project and run [`supabase/schema.sql`](supabase/schema.sql) in its SQL editor. It creates the listings, messages, photo bucket and access rules. Then run [`supabase/payments.sql`](supabase/payments.sql), which adds sellers, orders and Sold.
2. Copy `.env.example` to `.env.local` and fill in your Supabase and Stripe keys.
3. Run `npm install`, then `npm run dev`, and open http://localhost:3000.

## Deploy

Import the repository on Vercel and add the variables in `.env.example`.

In your Stripe sandbox, turn on Connect. Then add a webhook endpoint for **connected accounts** at `https://YOUR-APP.vercel.app/api/stripe/webhook` with the events `checkout.session.completed` and `account.updated`. Save its signing secret as `STRIPE_WEBHOOK_SECRET` and redeploy.

## How payments work

1. The seller enters their email on `/connect`. The server creates a US Stripe account for them (Accounts v2, full dashboard), saves its ID in `sellers` and sends them to Stripe's sign-up.
2. Buy Now creates a Checkout page on the seller's account (a direct charge) with a 10% application fee. The price is read from the database, never from the browser.
3. Stripe calls the webhook. It checks the signature, the seller, the amount and the fee, then saves the order and marks the listing as sold in one database step.
4. If two buyers pay for the same item, the second is refunded in full.

## Security

The Supabase key in the browser is meant to be public, so the database decides what a visitor can do:

- Visitors can read and add listings. They can add messages but never read them, so buyers' emails and messages stay private.
- Seller accounts and orders can only be read or written by the server, with the Supabase secret key.
- There is no login, so anyone who knows a seller's email could start Stripe sign-up for it. A real marketplace would verify the email first.
- Nobody can edit or delete listings, messages or photos through the site.
- A message's `seller_email` is filled in from the listing by the database, so it can't be faked.
- Photos are redrawn as JPEGs before upload, which keeps pages fast and removes hidden details such as GPS position.
- Lengths, prices, categories and email formats are checked in the form and again in the database.
