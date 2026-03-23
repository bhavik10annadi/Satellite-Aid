import { Link, useLocation } from "wouter";
import { 
  LayoutDashboard, 
  Map as MapIcon, 
  Radio, 
  AlertTriangle, 
  Settings,
  Menu,
  X
} from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

const items = [
  { icon: LayoutDashboard, label: "Command Center", href: "/" },
  { icon: AlertTriangle, label: "Incidents", href: "/incidents" },
  { icon: Radio, label: "Resources", href: "/resources" },
  { icon: Settings, label: "System Config", href: "/settings" },
];

export function Sidebar() {
  const [location] = useLocation();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button 
        className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-card border border-border rounded-md"
        onClick={() => setIsOpen(!isOpen)}
      >
        {isOpen ? <X /> : <Menu />}
      </button>

      <aside className={cn(
        "fixed inset-y-0 left-0 z-40 w-64 bg-card border-r border-border transition-transform duration-300 transform lg:translate-x-0",
        isOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="h-full flex flex-col">
          <div className="p-6 border-b border-border">
            <h1 className="text-2xl font-bold font-display text-primary tracking-wider flex items-center gap-2">
              <MapIcon className="w-6 h-6" />
              SAT-COM
            </h1>
            <p className="text-xs text-muted-foreground mt-1 uppercase tracking-widest">Disaster Response</p>
          </div>

          <nav className="flex-1 p-4 space-y-2">
            {items.map((item) => {
              const Icon = item.icon;
              const isActive = location === item.href;
              return (
                <Link key={item.href} href={item.href}>
                  <div className={cn(
                    "flex items-center gap-3 px-4 py-3 rounded-lg cursor-pointer transition-all duration-200 group",
                    isActive 
                      ? "bg-primary/10 text-primary border border-primary/20 shadow-[0_0_15px_rgba(var(--primary),0.3)]" 
                      : "text-muted-foreground hover:text-foreground hover:bg-white/5"
                  )}>
                    <Icon className={cn("w-5 h-5", isActive ? "text-primary" : "group-hover:text-primary transition-colors")} />
                    <span className="font-medium">{item.label}</span>
                  </div>
                </Link>
              );
            })}
          </nav>

          <div className="p-4 border-t border-border bg-black/20">
            <div className="flex items-center gap-3">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse shadow-[0_0_8px_rgb(34,197,94)]" />
              <span className="text-xs font-mono text-muted-foreground">SYSTEM ONLINE</span>
            </div>
            <div className="mt-2 text-[10px] text-muted-foreground/50 font-mono">
              V 2.4.0-ALPHA
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
