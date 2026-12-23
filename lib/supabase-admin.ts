import "server-only"
import { createClient } from "@supabase/supabase-js"

const url = process.env.NEXT_PUBLIC_SUPABASE_URL
const key = process.env.SUPABASE_SECRET_KEY?.trim()

/**
 * Uses the secret key, which skips the access rules. Only server code may
 * import this. Null until the key is set.
 */
export const admin =
  url && key
    ? createClient(url, key, { auth: { persistSession: false } })
    : null
