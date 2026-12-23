import Link from "next/link"
import type { ReactNode } from "react"
import { CircleHelpIcon, CreditCardIcon, TagIcon, TagsIcon, XIcon } from "lucide-react"
import { Logo } from "@/components/logo"
import { cn } from "@/lib/utils"

const LINKS = [
  { href: "/create", label: "Choose listing type", icon: TagIcon },
  { href: "/your-listings", label: "Your listings", icon: TagsIcon },
  { href: "/connect", label: "Get paid with Stripe", icon: CreditCardIcon },
  { href: "/seller-help", label: "Seller help", icon: CircleHelpIcon },
]

/** The white side panel and content area of the "Create new listing" pages. */
export function CreateShell({
  current,
  children,
}: {
  current: string
  children: ReactNode
}) {
  return (
    <div className="lg:grid lg:min-h-dvh lg:grid-cols-[320px_minmax(0,1fr)]">
      <aside className="bg-card p-5">
        <div className="flex items-start gap-4">
          <Link
            href="/"
            aria-label="Close and see all listings"
            className="grid size-11 place-items-center rounded-full bg-muted-foreground text-white hover:bg-foreground"
          >
            <XIcon aria-hidden />
          </Link>
          <Logo />
        </div>
        <h2 className="mt-6 text-xl font-bold">Create new listing</h2>
        <ul className="mt-3 space-y-1">
          {LINKS.map(({ href, label, icon: Icon }) => (
            <li key={href}>
              <Link
                href={href}
                aria-current={href === current ? "page" : undefined}
                className={cn(
                  "flex items-center gap-3 rounded-lg p-2 font-medium",
                  href === current ? "bg-background" : "hover:bg-background"
                )}
              >
                <span
                  className={cn(
                    "grid size-9 place-items-center rounded-full",
                    href === current ? "bg-primary text-white" : "bg-muted"
                  )}
                >
                  <Icon aria-hidden className="size-5" />
                </span>
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </aside>
      <main className="px-4 py-8 lg:px-10">{children}</main>
    </div>
  )
}
