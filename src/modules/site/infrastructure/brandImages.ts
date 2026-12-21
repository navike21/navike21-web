import 'server-only'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

/** The official isotype from public/brand, for images rendered at build time. */
export const readIsotype = async (): Promise<string> => {
  const svg = await readFile(
    join(process.cwd(), 'public/brand/isotipo-navike21.svg'),
  )
  return `data:image/svg+xml;base64,${svg.toString('base64')}`
}
