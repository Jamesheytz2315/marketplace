import Link from "next/link"
import { formatPrice, type ListingCard } from "@/lib/listings"
import { photoUrl } from "@/lib/photos"
import { cn } from "@/lib/utils"

export const GRID =
  "grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 sm:gap-x-4 lg:grid-cols-4 xl:grid-cols-5"

export function ListingGrid({ listings }: { listings: ListingCard[] }) {
  return (
    <ul className={GRID}>
      {listings.map((listing) => (
        <li key={listing.id} className="min-w-0">
          <Link href={`/item/${listing.id}`} className="group block rounded-xl">
            {/* Photos are already shrunk before upload, so no next/image. */}
            <span className="relative block">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={photoUrl(listing.image_path)}
                alt=""
                loading="lazy"
                className={cn(
                  "aspect-square w-full rounded-xl bg-muted object-cover transition-opacity group-hover:opacity-90",
                  listing.sold_at && "opacity-60"
                )}
              />
              {listing.sold_at && (
                <span className="absolute top-2 left-2 rounded-md bg-foreground px-2.5 py-1 text-sm font-semibold text-white">
                  Sold
                </span>
              )}
            </span>
            <p className="mt-2 text-lg leading-tight font-bold">
              {formatPrice(listing.price)}
            </p>
            <p className="mt-0.5 truncate group-hover:underline">
              {listing.title}
            </p>
            <p className="truncate text-sm text-muted-foreground">
              {listing.location}
            </p>
            {listing.can_buy && (
              <p className="mt-1.5 inline-block rounded-md bg-accent px-2 py-0.5 text-sm font-semibold text-accent-foreground">
                Buy Now
              </p>
            )}
          </Link>
        </li>
      ))}
    </ul>
  )
}

export function GridSkeleton() {
  return (
    <div className={GRID} role="status" aria-label="Loading listings">
      {Array.from({ length: 10 }, (_, i) => (
        <div key={i} className="motion-safe:animate-pulse">
          <div className="aspect-square rounded-xl bg-muted" />
          <div className="mt-3 h-4 w-1/3 rounded bg-muted" />
          <div className="mt-2 h-4 w-3/4 rounded bg-muted" />
        </div>
      ))}
    </div>
  )
}
