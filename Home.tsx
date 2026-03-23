import { useIncidents } from "@/hooks/use-incidents";
import { useResources } from "@/hooks/use-resources";
import { Sidebar } from "@/components/Sidebar";
import { IncidentMap } from "@/components/IncidentMap";
import { MetricCard } from "@/components/MetricCard";
import { 
  AlertTriangle, 
  Users, 
  Activity, 
  Signal, 
  Plus,
  Search,
  Clock
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { 
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { CreateIncidentForm } from "@/components/CreateIncidentForm";
import { Incident, satelliteEvents } from "@shared/schema";
import { useSatelliteEvents } from "@/hooks/use-satellite-events";
import { IncidentDetailPanel } from "@/components/IncidentDetailPanel";

type SatelliteEvent = typeof satelliteEvents.$inferSelect;

export default function Home() {
  const { data: configs } = useQuery<any[]>({
    queryKey: ['/api/configs'],
  });

  const isDemo = configs?.find((c: any) => c.key === 'demo_mode')?.value === 'true';

  const { data: incidents, isLoading: incidentsLoading, dataUpdatedAt: incidentsUpdatedAt } = useIncidents();
  const { data: resources, isLoading: resourcesLoading, dataUpdatedAt: resourcesUpdatedAt } = useResources();
  const { data: satelliteEvents, isLoading: satelliteLoading, dataUpdatedAt: satelliteEventsUpdatedAt } = useSatelliteEvents();

  const [selectedItem, setSelectedItem] = useState<Incident | SatelliteEvent | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [search, setSearch] = useState("");

  const lastUpdated = useMemo(() => {
    const times = [incidentsUpdatedAt, resourcesUpdatedAt, satelliteEventsUpdatedAt].filter(Boolean);
    if (times.length === 0) return null;
    return Math.max(...times);
  }, [incidentsUpdatedAt, resourcesUpdatedAt, satelliteEventsUpdatedAt]);

  const formattedLastUpdated = lastUpdated 
    ? new Date(lastUpdated).toLocaleString('en-US', { 
        month: 'short', 
        day: 'numeric', 
        year: 'numeric', 
        hour: '2-digit', 
        minute: '2-digit', 
        second: '2-digit',
        hour12: false, 
        timeZone: 'UTC' 
      }) + " UTC"
    : "Connecting...";

  const activeIncidents = incidents?.filter((i: Incident) => i.status === 'active') || [];
  const criticalIncidents = activeIncidents.filter((i: Incident) => i.severity === 'high' || i.severity === 'critical');
  const availableResources = resources?.filter((r: any) => r.status === 'available') || [];

  const filteredIncidents = activeIncidents.filter((i: Incident) => 
    i.title.toLowerCase().includes(search.toLowerCase()) || 
    i.type.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <Sidebar />
      
      <main className="flex-1 lg:ml-64 p-4 lg:p-8 overflow-y-auto">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h2 className="text-3xl font-bold font-display uppercase tracking-wider text-foreground">Mission Control</h2>
              <div className="hidden md:flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-muted/30 border border-border/50 text-[10px] font-mono text-muted-foreground">
                <Clock className="w-3 h-3" />
                <span>LAST UPDATED: {formattedLastUpdated}</span>
              </div>
              {isDemo && (
                <Badge variant="outline" className="bg-yellow-500/10 text-yellow-500 border-yellow-500/20 animate-pulse text-[10px] h-5 py-0 px-2">
                  DEMO MODE ACTIVE
                </Badge>
              )}
            </div>
            <p className="text-muted-foreground">Real-time situational awareness dashboard</p>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input 
                placeholder="Search incidents..." 
                className="pl-9 bg-card border-border w-full md:w-64"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            
            <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
              <DialogTrigger asChild>
                <Button className="bg-primary hover:bg-primary/80 text-primary-foreground font-semibold shadow-lg shadow-primary/20">
                  <Plus className="w-4 h-4 mr-2" />
                  New Incident
                </Button>
              </DialogTrigger>
              <DialogContent className="bg-card border-border text-foreground">
                <DialogHeader>
                  <DialogTitle>Report New Incident</DialogTitle>
                </DialogHeader>
                <CreateIncidentForm onSuccess={() => setIsCreateOpen(false)} />
              </DialogContent>
            </Dialog>
          </div>
        </header>

        {/* Metrics Row */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <MetricCard 
            title="Active Incidents"
            value={activeIncidents.length}
            icon={<AlertTriangle />}
            trend="up"
            trendValue="12%"
            color="destructive"
          />
          <MetricCard 
            title="Critical Status"
            value={criticalIncidents.length}
            icon={<Activity />}
            trend="neutral"
            trendValue="0%"
            color="warning"
          />
          <MetricCard 
            title="Available Units"
            value={availableResources.length}
            icon={<Users />}
            trend="down"
            trendValue="2"
            color="success"
          />
          <MetricCard 
            title="Satellites Online"
            value={satelliteEvents?.length || "3/3"}
            icon={<Signal />}
            color="primary"
          />
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 h-[600px] relative">
          
          {/* Map Column */}
          <div className="lg:col-span-2 h-full flex flex-col gap-4">
            <div className="flex-1 min-h-0">
              {incidentsLoading || resourcesLoading || satelliteLoading ? (
                <Skeleton className="w-full h-full rounded-xl" />
              ) : (
                <IncidentMap 
                  incidents={activeIncidents} 
                  resources={availableResources} 
                  satelliteEvents={satelliteEvents}
                  center={selectedItem ? [selectedItem.latitude, selectedItem.longitude] : undefined}
                  onSelectItem={setSelectedItem}
                />
              )}
            </div>
          </div>

          <IncidentDetailPanel 
            item={selectedItem} 
            onClose={() => setSelectedItem(null)} 
          />

          {/* List Column */}
          <div className="bg-card border border-border/50 rounded-xl overflow-hidden flex flex-col h-full shadow-lg">
            <div className="p-4 border-b border-border bg-black/20 backdrop-blur">
              <h3 className="font-display font-bold uppercase text-sm tracking-wider flex items-center justify-between">
                Live Feed
                <span className="flex h-2 w-2 rounded-full bg-red-500 animate-pulse" />
              </h3>
            </div>
            
            <div className="flex-1 overflow-y-auto p-2 space-y-2 custom-scrollbar">
              {incidentsLoading ? (
                Array(5).fill(0).map((_, i) => (
                  <div key={i} className="p-4">
                    <Skeleton className="h-4 w-3/4 mb-2" />
                    <Skeleton className="h-3 w-1/2" />
                  </div>
                ))
              ) : filteredIncidents.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-muted-foreground p-8 text-center">
                  <Activity className="w-8 h-8 mb-2 opacity-20" />
                  <p className="text-sm">No active incidents found.</p>
                </div>
              ) : (
                filteredIncidents.map((incident: Incident) => (
                  <div 
                    key={incident.id}
                    onClick={() => setSelectedItem(incident)}
                    className={`p-4 rounded-lg border cursor-pointer transition-all duration-200 hover:bg-white/5 ${
                      selectedItem?.id === incident.id 
                        ? "border-primary/50 bg-primary/5 shadow-[0_0_10px_rgba(var(--primary),0.1)]" 
                        : "border-transparent hover:border-border"
                    }`}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <h4 className="font-semibold text-sm">{incident.title}</h4>
                      <Badge 
                        variant="outline" 
                        className={`text-[10px] uppercase border-none ${
                          incident.severity === 'high' || incident.severity === 'critical' 
                            ? "bg-red-500/20 text-red-400 shadow-[0_0_5px_rgba(239,68,68,0.2)]" 
                            : incident.severity === 'medium'
                            ? "bg-orange-500/20 text-orange-400"
                            : "bg-green-500/20 text-green-400"
                        }`}
                      >
                        {incident.severity}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground line-clamp-2 mb-3">
                      {incident.description}
                    </p>
                    <div className="flex items-center justify-between text-[10px] font-mono text-muted-foreground/70">
                      <span>
                        {new Date(incident.createdAt || '').toLocaleString('en-US', { 
                          month: 'short', 
                          day: 'numeric', 
                          year: 'numeric', 
                          hour: '2-digit', 
                          minute: '2-digit', 
                          hour12: false, 
                          timeZone: 'UTC' 
                        })} UTC
                      </span>
                      <span className="uppercase">{incident.type}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
