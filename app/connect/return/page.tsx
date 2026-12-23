import type { Metadata } from "next"
import Link from "next/link"
import { CreateShell } from "@/components/create-shell"
import { Notice } from "@/components/notice"
import { RefreshUntilReady } from "@/components/refresh-until-ready"
import { Button } from "@/components/ui/button"
import { isKnownAccount, syncAccount } from "@/lib/payments"

export const metadata: Metadata = { title: "Stripe setup" }

/** Stripe sends sellers here when they finish or leave its sign-up. */
async function readStatus(account: unknown) {
  if (typeof account !== "string" || !/^acct_\w+$/.test(account))
    return "unknown"
  try {
    if (!(await isKnownAccount(account))) return "unknown"
    return (await syncAccount(account)) ? "ready" : "unfinished"
  } catch (error) {
    console.error("Could not check the Stripe account", error)
    return "failed"
  }
}

export default async function ConnectReturnPage({
  searchParams,
}: PageProps<"/connect/return">) {
  const status = await readStatus((await searchParams).account)
  return (
    <CreateShell current="/connect">
      {status === "ready" ? (
        <Notice title="You're connected to Stripe">
          <p>Your listings now have a Buy Now button.</p>
          <Button asChild size="lg" className="mt-5">
            <Link href="/">See all listings</Link>
          </Button>
        </Notice>
      ) : status === "unfinished" ? (
        <Notice title="Stripe isn't ready yet">
          <p>
            Stripe may still be checking your details, or need a few more. This
            page updates by itself. If nothing changes, continue the setup.
          </p>
          <Button asChild size="lg" className="mt-5">
            <Link href="/connect">Continue setup</Link>
          </Button>
          <RefreshUntilReady />
        </Notice>
      ) : (
        <Notice alert title="We couldn't check your Stripe account">
          <Link
            href="/connect"
            className="font-medium text-primary-strong underline"
          >
            Go back and enter your email again
          </Link>
        </Notice>
      )}
    </CreateShell>
  )
}
