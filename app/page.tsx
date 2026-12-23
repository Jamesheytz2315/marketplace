import { Browse } from "@/components/browse"
import { readSearch } from "@/lib/search"

export default async function HomePage({ searchParams }: PageProps<"/">) {
  return <Browse search={readSearch((await searchParams).q)} />
}
