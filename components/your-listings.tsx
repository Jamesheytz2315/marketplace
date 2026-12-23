"use client"

import Link from "next/link"
import { useEffect, useState } from "react"
import { GridSkeleton, ListingGrid } from "@/components/listing-grid"
import { Notice } from "@/components/notice"
import { fetchListingsById, type ListingCard } from "@/lib/listings"
import { myListingIds } from "@/lib/my-listings"

export function YourListings() {
  const [listings, setListings] = useState<ListingCard[] | "failed" | null>(
    null
  )

  useEffect(() => {
    let open = true
    async function load() {
      const ids = myListingIds()
      return ids.length > 0 ? fetchListingsById(ids) : []
    }
    load().then(
      (found) => open && setListings(found),
      (error) => {
        console.error("Could not load your listings", error)
        if (open) setListings("failed")
      }
    )
    return () => {
      open = false
    }
  }, [])

  if (listings === null) return <GridSkeleton />
  if (listings === "failed")
    return (
      <Notice alert title="Your listings couldn't be loaded">
        Refresh the page to try again.
      </Notice>
    )
  if (listings.length === 0)
    return (
      <Notice title="You haven't listed anything yet">
        <Link
          href="/create/item"
          className="font-medium text-primary-strong underline"
        >
          Create a listing
        </Link>
      </Notice>
    )
  return <ListingGrid listings={listings} />
}
