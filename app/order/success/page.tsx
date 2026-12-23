import type { Metadata } from "next"
import Link from "next/link"
import { CircleCheckIcon } from "lucide-react"
import { Logo } from "@/components/logo"
import { Notice } from "@/components/notice"
import { RefreshUntilReady } from "@/components/refresh-until-ready"
import { Button } from "@/components/ui/button"
import { formatPrice } from "@/lib/listings"
import { findOrder, type Order } from "@/lib/payments"

export const metadata: Metadata = {
  title: "Your order",
  robots: { index: false },
}

/** Stripe Checkout sends buyers here. The webhook saves the order. */
export default async function SuccessPage({
  searchParams,
}: PageProps<"/order/success">) {
  const { session_id: session } = await searchParams
  let order: Order | null = null
  let failed = typeof session !== "string" || !/^cs_test_\w+$/.test(session)
  if (!failed) {
    try {
      order = await findOrder(session as string)
    } catch (error) {
      console.error("Could not load the order", error)
      failed = true
    }
  }

  return (
    <div className="mx-auto max-w-xl px-4 py-5">
      <Logo />
      <main className="mt-8">
        {failed ? (
          <Notice alert title="We couldn't find that order">
            <Link href="/" className="font-medium text-primary-strong underline">
              Back to all listings
            </Link>
          </Notice>
        ) : !order ? (
          <Notice title="Confirming your payment…">
            <p role="status">
              This usually takes a few seconds. The page updates by itself.
            </p>
            <RefreshUntilReady />
          </Notice>
        ) : order.status === "paid" ? (
          <Paid order={order} />
        ) : (
          <Notice title="Someone bought this item first">
            <p>
              You&apos;re getting a full refund of {formatPrice(order.amount)}{" "}
              for {order.title}.
            </p>
            <Button asChild size="lg" className="mt-5">
              <Link href="/">Keep browsing</Link>
            </Button>
          </Notice>
        )}
      </main>
    </div>
  )
}

function Paid({ order }: { order: Order }) {
  const rows = [
    ["Item", order.title],
    ["Total paid", formatPrice(order.amount)],
    ["Seller", order.seller_email],
    ["Your email", order.buyer_email],
    ["Order number", order.id],
  ]
  return (
    <div className="rounded-xl bg-card p-6 sm:p-8">
      <CircleCheckIcon aria-hidden className="size-12 text-primary" />
      <h1 className="mt-4 text-2xl font-bold tracking-tight">
        Payment successful
      </h1>
      <p className="mt-1 text-muted-foreground">
        The item is yours. Email the seller to arrange pickup.
      </p>
      <dl className="mt-6 space-y-3 border-t pt-6 text-sm wrap-anywhere">
        {rows.map(
          ([name, value]) =>
            value && (
              <div key={name} className="grid grid-cols-[8rem_1fr] gap-3">
                <dt className="text-muted-foreground">{name}</dt>
                <dd className="font-medium">{value}</dd>
              </div>
            )
        )}
      </dl>
      <Button asChild size="lg" className="mt-8">
        <Link href="/">Back to all listings</Link>
      </Button>
    </div>
  )
}
