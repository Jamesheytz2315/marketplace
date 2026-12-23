"use client"

import { useRouter } from "next/navigation"
import { useEffect } from "react"

/** Reloads the page's data every 2 seconds, for up to a minute. */
export function RefreshUntilReady() {
  const router = useRouter()
  useEffect(() => {
    let left = 30
    const timer = setInterval(() => {
      router.refresh()
      if (--left === 0) clearInterval(timer)
    }, 2000)
    return () => clearInterval(timer)
  }, [router])
  return null
}
