"use server"

import { headers } from "next/headers"
import { redirect } from "next/navigation"
import { isEmail } from "@/lib/listings"
import {
  createCheckout,
  findOrCreateAccount,
  PAYMENTS_OFF,
  paymentClients,
  syncAccount,
} from "@/lib/payments"
import { stripe } from "@/lib/stripe"
import { admin } from "@/lib/supabase-admin"

export type ConnectState = { error?: string; connected?: boolean }
export type BuyState = { error?: string }

async function siteOrigin() {
  const origin = (await headers()).get("origin")
  if (!origin) throw new Error("The request has no origin")
  return origin
}

/** Sends the seller to Stripe's sign-up, unless they have already finished it. */
export async function connectStripe(
  _: ConnectState,
  form: FormData
): Promise<ConnectState> {
  const email = String(form.get("email") ?? "").trim()
  if (!isEmail(email))
    return { error: "Enter your email, like name@example.com." }
  if (!stripe || !admin) return { error: PAYMENTS_OFF }

  let url: string
  try {
    const account = await findOrCreateAccount(email)
    if (await syncAccount(account)) return { connected: true }
    const origin = await siteOrigin()
    const link = await paymentClients().stripe.v2.core.accountLinks.create({
      account,
      use_case: {
        type: "account_onboarding",
        account_onboarding: {
          refresh_url: `${origin}/connect?expired=1`,
          return_url: `${origin}/connect/return?account=${account}`,
        },
      },
    })
    url = link.url
  } catch (error) {
    console.error("Could not start Stripe onboarding", error)
    return { error: "Stripe couldn't be opened. Please try again." }
  }
  redirect(url)
}

/** Sends the buyer to Stripe Checkout. The price comes from the database. */
export async function buyNow(
  listingId: string
): Promise<BuyState> {
  if (!stripe || !admin) return { error: PAYMENTS_OFF }
  let url: string | null
  try {
    url = await createCheckout(listingId, await siteOrigin())
  } catch (error) {
    console.error("Could not open Checkout", error)
    return { error: "Checkout couldn't be opened. Please try again." }
  }
  if (!url) return { error: "This item can't be bought any more." }
  redirect(url)
}
