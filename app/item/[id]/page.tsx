import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { cache } from "react"
import { ListingDetails } from "@/components/listing-details"
import { Logo } from "@/components/logo"
import { MessageSeller } from "@/components/message-seller"
import { fetchListing, formatPrice, timeAgo } from "@/lib/listings"
import { photoUrl } from "@/lib/photos"

const getListing = cache(fetchListing)

export async function generateMetadata({
  params,
}: PageProps<"/item/[id]">): Promise<Metadata> {
  const listing = await getListing((await params).id)
  if (!listing) return { title: "Listing not found" }
  return {
    title: `${listing.title}, ${formatPrice(listing.price)}`,
    description: listing.description.slice(0, 160),
    openGraph: { images: [photoUrl(listing.image_path)] },
  }
}

export default async function ItemPage({ params }: PageProps<"/item/[id]">) {
  const listing = await getListing((await params).id)
  if (!listing) notFound()

  return (
    <div className="mx-auto max-w-[1600px] px-4 py-5 lg:px-6">
      <Logo />
      <main className="mt-4 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-8">
        <div className="grid place-items-center overflow-hidden rounded-xl bg-muted lg:h-[calc(100dvh-9rem)] lg:min-h-96">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={photoUrl(listing.image_path)}
            alt={listing.title}
            className="max-h-[70dvh] w-full object-contain lg:h-full lg:max-h-full lg:min-h-0"
          />
        </div>
        <ListingDetails
          title={listing.title}
          price={formatPrice(listing.price)}
          listed={timeAgo(listing.created_at)}
          location={listing.location}
          category={listing.category}
          description={listing.description}
          seller={
            <a
              href={`mailto:${encodeURIComponent(listing.seller_email)}`}
              className="text-primary-strong underline"
            >
              {listing.seller_email}
            </a>
          }
        >
          <MessageSeller listingId={listing.id} />
        </ListingDetails>
      </main>
    </div>
  )
}
