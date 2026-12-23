import type { Metadata } from "next"
import { CreateShell } from "@/components/create-shell"
import { YourListings } from "@/components/your-listings"

export const metadata: Metadata = { title: "Your listings" }

export default function YourListingsPage() {
  return (
    <CreateShell current="/your-listings">
      <h1 className="text-2xl font-bold tracking-tight">Your listings</h1>
      <p className="mt-1 mb-6 text-sm text-muted-foreground">
        Listings you created in this browser.
      </p>
      <YourListings />
    </CreateShell>
  )
}
