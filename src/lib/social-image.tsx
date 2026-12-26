import { ImageResponse } from 'next/og'

export const socialImageSize = { width: 1200, height: 630 }

/** The preview shown when a page is shared: a small label above one large title. */
export function socialImage({
  label,
  title,
}: {
  label: string
  title: string
}) {
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 60,
        background: '#070708',
        color: '#f2f2f4',
      }}
    >
      <div
        style={{
          display: 'flex',
          padding: '12px 26px',
          borderRadius: 999,
          border: '1px solid rgba(255,255,255,0.18)',
          background: 'rgba(255,255,255,0.06)',
          fontSize: 26,
          color: 'rgba(242,242,244,0.8)',
        }}
      >
        {label}
      </div>
      <div
        style={{
          display: 'flex',
          marginTop: 36,
          textAlign: 'center',
          fontSize: title.length > 20 ? 84 : 120,
          letterSpacing: '-0.05em',
        }}
      >
        {title}
      </div>
    </div>,
    socialImageSize,
  )
}
