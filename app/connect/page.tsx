import type { Metadata } from "next"
import { ConnectForm } from "@/components/connect-form"
import { CreateShell } from "@/components/create-shell"
import { PLATFORM_FEE_PERCENT } from "@/lib/stripe"

export const metadata: Metadata = { title: "Get paid with Stripe" }

export default async function ConnectPage({
  searchParams,
}: PageProps<"/connect">) {
  const { expired } = await searchParams
  return (
    <CreateShell current="/connect">
      <div className="max-w-md">
        <h1 className="text-2xl font-bold tracking-tight">
          Get paid with Stripe
        </h1>
        <p className="mt-2 mb-6 leading-relaxed text-muted-foreground">
          Use the same email as on your listings. Once Stripe has your details,
          all of them get a Buy Now button. You receive the price minus our{" "}
          {PLATFORM_FEE_PERCENT}% fee and Stripe&apos;s card fee.
        </p>
        {expired && (
          <p role="alert" className="mb-4 rounded-lg bg-accent p-3 text-sm">
            That Stripe link has expired. Enter your email to get a new one.
          </p>
        )}
        <ConnectForm />
        <p className="mt-6 text-sm text-muted-foreground">
          This site runs in Stripe&apos;s test mode. Use Stripe&apos;s test
          details, not your real ones.
        </p>
      </div>
    </CreateShell>
  )
}
