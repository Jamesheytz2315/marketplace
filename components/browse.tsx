import Link from "next/link"
import { Suspense, type ReactNode } from "react"
import { PlusIcon, SearchIcon } from "lucide-react"
import { CategoryList } from "@/components/category-list"
import { GridSkeleton, ListingGrid } from "@/components/listing-grid"
import { Logo } from "@/components/logo"
import { Notice } from "@/components/notice"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { CATEGORIES, findCategory } from "@/lib/categories"
import { fetchListings, type ListingCard } from "@/lib/listings"
import { NOT_CONNECTED, supabase } from "@/lib/supabase"
import { cn } from "@/lib/utils"

/** The home page, or one category's page when `category` is a slug. */
export function Browse({
  category,
  search,
}: {
  category?: string
  search: string
}) {
  const name = findCategory(category)?.name
  const path = category ? `/category/${category}` : "/"

  return (
    <div className="mx-auto max-w-[1600px] px-4 py-5 lg:grid lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-8 lg:px-6">
      <aside className="lg:sticky lg:top-5 lg:max-h-[calc(100dvh-2.5rem)] lg:self-start lg:overflow-y-auto lg:[scrollbar-color:var(--color-border)_transparent] lg:[scrollbar-width:thin] lg:p-1">
        <div className="flex items-center justify-between gap-4 lg:block">
          <Logo />
          <Button asChild size="lg" className="lg:mt-5 lg:w-full">
            <Link href="/create">
              <PlusIcon aria-hidden />
              Create new listing
            </Link>
          </Button>
        </div>

        <nav aria-label="Categories" className="mt-5 lg:mt-7">
          <h2 className="mb-2 hidden text-lg font-bold lg:block">Categories</h2>
          <CategoryList current={path}>
            <CategoryTab href="/" active={!category} search={search}>
              All listings
            </CategoryTab>
            {CATEGORIES.map(({ slug, name }) => (
              <CategoryTab
                key={slug}
                href={`/category/${slug}`}
                active={slug === category}
                search={search}
              >
                {name}
              </CategoryTab>
            ))}
          </CategoryList>
        </nav>
      </aside>

      <main className="mt-4 lg:mt-1">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
          <h1 className="text-2xl font-bold tracking-tight">
            {name ?? (search ? "Search results" : "Today's picks")}
          </h1>
          <form
            key={`${path}?${search}`}
            action={path}
            role="search"
            className="flex w-full gap-2 sm:w-96"
          >
            <Input
              type="search"
              name="q"
              defaultValue={search}
              maxLength={100}
              aria-label={name ? `Search in ${name}` : "Search listings"}
              placeholder={name ? `Search in ${name}` : "Search listings"}
            />
            <Button type="submit" className="h-11">
              <SearchIcon aria-hidden />
              Search
            </Button>
          </form>
        </div>

        <Suspense key={`${path}?${search}`} fallback={<GridSkeleton />}>
          <Results category={category} search={search} />
        </Suspense>
      </main>
    </div>
  )
}

function CategoryTab({
  href,
  active,
  search,
  children,
}: {
  href: string
  active: boolean
  search: string
  children: ReactNode
}) {
  return (
    <li className="shrink-0">
      <Link
        // Changing category keeps the search.
        href={search ? `${href}?q=${encodeURIComponent(search)}` : href}
        aria-current={active ? "page" : undefined}
        className={cn(
          "block rounded-full bg-card px-3.5 py-2 text-sm whitespace-nowrap lg:rounded-md lg:bg-transparent lg:px-2.5 lg:py-1.5",
          active
            ? "bg-accent font-semibold text-accent-foreground lg:bg-accent"
            : "hover:bg-muted lg:hover:bg-muted"
        )}
      >
        {children}
      </Link>
    </li>
  )
}

async function Results({
  category,
  search,
}: {
  category?: string
  search: string
}) {
  if (!supabase)
    return (
      <Notice alert title="Not connected">
        {NOT_CONNECTED}
      </Notice>
    )

  let listings: ListingCard[]
  try {
    listings = await fetchListings({ category, search })
  } catch (error) {
    console.error("Could not load listings", error)
    return (
      <Notice alert title="Listings couldn't be loaded">
        Refresh the page to try again.
      </Notice>
    )
  }

  if (listings.length > 0) return <ListingGrid listings={listings} />

  const name = findCategory(category)?.name
  if (search)
    return (
      <Notice title={`Nothing matches “${search}”`}>
        <p>Try a different word, or fewer words.</p>
        {name && (
          <Link
            href={`/?q=${encodeURIComponent(search)}`}
            className="mt-3 inline-block font-medium text-primary-strong underline"
          >
            Search all categories
          </Link>
        )}
      </Notice>
    )
  return (
    <Notice title={name ? `Nothing in ${name} yet` : "No listings yet"}>
      <Link
        href={
          category ? `/create/item?category=${category}` : "/create/item"
        }
        className="font-medium text-primary-strong underline"
      >
        Create the first listing
      </Link>
    </Notice>
  )
}
