"use client"

import { useState, type FormEvent } from "react"
import { Button } from "@/components/ui/button"
import { errorProps, Field } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { isEmail, LIMITS, sendMessage } from "@/lib/listings"

type Errors = { email?: string; message?: string }

export function MessageSeller({ listingId }: { listingId: string }) {
  const [email, setEmail] = useState("")
  const [message, setMessage] = useState("Hi, is this still available?")
  const [errors, setErrors] = useState<Errors>({})
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "failed">(
    "idle"
  )

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (status === "sending") return
    const found: Errors = {}
    if (!isEmail(email.trim()))
      found.email = "Enter your email, like name@example.com."
    if (!message.trim()) found.message = "Write a message to the seller."
    setErrors(found)
    if (found.email || found.message) {
      document
        .getElementById(found.email ? "buyer-email" : "buyer-message")
        ?.focus()
      return
    }

    setStatus("sending")
    try {
      await sendMessage({
        listing_id: listingId,
        buyer_email: email.trim(),
        message: message.trim(),
      })
      setStatus("sent")
    } catch (error) {
      console.error("Could not save the message", error)
      setStatus("failed")
    }
  }

  if (status === "sent")
    return (
      <div role="status" className="rounded-lg bg-accent p-4 text-sm">
        <p className="font-semibold text-accent-foreground">Message sent</p>
        <p className="mt-1">
          It&apos;s saved for the seller with your email, {email.trim()}.
        </p>
        <button
          type="button"
          className="mt-3 font-medium text-primary-strong underline"
          onClick={() => {
            setMessage("")
            setStatus("idle")
          }}
        >
          Send another
        </button>
      </div>
    )

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <h2 className="font-semibold">Send seller a message</h2>
      <Field id="buyer-email" label="Your email" error={errors.email}>
        <Input
          id="buyer-email"
          type="email"
          autoComplete="email"
          placeholder="name@example.com"
          maxLength={LIMITS.email}
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          {...errorProps("buyer-email", errors.email)}
        />
      </Field>
      <Field id="buyer-message" label="Message" error={errors.message}>
        <Textarea
          id="buyer-message"
          className="min-h-28"
          maxLength={LIMITS.message}
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          {...errorProps("buyer-message", errors.message)}
        />
      </Field>
      {status === "failed" && (
        <p role="alert" className="text-sm text-destructive">
          Your message wasn&apos;t sent. Check your connection and try again.
        </p>
      )}
      <Button
        type="submit"
        disabled={status === "sending"}
        className="h-11 w-full text-base"
      >
        {status === "sending" ? "Sending…" : "Message Seller"}
      </Button>
    </form>
  )
}
