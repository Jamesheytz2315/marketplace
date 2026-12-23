import "server-only"
import { platformFee, stripe } from "@/lib/stripe"
import { admin } from "@/lib/supabase-admin"

export type OrderStatus = "paid" | "refunding" | "refunded"

export const PAYMENTS_OFF =
  "Payments aren't set up on this site yet. Please try again later."

export function paymentClients() {
  if (!stripe || !admin) throw new Error("Stripe or Supabase keys are missing")
  return { stripe, admin }
}

async function findAccount(email: string): Promise<string | null> {
  const { admin } = paymentClients()
  const { data, error } = await admin
    .from("sellers")
    .select("stripe_account_id")
    .eq("email", email.toLowerCase())
    .maybeSingle()
  if (error) throw error
  return data?.stripe_account_id ?? null
}

/** The seller's Stripe account, created and saved the first time. */
export async function findOrCreateAccount(email: string): Promise<string> {
  const { stripe, admin } = paymentClients()
  const seller = email.toLowerCase()
  const existing = await findAccount(seller)
  if (existing) return existing

  // The seller has a full Stripe account of their own: they pay Stripe's card
  // fee, and Stripe, not the marketplace, covers any losses.
  const account = await stripe.v2.core.accounts.create({
    contact_email: seller,
    identity: { country: "US" },
    dashboard: "full",
    configuration: {
      merchant: { capabilities: { card_payments: { requested: true } } },
    },
    defaults: {
      responsibilities: { fees_collector: "stripe", losses_collector: "stripe" },
    },
  })
  // If two requests arrive together, the first one saved wins.
  const { error } = await admin
    .from("sellers")
    .upsert(
      { email: seller, stripe_account_id: account.id },
      { onConflict: "email", ignoreDuplicates: true }
    )
  if (error) throw error
  const saved = await findAccount(seller)
  if (!saved) throw new Error("The seller's account wasn't saved")
  return saved
}

/** Asks Stripe whether the account can take payments, and saves the answer. */
export async function syncAccount(accountId: string): Promise<boolean> {
  const { stripe, admin } = paymentClients()
  const account = await stripe.accounts.retrieve(accountId)
  const ready = account.charges_enabled === true
  const { error } = await admin
    .from("sellers")
    .update({ charges_enabled: ready })
    .eq("stripe_account_id", accountId)
  if (error) throw error
  return ready
}

export async function isKnownAccount(accountId: string): Promise<boolean> {
  const { data, error } = await paymentClients()
    .admin.from("sellers")
    .select("email")
    .eq("stripe_account_id", accountId)
    .maybeSingle()
  if (error) throw error
  return data !== null
}

/** Opens a Stripe Checkout page for one listing, or null if it can't be bought. */
export async function createCheckout(
  listingId: string,
  origin: string
): Promise<string | null> {
  const { stripe, admin } = paymentClients()
  const { data: listing, error } = await admin
    .from("listings")
    .select("id, title, price, seller_email, can_buy")
    .eq("id", listingId)
    .maybeSingle()
  if (error) throw error
  if (!listing?.can_buy) return null
  const account = await findAccount(listing.seller_email)
  if (!account) return null

  const cents = Math.round(Number(listing.price) * 100)
  // A direct charge: the payment is made on the seller's own Stripe account,
  // and the fee is passed to the marketplace.
  const session = await stripe.checkout.sessions.create(
    {
      mode: "payment",
      allowed_payment_method_types: ["card"],
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: "usd",
            unit_amount: cents,
            product_data: { name: listing.title },
          },
        },
      ],
      payment_intent_data: { application_fee_amount: platformFee(cents) },
      adaptive_pricing: { enabled: false },
      metadata: { listing_id: listing.id },
      // The shortest time Stripe allows is 30 minutes from now.
      expires_at: Math.floor(Date.now() / 1000) + 31 * 60,
      success_url: `${origin}/order/success?listing=${listing.id}&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/item/${listing.id}`,
    },
    { stripeAccount: account }
  )
  return session.url
}

/**
 * Called by the webhook. Saves the order and marks the listing as sold. If
 * someone else bought the item first, this buyer is refunded in full.
 */
export async function recordPayment(sessionId: string, accountId: string) {
  const { stripe, admin } = paymentClients()
  const onSeller = { stripeAccount: accountId }
  const session = await stripe.checkout.sessions.retrieve(
    sessionId,
    { expand: ["payment_intent"] },
    onSeller
  )
  const listingId = session.metadata?.listing_id
  const payment = session.payment_intent
  // Sellers can also take payments of their own, which aren't orders here.
  if (!listingId || !payment || typeof payment === "string") return
  if (session.payment_status !== "paid") return

  const { data: listing, error } = await admin
    .from("listings")
    .select("price, seller_email")
    .eq("id", listingId)
    .maybeSingle()
  if (error) throw error
  if (!listing) {
    console.error("Paid for a listing that no longer exists", { sessionId })
    return
  }
  // A seller controls their own Stripe account, so check that this payment is
  // for one of their listings, in full, with the marketplace's fee.
  const cents = Math.round(Number(listing.price) * 100)
  if (
    (await findAccount(listing.seller_email)) !== accountId ||
    session.currency !== "usd" ||
    session.amount_total !== cents ||
    payment.application_fee_amount !== platformFee(cents)
  ) {
    console.error("Ignored a payment that doesn't match its listing", {
      sessionId,
    })
    return
  }

  const { data: status, error: saveError } = await admin.rpc("record_order", {
    p_listing_id: listingId,
    p_buyer_email: session.customer_details?.email ?? null,
    p_amount: cents / 100,
    p_platform_fee: platformFee(cents) / 100,
    p_currency: session.currency,
    p_session_id: session.id,
    p_payment_intent_id: payment.id,
    p_account_id: accountId,
  })
  if (saveError) throw saveError
  if (status !== "refunding") return

  await stripe.refunds.create(
    { payment_intent: payment.id, refund_application_fee: true },
    { ...onSeller, idempotencyKey: `refund-${session.id}` }
  )
  const { error: refundError } = await admin
    .from("orders")
    .update({ status: "refunded" })
    .eq("stripe_session_id", session.id)
  if (refundError) throw refundError
}

export type Order = {
  id: string
  listing_id: string | null
  title: string
  seller_email: string
  buyer_email: string | null
  amount: number
  status: OrderStatus
}

/** The order saved for a checkout, or null until the webhook has arrived. */
export async function findOrder(sessionId: string): Promise<Order | null> {
  const { data, error } = await paymentClients()
    .admin.from("orders")
    .select("id, listing_id, title, seller_email, buyer_email, amount, status")
    .eq("stripe_session_id", sessionId)
    .maybeSingle()
  if (error) throw error
  return data
}
