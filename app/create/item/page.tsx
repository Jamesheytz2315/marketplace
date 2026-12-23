import type { Metadata } from "next"
import { CreateForm } from "@/components/create-form"
import { findCategory } from "@/lib/categories"

export const metadata: Metadata = { title: "Item for sale" }

export default async function CreateItemPage({
  searchParams,
}: PageProps<"/create/item">) {
  const { category, multiple } = await searchParams
  return (
    <CreateForm
      initialCategory={
        findCategory(typeof category === "string" ? category : null)?.slug ?? ""
      }
      multiple={multiple === "1"}
    />
  )
}
