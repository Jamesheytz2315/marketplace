import type { Metadata } from "next"
import { CreateForm } from "@/components/create-form"
import { findCategory } from "@/lib/categories"

export const metadata: Metadata = { title: "Item for sale" }

export default async function CreateItemPage({
  searchParams,
}: PageProps<"/create/item">) {
  const { category, multiple } = await searchParams
  const initialCategory =
    findCategory(typeof category === "string" ? category : null)?.slug ?? ""

  return (
    <CreateForm
      // Starts a fresh form when the listing type changes.
      key={`${initialCategory}:${multiple}`}
      initialCategory={initialCategory}
      multiple={multiple === "1"}
    />
  )
}
