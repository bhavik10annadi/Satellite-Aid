import { Incident, satelliteEvents } from "@shared/schema";
type SatelliteEvent = typeof satelliteEvents.$inferSelect;
import { 
  X, 
  MapPin, 
  Calendar, 
  AlertCircle, 
  ShieldAlert,
  Info
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface IncidentDetailPanelProps {
  item: Incident | SatelliteEvent | null;
  onClose: () => void;
}

export function IncidentDetailPanel({ item, onClose }: IncidentDetailPanelProps) {
  if (!item) return null;

  const isSatellite = 'nasaId' in item;
  
  const getRecommendation = (type: string, severity?: string) => {
    const t = type.toLowerCase();
    if (t.includes('fire')) return "Evacuate immediate area. Deploy aerial suppression units and establish fire breaks.";
    if (t.includes('flood')) return "Move to higher ground. Deploy water rescue teams and reinforce flood barriers.";
    if (t.includes('earthquake')) return "Drop, cover, and hold on. Inspect critical infrastructure for structural damage.";
    if (t.includes('storm')) return "Seek sturdy shelter. Monitor local emergency broadcasts for path updates.";
    return "Monitor situation closely. Dispatch scouting units to verify threat level.";
  };

  return (
    <Card className="absolute bottom-6 left-6 right-6 lg:left-auto lg:right-6 lg:w-96 z-[500] bg-black/90 backdrop-blur-xl border-primary/30 shadow-[0_0_30px_rgba(var(--primary),0.2)] animate-in slide-in-from-bottom-4">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 border-b border-white/10">
        <CardTitle className="text-sm font-display uppercase tracking-widest flex items-center gap-2">
          {isSatellite ? <Info className="w-4 h-4 text-purple-400" /> : <ShieldAlert className="w-4 h-4 text-primary" />}
          Incident Details
        </CardTitle>
        <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground" onClick={onClose}>
          <X className="h-4 w-4" />
        </Button>
      </CardHeader>
      <CardContent className="pt-4 space-y-4">
        <div>
          <div className="flex items-center justify-between mb-1">
            <span className="text-[10px] uppercase font-mono text-muted-foreground">Classification</span>
            <Badge 
              variant="outline"
              className={`text-[10px] uppercase border-none ${
                isSatellite 
                  ? "border-purple-500/50 text-purple-400 bg-purple-500/10" 
                  : item.severity === 'high' || item.severity === 'critical'
                  ? "bg-red-500/20 text-red-400 shadow-[0_0_5px_rgba(239,68,68,0.2)]"
                  : item.severity === 'medium'
                  ? "bg-orange-500/20 text-orange-400"
                  : "bg-green-500/20 text-green-400"
              }`}
            >
              {isSatellite ? "NASA Satellite" : item.severity}
            </Badge>
          </div>
          <h3 className="text-lg font-bold leading-tight">{item.title}</h3>
        </div>

        <div className="grid grid-cols-2 gap-4 py-2 border-y border-white/5">
          <div className="space-y-1">
            <div className="flex items-center gap-1.5 text-[10px] uppercase font-mono text-muted-foreground">
              <MapPin className="w-3 h-3" /> Location
            </div>
            <div className="text-xs font-semibold">{item.latitude.toFixed(4)}, {item.longitude.toFixed(4)}</div>
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-1.5 text-[10px] uppercase font-mono text-muted-foreground">
              <Calendar className="w-3 h-3" /> Detected
            </div>
            <div className="text-xs font-semibold">
              {new Date(isSatellite ? item.date : (item.createdAt || '')).toLocaleString('en-US', { 
                month: 'short', 
                day: 'numeric', 
                year: 'numeric', 
                hour: '2-digit', 
                minute: '2-digit', 
                hour12: false, 
                timeZone: 'UTC' 
              })} UTC
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center gap-1.5 text-[10px] uppercase font-mono text-muted-foreground">
            <AlertCircle className="w-3 h-3" /> Response Recommendation
          </div>
          <p className="text-xs leading-relaxed text-foreground/90 bg-white/5 p-3 rounded border border-white/10">
            {getRecommendation(item.type, !isSatellite ? item.severity : undefined)}
          </p>
        </div>

        {!isSatellite && item.description && (
          <div className="text-[10px] text-muted-foreground italic">
            Observed: {item.description}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
