import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { cache } from "react"
import { BuyNow } from "@/components/buy-now"
import { ListingDetails } from "@/components/listing-details"
import { Logo } from "@/components/logo"
import { MessageSeller } from "@/components/message-seller"
import { fetchListing, formatPrice, timeAgo, type Listing } from "@/lib/listings"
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
          <Purchase listing={listing} />
        </ListingDetails>
      </main>
    </div>
  )
}

function Purchase({ listing }: { listing: Listing }) {
  if (listing.sold_at)
    return (
      <div className="rounded-lg bg-muted p-4 text-sm">
        <p className="text-lg font-bold">Sold</p>
        <p className="mt-1">This item has been bought.</p>
      </div>
    )
  return (
    <>
      {listing.can_buy ? (
        <BuyNow listingId={listing.id} price={formatPrice(listing.price)} />
      ) : (
        listing.price > 0 && (
          <p className="rounded-lg bg-muted p-4 text-sm">
            This seller doesn&apos;t take online payments yet, so message them
            instead. Is this yours?{" "}
            <Link
              href="/connect"
              className="font-medium text-primary-strong underline"
            >
              Connect with Stripe
            </Link>
          </p>
        )
      )}
      <MessageSeller listingId={listing.id} />
    </>
  )
}
