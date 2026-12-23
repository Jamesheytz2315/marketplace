import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { Browse } from "@/components/browse"
import { findCategory } from "@/lib/categories"
import { readSearch } from "@/lib/search"

export async function generateMetadata({
  params,
}: PageProps<"/category/[slug]">): Promise<Metadata> {
  return { title: findCategory((await params).slug)?.name }
}

export default async function CategoryPage({
  params,
  searchParams,
}: PageProps<"/category/[slug]">) {
  const { slug } = await params
  if (!findCategory(slug)) notFound()
  return <Browse category={slug} search={readSearch((await searchParams).q)} />
}
