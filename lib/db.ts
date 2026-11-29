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

/**
 * Run a read, retrying brief failures (such as the database waking up).
 * Only use this for reads: a retried write could happen twice.
 */
export async function readWithRetry<T>(read: () => Promise<T>, attempts = 3): Promise<T> {
  for (let attempt = 1; ; attempt++) {
    try {
      return await read()
    } catch (e) {
      if (attempt >= attempts) throw e
      await new Promise((resolve) => setTimeout(resolve, 250 * attempt))
    }
  }
}
