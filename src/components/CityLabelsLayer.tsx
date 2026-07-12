import { Marker } from "react-leaflet";
import L from "leaflet";

// All 81 province centers of Turkey
const provinces: { name: string; lat: number; lng: number }[] = [
  { name: "Adana", lat: 37.0, lng: 35.3213 },
  { name: "Adıyaman", lat: 37.7648, lng: 38.2786 },
  { name: "Afyonkarahisar", lat: 38.7507, lng: 30.5567 },
  { name: "Ağrı", lat: 39.7191, lng: 43.0503 },
  { name: "Aksaray", lat: 38.3687, lng: 34.037 },
  { name: "Amasya", lat: 40.6499, lng: 35.8353 },
  { name: "Ankara", lat: 39.9334, lng: 32.8597 },
  { name: "Antalya", lat: 36.8969, lng: 30.7133 },
  { name: "Ardahan", lat: 41.1105, lng: 42.7022 },
  { name: "Artvin", lat: 41.1828, lng: 41.8183 },
  { name: "Aydın", lat: 37.856, lng: 27.8416 },
  { name: "Balıkesir", lat: 39.6484, lng: 27.8826 },
  { name: "Bartın", lat: 41.6358, lng: 32.3375 },
  { name: "Batman", lat: 37.8812, lng: 41.1351 },
  { name: "Bayburt", lat: 40.2552, lng: 40.2255 },
  { name: "Bilecik", lat: 40.1426, lng: 29.9792 },
  { name: "Bingöl", lat: 38.8847, lng: 40.4986 },
  { name: "Bitlis", lat: 38.4011, lng: 42.108 },
  { name: "Bolu", lat: 40.7392, lng: 31.6084 },
  { name: "Burdur", lat: 37.7203, lng: 30.2908 },
  { name: "Bursa", lat: 40.1885, lng: 29.061 },
  { name: "Çanakkale", lat: 40.1553, lng: 26.4142 },
  { name: "Çankırı", lat: 40.6013, lng: 33.6134 },
  { name: "Çorum", lat: 40.5499, lng: 34.9533 },
  { name: "Denizli", lat: 37.7765, lng: 29.0864 },
  { name: "Diyarbakır", lat: 37.9144, lng: 40.2306 },
  { name: "Düzce", lat: 40.8438, lng: 31.1565 },
  { name: "Edirne", lat: 41.6764, lng: 26.5559 },
  { name: "Elazığ", lat: 38.681, lng: 39.2264 },
  { name: "Erzincan", lat: 39.7464, lng: 39.4914 },
  { name: "Erzurum", lat: 39.9043, lng: 41.2679 },
  { name: "Eskişehir", lat: 39.7765, lng: 30.5206 },
  { name: "Gaziantep", lat: 37.0662, lng: 37.3833 },
  { name: "Giresun", lat: 40.9128, lng: 38.3895 },
  { name: "Gümüşhane", lat: 40.4386, lng: 39.5086 },
  { name: "Hakkari", lat: 37.5742, lng: 43.7408 },
  { name: "Hatay", lat: 36.4018, lng: 36.3498 },
  { name: "Iğdır", lat: 39.9237, lng: 44.045 },
  { name: "Isparta", lat: 37.7648, lng: 30.5566 },
  { name: "İstanbul", lat: 41.0086, lng: 28.9784 },
  { name: "İzmir", lat: 38.4237, lng: 27.1428 },
  { name: "Kahramanmaraş", lat: 37.5858, lng: 36.9371 },
  { name: "Karabük", lat: 41.2061, lng: 32.6204 },
  { name: "Karaman", lat: 37.1759, lng: 33.2287 },
  { name: "Kars", lat: 40.6013, lng: 43.0975 },
  { name: "Kastamonu", lat: 41.3887, lng: 33.7827 },
  { name: "Kayseri", lat: 38.7332, lng: 35.4853 },
  { name: "Kırıkkale", lat: 39.8468, lng: 33.5153 },
  { name: "Kırklareli", lat: 41.7333, lng: 27.2167 },
  { name: "Kırşehir", lat: 39.1425, lng: 34.1709 },
  { name: "Kilis", lat: 36.7184, lng: 37.1212 },
  { name: "Kocaeli", lat: 40.8533, lng: 29.8815 },
  { name: "Konya", lat: 37.8714, lng: 32.4847 },
  { name: "Kütahya", lat: 39.4242, lng: 29.9833 },
  { name: "Malatya", lat: 38.3552, lng: 38.3095 },
  { name: "Manisa", lat: 38.6191, lng: 27.4289 },
  { name: "Mardin", lat: 37.3122, lng: 40.734 },
  { name: "Mersin", lat: 36.8121, lng: 34.6415 },
  { name: "Muğla", lat: 37.2144, lng: 28.3636 },
  { name: "Muş", lat: 38.7432, lng: 41.5065 },
  { name: "Nevşehir", lat: 38.6939, lng: 34.6857 },
  { name: "Niğde", lat: 37.9667, lng: 34.6833 },
  { name: "Ordu", lat: 40.9839, lng: 37.8764 },
  { name: "Osmaniye", lat: 37.0742, lng: 36.2478 },
  { name: "Rize", lat: 41.0201, lng: 40.5234 },
  { name: "Sakarya", lat: 40.7569, lng: 30.3781 },
  { name: "Samsun", lat: 41.2867, lng: 36.33 },
  { name: "Siirt", lat: 37.9333, lng: 41.95 },
  { name: "Sinop", lat: 42.0231, lng: 35.1531 },
  { name: "Sivas", lat: 39.7477, lng: 37.0179 },
  { name: "Şanlıurfa", lat: 37.1674, lng: 38.7955 },
  { name: "Şırnak", lat: 37.4187, lng: 42.4918 },
  { name: "Tekirdağ", lat: 40.9833, lng: 27.5167 },
  { name: "Tokat", lat: 40.3167, lng: 36.55 },
  { name: "Trabzon", lat: 41.005, lng: 39.7228 },
  { name: "Tunceli", lat: 39.1079, lng: 39.5401 },
  { name: "Uşak", lat: 38.6742, lng: 29.4058 },
  { name: "Van", lat: 38.4942, lng: 43.38 },
  { name: "Yalova", lat: 40.65, lng: 29.2667 },
  { name: "Yozgat", lat: 39.8181, lng: 34.8147 },
  { name: "Zonguldak", lat: 41.4564, lng: 31.7987 },
];

