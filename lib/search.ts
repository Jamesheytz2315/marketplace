/** Next gives a list when ?q= appears twice, so take the first. */
export function readSearch(q: string | string[] | undefined) {
  return ((Array.isArray(q) ? q[0] : q) ?? "").trim().slice(0, 100)
}
