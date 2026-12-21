import { readIsotype } from '@modules/site/infrastructure/brandImages'
import { ImageResponse } from 'next/og'

export const size = { width: 180, height: 180 }
export const contentType = 'image/png'

/** Home screen icon for iPhone and iPad; also the logo in the JSON-LD. */
export default async function AppleIcon() {
  const isotype = await readIsotype()

  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#0b1020',
      }}
    >
      {/* oxlint-disable-next-line nextjs/no-img-element -- ImageResponse renders plain img */}
      <img src={isotype} width={132} height={132} alt="" />
    </div>,
    size,
  )
}
