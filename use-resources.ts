import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { type InsertResource } from "@shared/schema";
import { api as apiRoutes } from "@shared/routes";

export function useResources() {
  return useQuery({
    queryKey: [apiRoutes.resources.list.path],
    queryFn: async () => {
      const res = await fetch(apiRoutes.resources.list.path);
      if (!res.ok) throw new Error("Failed to fetch resources");
      return await res.json();
    },
    refetchInterval: 5000, // Real-time polling
  });
}

export function useCreateResource() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: InsertResource) => {
      const res = await fetch(apiRoutes.resources.create.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to create resource");
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [apiRoutes.resources.list.path] });
    },
  });
}

export function useUpdateResource() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...data }: { id: number } & Partial<InsertResource>) => {
      const res = await fetch(apiRoutes.resources.update.path.replace(':id', id.toString()), {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to update resource");
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [apiRoutes.resources.list.path] });
    },
  });
}
