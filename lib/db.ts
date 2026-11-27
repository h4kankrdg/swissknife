import 'server-only'
import { neon, type NeonQueryFunction } from '@neondatabase/serverless'

let client: NeonQueryFunction<false, false> | null | undefined

/**
 * The Neon SQL client, or null when DATABASE_URL is not set. Callers must
 * handle null so the public site keeps working without a database.
 */
export function getSql(): NeonQueryFunction<false, false> | null {
  if (client === undefined) {
    const url = process.env.DATABASE_URL
    client = url ? neon(url) : null
  }
  return client
}
