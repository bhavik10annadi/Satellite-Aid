import { ReactNode } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface MetricCardProps {
  title: string;
  value: string | number;
  icon: ReactNode;
  trend?: "up" | "down" | "neutral";
  trendValue?: string;
  color?: "primary" | "destructive" | "warning" | "success";
}

export function MetricCard({ title, value, icon, trend, trendValue, color = "primary" }: MetricCardProps) {
  const colorClasses = {
    primary: "text-primary shadow-primary/20",
    destructive: "text-red-500 shadow-red-500/20",
    warning: "text-orange-500 shadow-orange-500/20",
    success: "text-green-500 shadow-green-500/20",
  };

  const bgClasses = {
    primary: "bg-primary/10",
    destructive: "bg-red-500/10",
    warning: "bg-orange-500/10",
    success: "bg-green-500/10",
  };

  return (
    <Card className="bg-card border-border/50 shadow-lg relative overflow-hidden group hover:border-border transition-all duration-300">
      <div className={cn("absolute top-0 right-0 w-24 h-24 rounded-bl-full opacity-10 transition-opacity group-hover:opacity-20", bgClasses[color])} />
      
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground uppercase tracking-wider">
          {title}
        </CardTitle>
        <div className={cn("p-2 rounded-md", bgClasses[color])}>
          <div className={cn("w-4 h-4", colorClasses[color])}>{icon}</div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-3xl font-bold font-mono tracking-tight text-foreground">{value}</div>
        {trend && (
          <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
            <span className={cn(
              trend === "up" ? "text-green-500" : trend === "down" ? "text-red-500" : "text-muted-foreground"
            )}>
              {trend === "up" ? "↑" : trend === "down" ? "↓" : "→"} {trendValue}
            </span>
            <span className="opacity-50">from last hour</span>
          </p>
        )}
      </CardContent>
    </Card>
  );
}
