import L from 'leaflet'
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png'
import markerIcon from 'leaflet/dist/images/marker-icon.png'
import markerShadow from 'leaflet/dist/images/marker-shadow.png'

/** Required so default markers load under Vite bundling. */
export function fixLeafletDefaultIcons(): void {
  const DefaultIcon = L.Icon.Default.prototype as unknown as {
    _getIconUrl?: string
  }
  delete DefaultIcon._getIconUrl
  L.Icon.Default.mergeOptions({
    iconRetinaUrl: markerIcon2x,
    iconUrl: markerIcon,
    shadowUrl: markerShadow,
  })
}
