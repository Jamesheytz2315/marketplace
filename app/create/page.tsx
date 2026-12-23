import type { Metadata } from "next"
import Link from "next/link"
import { CarIcon, HouseIcon, LayersIcon, PackageIcon } from "lucide-react"
import { CreateShell } from "@/components/create-shell"

export const metadata: Metadata = { title: "Create new listing" }

const TYPES = [
  {
    href: "/create/item",
    icon: PackageIcon,
    title: "Item for sale",
    text: "Sell one item with a photo and a price.",
  },
  {
    href: "/create/item?multiple=1",
    icon: LayersIcon,
    title: "Create multiple listings",
    text: "Post several items, one after another.",
  },
  {
    href: "/create/item?category=vehicles",
    icon: CarIcon,
    title: "Vehicle for sale",
    text: "Sell a car, motorbike or other vehicle.",
  },
  {
    href: "/create/item?category=property-rentals",
    icon: HouseIcon,
    title: "Home for sale or rent",
    text: "List a house, apartment or room.",
  },
]

export default function ChooseTypePage() {
  return (
    <CreateShell current="/create">
      <div className="mx-auto max-w-5xl lg:pt-[18dvh]">
        <h1 className="text-2xl font-bold tracking-tight">
          Choose listing type
        </h1>
        <ul className="mt-5 grid grid-cols-2 gap-4 xl:grid-cols-4">
          {TYPES.map(({ href, icon: Icon, title, text }) => (
            <li key={href}>
              <Link
                href={href}
                className="block h-full rounded-xl bg-card px-4 py-7 text-center transition-shadow hover:shadow-md"
              >
                <span className="mx-auto grid size-14 place-items-center rounded-full bg-accent text-accent-foreground">
                  <Icon aria-hidden className="size-7" />
                </span>
                <span className="mt-4 block font-semibold">{title}</span>
                <span className="mt-1.5 block text-sm text-muted-foreground">
                  {text}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </CreateShell>
  )
}
