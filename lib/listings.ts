import { supabase } from "@/lib/supabase"

export type Listing = {
  id: string
  title: string
  description: string
  price: number
  category: string
  seller_email: string
  location: string
  image_path: string
  created_at: string
  sold_at: string | null
  /** The seller takes payments and the item is still for sale. */
  can_buy: boolean
}

export type ListingCard = Pick<
  Listing,
  "id" | "title" | "price" | "location" | "image_path" | "sold_at" | "can_buy"
>

export type NewListing = Omit<
  Listing,
  "id" | "created_at" | "sold_at" | "can_buy"
>

/** The database enforces the same limits. */
export const LIMITS = {
  title: 100,
  description: 2000,
  location: 100,
  email: 254,
  message: 1000,
  price: 99_999_999.99,
}
export const DEFAULT_LOCATION = "Palo Alto, CA"

const CARD_COLUMNS = 
  "id, title, price, location, image_path, sold_at, can_buy"
const COLUMNS = `${CARD_COLUMNS}, description, category, seller_email, created_at`
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i

function client() {
  if (!supabase) throw new Error("Supabase is not configured")
  return supabase
}

/** Newest first. Every word of `search` must appear in the title or description. */
export async function fetchListings(filter: {
  category?: string
  search?: string
}): Promise<ListingCard[]> {
  let query = client()
    .from("listings")
    .select(CARD_COLUMNS)
    .order("created_at", { ascending: false })
  if (filter.category) query = query.eq("category", filter.category)
  for (const word of (filter.search ?? "").split(/\s+/).filter(Boolean)) {
    // %, _ and \ are special in a pattern, so match them literally.
    query = query.ilike("search_text", `%${word.replace(/[\\%_]/g, "\\$&")}%`)
  }
  const { data, error } = await query
  if (error) throw error
  return data
}

export async function fetchListingsById(ids: string[]): Promise<ListingCard[]> {
  const { data, error } = await client()
    .from("listings")
    .select(CARD_COLUMNS)
    .in("id", ids)
    .order("created_at", { ascending: false })
  if (error) throw error
  return data
}

export async function fetchListing(id: string): Promise<Listing | null> {
  if (!UUID.test(id)) return null
  const { data, error } = await client()
    .from("listings")
    .select(COLUMNS)
    .eq("id", id)
    .maybeSingle()
  if (error) throw error
  return data
}

/** Saves the listing and returns its id. */
export async function createListing(listing: NewListing): Promise<string> {
  const { data, error } = await client()
    .from("listings")
    .insert(listing)
    .select("id")
    .single()
  if (error) throw error
  return data.id
}

/** Visitors can add messages but never read them, so nothing is selected back. */
export async function sendMessage(message: {
  listing_id: string
  buyer_email: string
  message: string
}) {
  const { error } = await client().from("messages").insert(message)
  if (error) throw error
}

export function isEmail(text: string) {
  return text.length <= LIMITS.email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text)
}

/** Reads "1,200.50" or "$20" as a number, or null if it isn't a valid price. */
export function parsePrice(text: string): number | null {
  const cleaned = text.trim().replace(/^\$/, "").replace(/,/g, "")
  if (!/^\d+(\.\d{1,2})?$/.test(cleaned)) return null
  const price = Number(cleaned)
  return price <= LIMITS.price ? price : null
}

export function formatPrice(price: number) {
  if (price === 0) return "Free"
  return price.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: Number.isInteger(price) ? 0 : 2,
  })
}

export function timeAgo(iso: string) {
  const minutes = Math.floor((Date.now() - Date.parse(iso)) / 60_000)
  if (minutes < 1) return "just now"
  for (const [unit, size] of [
    ["week", 10_080],
    ["day", 1_440],
    ["hour", 60],
    ["minute", 1],
  ] as const) {
    const count = Math.floor(minutes / size)
    if (count >= 1) return `${count} ${unit}${count === 1 ? "" : "s"} ago`
  }
  return "just now"
}
