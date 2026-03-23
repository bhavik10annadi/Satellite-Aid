import { useResources } from "@/hooks/use-resources";
import { Sidebar } from "@/components/Sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Truck, Users, Package, Radio } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCreateResource } from "@/hooks/use-resources";
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

const icons = {
  vehicle: Truck,
  personnel: Users,
  supplies: Package,
  satellite_feed: Radio,
};

function CreateResourceDialog() {
  const [open, setOpen] = useState(false);
  const { toast } = useToast();
  const createResource = useCreateResource();
  const [formData, setFormData] = useState({
    name: "",
    type: "vehicle",
    status: "available",
    latitude: 34.0522,
    longitude: -118.2437
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await createResource.mutateAsync(formData);
      toast({ title: "Resource added successfully" });
      setOpen(false);
    } catch {
      toast({ title: "Failed to add resource", variant: "destructive" });
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="bg-primary hover:bg-primary/90">Add Resource</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Deploy New Resource</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Name</label>
            <Input 
              value={formData.name} 
              onChange={e => setFormData({...formData, name: e.target.value})} 
              required
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">Type</label>
            <Select 
              value={formData.type} 
              onValueChange={val => setFormData({...formData, type: val})}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="vehicle">Vehicle</SelectItem>
                <SelectItem value="personnel">Personnel</SelectItem>
                <SelectItem value="supplies">Supplies</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button type="submit" className="w-full" disabled={createResource.isPending}>
            {createResource.isPending ? "Deploying..." : "Deploy"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default function ResourcesPage() {
  const { data: resources, isLoading } = useResources();

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <Sidebar />
      <main className="flex-1 lg:ml-64 p-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-3xl font-bold font-display uppercase tracking-wider">Asset Management</h2>
            <p className="text-muted-foreground">Track and deploy response units</p>
          </div>
          <CreateResourceDialog />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {isLoading ? (
            Array(8).fill(0).map((_, i) => (
              <Card key={i} className="bg-card border-border">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-8 w-8 rounded-full" />
                </CardHeader>
                <CardContent>
                  <Skeleton className="h-8 w-full mt-2" />
                  <Skeleton className="h-4 w-2/3 mt-2" />
                </CardContent>
              </Card>
            ))
          ) : (
            resources?.map((resource) => {
              const Icon = icons[resource.type as keyof typeof icons] || Package;
              return (
                <Card key={resource.id} className="bg-card border-border hover:border-primary/50 transition-colors group">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium uppercase tracking-wider text-muted-foreground">
                      {resource.type}
                    </CardTitle>
                    <div className="p-2 bg-primary/10 rounded-full group-hover:bg-primary/20 transition-colors">
                      <Icon className="h-4 w-4 text-primary" />
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="text-xl font-bold mb-2">{resource.name}</div>
                    <div className="flex items-center justify-between">
                      <Badge variant={resource.status === 'available' ? 'default' : 'secondary'} className="bg-opacity-20">
                        {resource.status}
                      </Badge>
                      <span className="text-[10px] font-mono text-muted-foreground">
                        ID: {resource.id.toString().padStart(4, '0')}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              );
            })
          )}
        </div>
      </main>
    </div>
  );
}
