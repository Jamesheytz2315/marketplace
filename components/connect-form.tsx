"use client"

import { useActionState, useState } from "react"
import { Button } from "@/components/ui/button"
import { errorProps, Field } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { connectStripe } from "@/lib/payment-actions"

export function ConnectForm() {
  const [email, setEmail] = useState("")
  const [state, action, pending] = useActionState(connectStripe, {})

  if (state.connected)
    return (
      <p role="status" className="rounded-lg bg-accent p-4 text-sm">
        <span className="font-semibold text-accent-foreground">
          You&apos;re already connected.
        </span>{" "}
        Your listings with this email can be bought with Buy Now.
      </p>
    )

  return (
    <form action={action} noValidate className="space-y-4">
      <Field id="seller-email" label="Your seller email" error={state.error}>
        <Input
          id="seller-email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="name@example.com"
          maxLength={254}
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          {...errorProps("seller-email", state.error)}
        />
      </Field>
      <Button
        type="submit"
        disabled={pending}
        className="h-11 w-full text-base"
      >
        {pending ? "Opening Stripe…" : "Connect with Stripe"}
      </Button>
    </form>
  )
}
