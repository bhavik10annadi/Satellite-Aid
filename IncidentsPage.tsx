import { useIncidents } from "@/hooks/use-incidents";
import { Sidebar } from "@/components/Sidebar";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Eye, MapPin } from "lucide-react";
import { Link } from "wouter";

export default function IncidentsPage() {
  const { data: incidents, isLoading } = useIncidents();

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <Sidebar />
      <main className="flex-1 lg:ml-64 p-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-3xl font-bold font-display uppercase tracking-wider">Incident Log</h2>
            <p className="text-muted-foreground">Historical and active incident data</p>
          </div>
        </div>

        <div className="rounded-xl border border-border/50 bg-card shadow-lg overflow-hidden">
          <Table>
            <TableHeader className="bg-muted/50">
              <TableRow>
                <TableHead className="font-display">ID</TableHead>
                <TableHead className="font-display">Title</TableHead>
                <TableHead className="font-display">Type</TableHead>
                <TableHead className="font-display">Severity</TableHead>
                <TableHead className="font-display">Status</TableHead>
                <TableHead className="font-display">Location</TableHead>
                <TableHead className="font-display">Timestamp (UTC)</TableHead>
                <TableHead className="text-right font-display">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                Array(5).fill(0).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell><Skeleton className="h-4 w-8" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-40" /></TableCell>
                    <TableCell><Skeleton className="h-8 w-8 ml-auto" /></TableCell>
                  </TableRow>
                ))
              ) : (
                incidents?.map((incident) => (
                  <TableRow key={incident.id} className="hover:bg-muted/30">
                    <TableCell className="font-mono text-muted-foreground">#{incident.id.toString().padStart(4, '0')}</TableCell>
                    <TableCell className="font-medium">{incident.title}</TableCell>
                    <TableCell className="capitalize">{incident.type}</TableCell>
                    <TableCell>
                      <Badge 
                        variant="outline"
                        className={`border-none ${
                          incident.severity === 'critical' || incident.severity === 'high' 
                            ? "bg-red-500/20 text-red-400" 
                            : incident.severity === 'medium' 
                            ? "bg-orange-500/20 text-orange-400" 
                            : "bg-green-500/20 text-green-400"
                        }`}
                      >
                        {incident.severity}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <div className={`w-2 h-2 rounded-full ${
                          incident.status === 'active' ? 'bg-green-500 animate-pulse' : 'bg-gray-500'
                        }`} />
                        <span className="capitalize text-sm">{incident.status}</span>
                      </div>
                    </TableCell>
                    <TableCell className="font-mono text-xs">
                      {incident.latitude.toFixed(4)}, {incident.longitude.toFixed(4)}
                    </TableCell>
                    <TableCell className="font-mono text-xs text-muted-foreground">
                      {new Date(incident.createdAt || '').toLocaleString('en-US', { 
                        month: 'short', 
                        day: 'numeric', 
                        year: 'numeric', 
                        hour: '2-digit', 
                        minute: '2-digit', 
                        hour12: false, 
                        timeZone: 'UTC' 
                      })} UTC
                    </TableCell>
                    <TableCell className="text-right">
                      <Button size="sm" variant="ghost" asChild>
                        <Link href={`/?incident=${incident.id}`}>
                          <MapPin className="w-4 h-4 text-primary" />
                        </Link>
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </main>
    </div>
  );
}
