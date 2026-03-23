import { useQuery } from "@tanstack/react-query";
import { api } from "@shared/routes";
import { SatelliteEvent } from "@shared/schema";

export function useSatelliteEvents() {
  const { data: configs } = useQuery<any[]>({
    queryKey: ['/api/configs'],
  });

  const isDemo = configs?.find((c: any) => c.key === 'demo_mode')?.value === 'true';

  return useQuery<SatelliteEvent[]>({
    queryKey: [api.satelliteEvents.list.path, isDemo],
    queryFn: async () => {
      try {
        const res = await fetch(api.satelliteEvents.list.path);
        if (!res.ok) throw new Error("Failed to fetch");
        const data = await res.json();
        
        if (isDemo && (!data || data.length === 0)) {
          return [{
            id: 8881,
            nasaId: "DEMO-EVENT-01",
            title: "DEMO: Thermal Anomaly Detected",
            type: "Thermal",
            latitude: 36.1699,
            longitude: -115.1398,
            date: new Date().toISOString(),
            description: "Simulated satellite detection for system verification."
          }];
        }
        return data;
      } catch (err) {
        if (isDemo) {
          return [{
            id: 8881,
            nasaId: "DEMO-EVENT-01",
            title: "DEMO: Thermal Anomaly Detected",
            type: "Thermal",
            latitude: 36.1699,
            longitude: -115.1398,
            date: new Date().toISOString(),
            description: "Simulated satellite detection for system verification."
          }];
        }
        throw err;
      }
    }
  });
}
