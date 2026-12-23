"use client"

import { useActionState } from "react"
import { ShoppingCartIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { buyNow } from "@/lib/payment-actions"

export function BuyNow({
  listingId,
  price,
}: {
  listingId: string
  price: string
}) {
  const [state, action, pending] = useActionState(
    buyNow.bind(null, listingId),
    {}
  )
  return (
    <form action={action}>
      <Button
        type="submit"
        disabled={pending}
        className="h-11 w-full text-base"
      >
        <ShoppingCartIcon aria-hidden />
        {pending ? "Opening checkout…" : `Buy Now for ${price}`}
      </Button>
      {state.error && (
        <p role="alert" className="mt-2 text-sm text-destructive">
          {state.error}
        </p>
      )}
      <p className="mt-2 text-sm text-muted-foreground">
        Test mode: pay with card 4242 4242 4242 4242, any future date and any
        CVC. No real money moves.
      </p>
    </form>
  )
}
