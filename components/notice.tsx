import type { ReactNode } from "react"

export function Notice({
  title,
  children,
  alert = false,
}: {
  title: string
  children?: ReactNode
  alert?: boolean
}) {
  return (
    <div
      role={alert ? "alert" : undefined}
      className="rounded-xl bg-card px-6 py-12 text-center"
    >
      <p className="text-lg font-semibold">{title}</p>
      {children && (
        <div className="mx-auto mt-2 max-w-prose text-sm text-muted-foreground">
          {children}
        </div>
      )}
    </div>
  )
}
