import Link from "next/link"
import { Logo } from "@/components/logo"
import { Notice } from "@/components/notice"

export default function NotFound() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-5">
      <Logo />
      <div className="mt-6">
        <Notice title="This page isn't here">
          <p>The listing may have been removed, or the link may be wrong.</p>
          <Link
            href="/"
            className="mt-3 inline-block font-medium text-primary-strong underline"
          >
            See all listings
          </Link>
        </Notice>
      </div>
    </main>
  )
}
