import type { ReactNode } from "react"
import { findCategory } from "@/lib/categories"

/** The text beside the photo, shared by a listing's page and the form's preview. */
export function ListingDetails({
  title,
  price,
  listed,
  location,
  category,
  description,
  seller,
  heading: Heading = "h1",
  children,
}: {
  title: string
  price: string
  listed: string
  location: string
  category?: string
  description: string
  seller: ReactNode
  heading?: "h1" | "h3"
  children?: ReactNode
}) {
  const categoryName = findCategory(category)?.name
  return (
    <div className="space-y-6 wrap-anywhere">
      <div>
        <Heading className="text-2xl leading-tight font-bold">{title}</Heading>
        <p className="mt-1 text-2xl font-bold">{price}</p>
        <p className="mt-3 text-sm text-muted-foreground">
          Listed {listed}
          <br />
          in {location}
        </p>
        {categoryName && (
          <p className="mt-2 text-sm text-muted-foreground">
            Category: {categoryName}
          </p>
        )}
      </div>
      <section>
        <h2 className="font-semibold">Description</h2>
        <p className="mt-1 text-sm leading-relaxed whitespace-pre-wrap">
          {description}
        </p>
      </section>
      <section>
        <h2 className="font-semibold">Seller information</h2>
        <p className="mt-1 text-sm">{seller}</p>
      </section>
      {children}
    </div>
  )
}
