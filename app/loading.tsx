import { GridSkeleton } from "@/components/listing-grid"

export default function Loading() {
  return (
    <div className="mx-auto max-w-[1600px] px-4 py-24 lg:pr-6 lg:pl-[288px]">
      <GridSkeleton />
    </div>
  )
}
