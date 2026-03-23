import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, type InsertIncident } from "@shared/schema";
// Note: We need to import the api object from @shared/routes, but it wasn't exported in the prompt's snippet for @shared/schema directly. 
// Assuming @shared/routes exports 'api' as defined in the prompt.
import { api as apiRoutes } from "@shared/routes"; 

export function useIncidents() {
  return useQuery({
    queryKey: [apiRoutes.incidents.list.path],
    queryFn: async () => {
      const res = await fetch(apiRoutes.incidents.list.path);
      if (!res.ok) throw new Error("Failed to fetch incidents");
      return await res.json();
    },
    refetchInterval: 5000, // Real-time polling
  });
}

export function useIncident(id: number) {
  return useQuery({
    queryKey: [apiRoutes.incidents.get.path, id],
    queryFn: async () => {
      const res = await fetch(apiRoutes.incidents.get.path.replace(':id', id.toString()));
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch incident");
      return await res.json();
    },
  });
}

export function useCreateIncident() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: InsertIncident) => {
      const res = await fetch(apiRoutes.incidents.create.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to create incident");
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [apiRoutes.incidents.list.path] });
    },
  });
}

export function useUpdateIncident() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...data }: { id: number } & Partial<InsertIncident>) => {
      const res = await fetch(apiRoutes.incidents.update.path.replace(':id', id.toString()), {
        method: "PATCH", // API contract says PATCH
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to update incident");
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [apiRoutes.incidents.list.path] });
    },
  });
}
