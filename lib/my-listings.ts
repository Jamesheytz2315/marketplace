/** There is no login, so this browser remembers which listings it created. */
const KEY = "marketplace:my-listings"

export function myListingIds(): string[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? "[]")
    return Array.isArray(saved)
      ? saved.filter((id) => typeof id === "string")
      : []
  } catch {
    return []
  }
}

export function rememberListing(id: string) {
  try {
    localStorage.setItem(KEY, JSON.stringify([id, ...myListingIds()].slice(0, 100)))
  } catch {
    // Storage can be blocked or full. The listing itself is already saved.
  }
}
