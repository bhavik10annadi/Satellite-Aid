import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import { Incident, resources, satelliteEvents } from "@shared/schema";
type Resource = typeof resources.$inferSelect;
type SatelliteEvent = typeof satelliteEvents.$inferSelect;
import { AlertTriangle, User, Truck, Package, Radio, Satellite } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useEffect } from "react";
import { Badge } from "@/components/ui/badge";

// Fix Leaflet default icon issue
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";

// @ts-ignore
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconUrl: markerIcon,
  iconRetinaUrl: markerIcon2x,
  shadowUrl: markerShadow,
});

// Custom Icons
const createCustomIcon = (color: string) => {
  return new L.DivIcon({
    className: "bg-transparent",
    html: `<div class="w-8 h-8 rounded-full border-2 border-white shadow-lg flex items-center justify-center" style="background-color: ${color}">
             <div class="w-2 h-2 bg-white rounded-full animate-pulse"></div>
           </div>`,
    iconSize: [32, 32],
    iconAnchor: [16, 16],
  });
};

const icons = {
  high: createCustomIcon("#ef4444"),    // red
  medium: createCustomIcon("#f97316"),  // orange
  low: createCustomIcon("#22c55e"),     // green
  resource: createCustomIcon("#3b82f6"), // blue
  satellite: createCustomIcon("#a855f7"), // purple
};

interface IncidentMapProps {
  incidents: Incident[];
  resources: Resource[];
  satelliteEvents?: SatelliteEvent[];
  onDispatch?: (resourceId: number, incidentId: number) => void;
  onSelectItem?: (item: Incident | SatelliteEvent) => void;
  center?: [number, number];
}

function MapUpdater({ center }: { center?: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    if (center) {
      map.flyTo(center, 13, { duration: 1.5 });
    }
  }, [center, map]);
  return null;
}

export function IncidentMap({ incidents, resources, satelliteEvents = [], onDispatch, onSelectItem, center }: IncidentMapProps) {
  return (
    <div className="h-full w-full rounded-xl overflow-hidden border border-border/50 shadow-2xl relative">
      <div className="absolute top-4 right-4 z-[400] bg-black/80 backdrop-blur-md p-3 rounded-lg border border-white/10 text-xs font-mono space-y-2">
        <div className="flex items-center gap-2 text-red-500">
          <div className="w-3 h-3 rounded-full bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.5)]" /> <span>High Intensity</span>
        </div>
        <div className="flex items-center gap-2 text-orange-500">
          <div className="w-3 h-3 rounded-full bg-orange-500 shadow-[0_0_8px_rgba(249,115,22,0.5)]" /> <span>Medium Priority</span>
        </div>
        <div className="flex items-center gap-2 text-green-500">
          <div className="w-3 h-3 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.5)]" /> <span>Low Intensity</span>
        </div>
        <div className="flex items-center gap-2 text-blue-400">
          <div className="w-3 h-3 rounded-full bg-blue-500" /> <span>Active Unit</span>
        </div>
        <div className="flex items-center gap-2 text-purple-400">
          <div className="w-3 h-3 rounded-full bg-purple-500" /> <span>Orbital Event</span>
        </div>
      </div>

      <MapContainer 
        center={[34.0522, -118.2437]} 
        zoom={10} 
        style={{ height: "100%", width: "100%", background: "#1a1d24" }}
        className="z-0"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        />
        
        <MapUpdater center={center} />

        {satelliteEvents.map((event) => (
          <Marker 
            key={`satellite-${event.id}`}
            position={[event.latitude, event.longitude]}
            icon={icons.satellite}
            eventHandlers={{
              click: () => onSelectItem?.(event)
            }}
          >
          </Marker>
        ))}

        {incidents.map((incident) => (
          <Marker 
            key={`incident-${incident.id}`}
            position={[incident.latitude, incident.longitude]}
            icon={incident.severity === 'critical' ? icons.high : (icons[incident.severity as keyof typeof icons] || icons.low)}
            eventHandlers={{
              click: () => onSelectItem?.(incident)
            }}
          >
          </Marker>
        ))}

        {resources.map((resource) => (
          <Marker 
            key={`resource-${resource.id}`}
            position={[resource.latitude, resource.longitude]}
            icon={icons.resource}
          >
            <Popup>
              <div className="p-1 min-w-[200px]">
                <h3 className="font-bold font-display uppercase text-sm mb-1">{resource.name}</h3>
                <Badge variant="outline" className="mb-2 text-[10px]">{resource.type}</Badge>
                <p className="text-xs text-muted-foreground mb-3">Status: {resource.status}</p>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
