import { createClient } from "@supabase/supabase-js"

const url = process.env.NEXT_PUBLIC_SUPABASE_URL
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

/** Null until both environment variables are set, so pages can say so. */
export const supabase =
  url && key
    ? createClient(url, key, { auth: { persistSession: false } })
    : null

export const NOT_CONNECTED =
  "The marketplace isn't connected to its database yet. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY, then redeploy."
