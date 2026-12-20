import 'server-only'
import { headers } from 'next/headers'

/** The visitor's address as Vercel forwards it; only its hash is stored. */
export const readSenderIp = async (): Promise<string> => {
  const requestHeaders = await headers()
  const forwarded = requestHeaders.get('x-forwarded-for')?.split(',')[0]?.trim()
  return forwarded || requestHeaders.get('x-real-ip') || 'unknown'
}
