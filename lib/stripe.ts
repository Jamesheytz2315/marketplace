import "server-only"
import Stripe from "stripe"

const key = process.env.STRIPE_SECRET_KEY?.trim()

/**
 * Null until a test key is set. Live keys are refused: the site has no login,
 * so it must never move real money.
 */
export const stripe =
  key && /^(sk|rk)_test_/.test(key) ? new Stripe(key) : null

/** The marketplace keeps 10% of each sale. */
export const PLATFORM_FEE_PERCENT = 10

export function platformFee(cents: number) {
  return Math.round((cents * PLATFORM_FEE_PERCENT) / 100)
}
