"use client"

import { useEffect, useRef, type ReactNode } from "react"

/** The category tabs. Scrolls the list so the chosen one is in view. */
export function CategoryList({
  current,
  children,
}: {
  current: string
  children: ReactNode
}) {
  const list = useRef<HTMLUListElement>(null)

  useEffect(() => {
    const row = list.current
    const tab = row?.querySelector("[aria-current]")?.getBoundingClientRect()
    if (!row || !tab) return
    // A sideways row on phones.
    const view = row.getBoundingClientRect()
    row.scrollLeft += tab.left + tab.width / 2 - (view.left + view.width / 2)
    // A sidebar that scrolls on short, wide screens.
    const sidebar = row.closest("aside")
    if (sidebar) {
      const below = tab.bottom - sidebar.getBoundingClientRect().bottom
      if (below > 0) sidebar.scrollTop += below + 8
    }
  }, [current])

  return (
    <ul
      ref={list}
      className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-2 [scrollbar-width:none] lg:mx-0 lg:block lg:px-0"
    >
      {children}
    </ul>
  )
}
