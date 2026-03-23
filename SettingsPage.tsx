import { Sidebar } from "@/components/Sidebar";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Settings, Shield, Zap, RefreshCw, Trash2, Database } from "lucide-react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { api } from "@shared/routes";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";

export default function SettingsPage() {
  const { toast } = useToast();
  const { data: configs, isLoading } = useQuery<any[]>({
    queryKey: [api.configs.list.path],
  });

  const updateMutation = useMutation({
    mutationFn: async ({ key, value }: { key: string; value: string }) => {
      await apiRequest('PATCH', `/api/configs/${key}`, { value });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.configs.list.path] });
      toast({ title: "Configuration updated" });
    }
  });

  const clearMutation = useMutation({
    mutationFn: async () => {
      await apiRequest('DELETE', '/api/satellite-events');
    },
    onSuccess: () => {
      // Invalidate both the list and any other related satellite data
      queryClient.invalidateQueries({ queryKey: [api.satelliteEvents.list.path] });
      queryClient.setQueryData([api.satelliteEvents.list.path], []);
      toast({ title: "Live feed cleared" });
    }
  });

  const autoClear = configs?.find(c => c.key === 'auto_clear_feed')?.value === 'true';

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <Sidebar />
      
      <main className="flex-1 lg:ml-64 p-4 lg:p-8 overflow-y-auto">
        <header className="mb-8">
          <h2 className="text-3xl font-bold font-display uppercase tracking-wider text-foreground flex items-center gap-3">
            <Settings className="w-8 h-8 text-primary" />
            System Config
          </h2>
          <p className="text-muted-foreground">Manage core response system parameters</p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="bg-card border-border shadow-lg">
            <CardHeader>
              <div className="flex items-center gap-3">
                <Database className="w-5 h-5 text-purple-500" />
                <div>
                  <CardTitle>Live Feed Management</CardTitle>
                  <CardDescription>Control satellite event data lifecycle</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between p-4 rounded-lg bg-black/20 border border-white/5">
                <div className="space-y-0.5">
                  <div className="text-sm font-medium">Auto-Clear on Incident</div>
                  <div className="text-xs text-muted-foreground">Reset feed when a new incident is logged</div>
                </div>
                <Switch 
                  checked={autoClear}
                  onCheckedChange={(checked) => updateMutation.mutate({ key: 'auto_clear_feed', value: String(checked) })}
                  disabled={updateMutation.isPending}
                />
              </div>

              <div className="flex items-center justify-between p-4 rounded-lg bg-black/20 border border-white/5">
                <div className="space-y-0.5">
                  <div className="text-sm font-medium">Manual Feed Reset</div>
                  <div className="text-xs text-muted-foreground">Permanently remove all active feed entries</div>
                </div>
                <Button 
                  variant="destructive" 
                  size="sm"
                  onClick={() => clearMutation.mutate()}
                  disabled={clearMutation.isPending}
                  className="gap-2"
                >
                  <Trash2 className="w-4 h-4" />
                  Clear Now
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-card border-border shadow-lg">
            <CardHeader>
              <div className="flex items-center gap-3">
                <Shield className="w-5 h-5 text-primary" />
                <div>
                  <CardTitle>System Mode</CardTitle>
                  <CardDescription>Toggle between live and demo environments</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {isLoading ? (
                <Skeleton className="h-20 w-full" />
              ) : (
                <div className="flex items-center justify-between p-4 rounded-lg bg-black/20 border border-white/5">
                  <div className="space-y-0.5">
                    <div className="text-sm font-medium">Demo Mode</div>
                    <div className="text-xs text-muted-foreground">Load predefined safe sample incidents if live data fails</div>
                  </div>
                  <Switch 
                    checked={configs?.find(c => c.key === 'demo_mode')?.value === 'true'}
                    onCheckedChange={(checked) => updateMutation.mutate({ key: 'demo_mode', value: String(checked) })}
                    disabled={updateMutation.isPending}
                  />
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="bg-card border-border shadow-lg">
            <CardHeader>
              <div className="flex items-center gap-3">
                <Zap className="w-5 h-5 text-yellow-500" />
                <div>
                  <CardTitle>Response Thresholds</CardTitle>
                  <CardDescription>Automatic escalation triggers</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {isLoading ? (
                <Skeleton className="h-20 w-full" />
              ) : (
                <div className="p-4 rounded-lg bg-black/20 border border-white/5">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium">Critical Alert Trigger</span>
                    <span className="text-xs font-mono uppercase px-2 py-1 rounded bg-red-500/10 text-red-500">
                      {configs?.find(c => c.key === 'alert_threshold')?.value || 'HIGH'}
                    </span>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="bg-card border-border shadow-lg">
            <CardHeader>
              <div className="flex items-center gap-3">
                <RefreshCw className="w-5 h-5 text-blue-500" />
                <div>
                  <CardTitle>Data Pipeline</CardTitle>
                  <CardDescription>Satellite and sensor synchronization</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {isLoading ? (
                <Skeleton className="h-20 w-full" />
              ) : (
                <div className="p-4 rounded-lg bg-black/20 border border-white/5">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium">NASA Sync Interval</span>
                    <span className="text-xs font-mono px-2 py-1 rounded bg-blue-500/10 text-blue-500">
                      {configs?.find(c => c.key === 'satellite_refresh_rate')?.value || '300'}s
                    </span>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
