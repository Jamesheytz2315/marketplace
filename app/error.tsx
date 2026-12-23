"use client"

import { Notice } from "@/components/notice"

export default function ErrorPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <Notice alert title="Something went wrong">
        {/* A full reload, because the failed data came from the server. */}
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="font-medium text-primary-strong underline"
        >
          Try again
        </button>
      </Notice>
    </main>
  )
}
