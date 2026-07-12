import { MapContainer, TileLayer, ZoomControl } from "react-leaflet";
import type { ReactNode } from "react";
import type { MapType } from "../types/geography";

const TURKEY_CENTER: [number, number] = [39.0, 35.0];
const TURKEY_ZOOM = 6;

const tileLayers: Record<MapType, { url: string; attribution: string; label: string }> = {
  political: {
    url: "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png",
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>',
    label: "Siyasi",
  },
  terrain: {
    url: "https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png",
    attribution:
      'Map data: &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors, SRTM | Tiles: &copy; <a href="https://opentopomap.org">OpenTopoMap</a>',
    label: "Yükseklik",
  },
  satellite: {
    url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
    attribution:
      "Tiles &copy; Esri &mdash; Source: Esri, Maxar, Earthstar Geographics, and the GIS User Community",
    label: "Uydu/Dağlar",
  },
};

type MapViewProps = {
  children?: ReactNode;
  mapType: MapType;
  onMapTypeChange?: (type: MapType) => void;
};

export default function MapView({ children, mapType }: MapViewProps) {
  const layer = tileLayers[mapType];

  return (
    <MapContainer
      center={TURKEY_CENTER}
      zoom={TURKEY_ZOOM}
      zoomControl={false}
      className="h-full w-full"
      minZoom={5}
      maxZoom={15}
      preferCanvas={true}
      worldCopyJump={false}
      maxBounds={[
        [34, 24],
        [43, 48],
      ]}
    >
      <TileLayer
        key={mapType}
        attribution={layer.attribution}
        url={layer.url}
      />
      <ZoomControl position="bottomright" />
      {children}
    </MapContainer>
  );
}

export { tileLayers };
