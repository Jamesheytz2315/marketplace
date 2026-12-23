import type Stripe from "stripe"
import { paymentClients, recordPayment, syncAccount } from "@/lib/payments"

/** Stripe calls this for events on the sellers' connected accounts. */
export async function POST(request: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET?.trim()
  if (!secret) {
    console.error("STRIPE_WEBHOOK_SECRET is missing")
    return new Response("Webhook is not set up", { status: 500 })
  }

  let event: Stripe.Event
  try {
    // The signature covers the exact text, so read it before parsing.
    event = paymentClients().stripe.webhooks.constructEvent(
      await request.text(),
      request.headers.get("stripe-signature") ?? "",
      secret
    )
  } catch (error) {
    console.error("Webhook rejected", error)
    return new Response("Invalid signature", { status: 400 })
  }

  try {
    if (event.account && event.type === "checkout.session.completed")
      await recordPayment(event.data.object.id, event.account)
    else if (event.account && event.type === "account.updated")
      await syncAccount(event.account)
  } catch (error) {
    // Stripe sends the event again later when it gets an error.
    console.error("Webhook failed", event.type, event.id, error)
    return new Response("Could not handle the event", { status: 500 })
  }
  return Response.json({ received: true })
}
