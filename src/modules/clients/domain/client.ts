export const CLIENT_LIMITS = {
  name: 60,
  siteUrl: 200,
} as const

/** Everything an editor writes about a client. */
export type ClientContent = {
  readonly name: string
  readonly siteUrl: string | null
  readonly logoMediaId: string | null
}

export type Client = ClientContent & {
  readonly id: string
  /** 1, 2, 3…: the order of the logos in «Confían en nosotros». */
  readonly position: number
  /** Off hides the logo from the site without deleting it. */
  readonly visible: boolean
  readonly updatedAt: Date
}

export const contentOfClient = (client: Client): ClientContent => ({
  name: client.name,
  siteUrl: client.siteUrl,
  logoMediaId: client.logoMediaId,
})

export const tidyClient = (content: ClientContent): ClientContent => ({
  name: content.name.trim(),
  siteUrl: content.siteUrl?.trim() || null,
  logoMediaId: content.logoMediaId,
})

/** "https://www.launion.edu.pe/inicio" → "launion.edu.pe". */
export const siteLabel = (siteUrl: string | null): string | null => {
  if (!siteUrl) return null
  try {
    return new URL(siteUrl).hostname.replace(/^www\./, '')
  } catch {
    return null
  }
}