function cityLabelIcon(name: string): L.DivIcon {
  return L.divIcon({
    html: `<div style="
      display:flex;align-items:center;justify-content:center;
      font-size:11px;font-weight:600;color:#1e293b;
      background:rgba(255,255,255,0.85);padding:1px 6px;
      border-radius:4px;border:1px solid rgba(0,0,0,0.12);
      white-space:nowrap;pointer-events:none;
      text-shadow:0 1px 2px rgba(255,255,255,0.8);
    ">${name}</div>`,
    className: "city-label-marker",
    iconSize: [0, 0],
    iconAnchor: [0, 0],
  });
}

function cityDotIcon(): L.DivIcon {
  return L.divIcon({
    html: `<div style="
      width:6px;height:6px;border-radius:50%;
      background:#dc2626;border:1px solid white;
      box-shadow:0 1px 2px rgba(0,0,0,0.3);
    "></div>`,
    className: "city-dot-marker",
    iconSize: [6, 6],
    iconAnchor: [3, 3],
  });
}

type CityLabelsLayerProps = {
  visible: boolean;
};

export default function CityLabelsLayer({ visible }: CityLabelsLayerProps) {
  if (!visible) return null;

  return (
    <>
      {provinces.map((city) => (
        <Marker
          key={`${city.name}-dot`}
          position={[city.lat, city.lng]}
          icon={cityDotIcon()}
          interactive={false}
        />
      ))}
      {provinces.map((city) => (
        <Marker
          key={`${city.name}-label`}
          position={[city.lat, city.lng]}
          icon={cityLabelIcon(city.name)}
          interactive={false}
        />
      ))}
    </>
  );
}

export { provinces };
