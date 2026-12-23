import Link from "next/link"

export function Logo() {
  return (
    <Link href="/" className="inline-block rounded-sm">
      <span
        aria-hidden
        className="grid size-11 place-items-center rounded-full bg-primary text-2xl font-extrabold text-white"
      >
        F
      </span>
      <span className="mt-1.5 block text-xl font-bold tracking-tight">
        Marketplace
      </span>
    </Link>
  )
}
