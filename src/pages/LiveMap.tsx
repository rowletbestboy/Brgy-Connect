import { useEffect } from 'react'
import { Circle, MapContainer, Marker, Popup, TileLayer } from 'react-leaflet'
import { fixLeafletDefaultIcons } from '../lib/fixLeafletIcons'
import { useApp } from '../context/AppContext'
import { PriorityBadge } from '../components/PriorityBadge'

const CENTER: [number, number] = [14.676, 121.0437]
const ZOOM = 15

/** Theme-aligned map overlays (primary green stroke, accent pink fill) */
function heatStyle(intensity: number) {
  const fillOpacity = 0.14 * intensity + 0.06
  return {
    color: '#0d9463',
    fillColor: '#f43f77',
    fillOpacity,
    weight: 1,
  }
}

export default function LiveMap() {
  const { state } = useApp()

  useEffect(() => {
    fixLeafletDefaultIcons()
  }, [])

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-canvas-950 dark:text-white md:text-3xl">
          Geo-tagged reports & heat zones
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-canvas-600 dark:text-canvas-400">
          Pins show resident reports. Circles mix{' '}
          <span className="font-medium text-primary-600 dark:text-primary-400">
            primary green
          </span>{' '}
          and{' '}
          <span className="font-medium text-accent-600 dark:text-accent-400">
            accent pink
          </span>{' '}
          to suggest density — swap in Leaflet.heat or a vector tile service
          when you scale up.
        </p>
      </div>

      <div className="overflow-hidden rounded-2xl border border-canvas-200/80 bg-white shadow-lg shadow-canvas-900/[0.06] ring-1 ring-black/[0.02] dark:border-white/[0.08] dark:bg-canvas-900/40 dark:shadow-none dark:ring-white/[0.04]">
        <MapContainer
          center={CENTER}
          zoom={ZOOM}
          className="z-0 h-[420px] w-full md:h-[520px]"
          scrollWheelZoom
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          {state.heatZones.map((z, i) => (
            <Circle
              key={i}
              center={[z.lat, z.lng]}
              radius={z.radius}
              pathOptions={heatStyle(z.intensity)}
            />
          ))}
          {state.reports.map((r) => (
            <Marker key={r.id} position={[r.lat, r.lng]}>
              <Popup>
                <div className="min-w-[200px] text-canvas-800">
                  <p className="font-semibold">{r.title}</p>
                  <PriorityBadge priority={r.priority} />
                  <p className="mt-1 text-xs text-canvas-600">{r.description}</p>
                  <p className="mt-1 text-xs text-canvas-500">
                    {r.supportCount} supports · {r.status.replace('_', ' ')}
                  </p>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="surface-card !p-4">
          <p className="text-xs font-bold uppercase tracking-wider text-canvas-500">
            Legend
          </p>
          <ul className="mt-3 space-y-1.5 text-sm leading-snug text-canvas-700 dark:text-canvas-300">
            <li>Urgent · medium · low (see pin badges)</li>
            <li>
              Pink fill / green edge ≈ hotspot / corridor between issue types
            </li>
          </ul>
        </div>
        <div className="surface-card relative !overflow-hidden !p-4">
          <div className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-primary-400/20 blur-2xl" />
          <p className="text-xs font-bold uppercase tracking-wider text-canvas-500">
            Reports on map
          </p>
          <p className="mt-2 text-3xl font-bold tabular-nums text-canvas-950 dark:text-white">
            {state.reports.length}
          </p>
        </div>
        <div className="surface-card relative !overflow-hidden !p-4">
          <div className="pointer-events-none absolute -right-4 -top-4 h-20 w-20 rounded-full bg-accent-400/25 blur-2xl" />
          <p className="text-xs font-bold uppercase tracking-wider text-canvas-500">
            Supports (sum)
          </p>
          <p className="mt-2 text-3xl font-bold tabular-nums text-canvas-950 dark:text-white">
            {state.reports.reduce((a, r) => a + r.supportCount, 0)}
          </p>
        </div>
      </div>
    </div>
  )
}
