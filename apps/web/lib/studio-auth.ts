import { createClient } from "@supabase/supabase-js"

let client: ReturnType<typeof createClient> | undefined
export function studioAuth() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  if (url && key && process.env.NEXT_PUBLIC_API_URL && !client)
    client = createClient(url, key, { auth: { flowType: "pkce" } })
  return client
}
