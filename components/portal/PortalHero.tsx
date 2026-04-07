import { formatDateRange } from '@/lib/utils'

interface Props {
  name: string
  destination: string
  travelStart: string
  travelEnd: string
  coverImageUrl: string | null
}

export function PortalHero({ name, destination, travelStart, travelEnd, coverImageUrl }: Props) {
  return (
    <div className="relative w-full h-72 md:h-96 overflow-hidden">
      {/* Background */}
      {coverImageUrl ? (
        <img
          src={coverImageUrl}
          alt={destination}
          className="absolute inset-0 w-full h-full object-cover"
        />
      ) : (
        <div
          className="absolute inset-0"
          style={{
            background: 'linear-gradient(135deg, #09282B 0%, #104146 50%, #325A5E 100%)',
          }}
        />
      )}

      {/* Gradient overlay */}
      <div
        className="absolute inset-0"
        style={{
          background: 'linear-gradient(to top, rgba(9,40,43,0.98) 0%, rgba(9,40,43,0.6) 50%, rgba(9,40,43,0.3) 100%)',
        }}
      />

      {/* Noise texture */}
      <div className="absolute inset-0 noise-bg opacity-30" />

      {/* Content */}
      <div className="absolute bottom-0 left-0 right-0 px-6 pb-8 md:px-10 md:pb-10 max-w-4xl mx-auto w-full">
        <p
          className="text-xs font-medium uppercase tracking-widest mb-3"
          style={{ color: '#CCED60' }}
        >
          ✈ Documentos de Viagem
        </p>
        <h1
          className="text-3xl md:text-5xl font-bold leading-tight mb-3"
          style={{
            fontFamily: "'Playfair Display', serif",
            color: '#F8F6F7',
          }}
        >
          {name}
        </h1>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <span style={{ color: '#CCED60' }} className="text-sm font-medium">
            📍 {destination}
          </span>
          <span style={{ color: '#CBD8CE' }} className="text-sm">
            {formatDateRange(travelStart, travelEnd)}
          </span>
        </div>
      </div>
    </div>
  )
}
