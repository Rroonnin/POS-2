import { TrendingUp, TrendingDown } from "lucide-react";
import { cn } from "@/lib/utils";

interface StatsCardProps {
  title: string;
  value: string;
  change?: number;
  icon: React.ElementType;
  iconColor?: string;
  description?: string;
  loading?: boolean;
}

export function StatsCard({ title, value, change, icon: Icon, iconColor = "text-primary", description, loading }: StatsCardProps) {
  if (loading) {
    return (
      <div className="rounded-xl border border-border bg-card p-5">
        <div className="skeleton h-4 w-24 mb-3" />
        <div className="skeleton h-8 w-32 mb-2" />
        <div className="skeleton h-3 w-16" />
      </div>
    );
  }

  const isPositive = (change ?? 0) >= 0;

  return (
    <div className="rounded-xl border border-border bg-card p-5 hover:border-primary/30 transition-colors fade-in">
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">{title}</p>
          <p className="text-2xl font-bold text-foreground mt-1 truncate">{value}</p>
          {description && <p className="text-xs text-muted-foreground mt-0.5">{description}</p>}
          {change !== undefined && (
            <div className={cn("flex items-center gap-1 mt-2 text-xs font-medium", isPositive ? "text-success" : "text-destructive")}>
              {isPositive ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
              <span>{isPositive ? "+" : ""}{change.toFixed(1)}% dari kemarin</span>
            </div>
          )}
        </div>
        <div className={cn("w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0", iconColor.replace("text-", "bg-").replace("400", "400/10"))}>
          <Icon className={cn("w-5 h-5", iconColor)} />
        </div>
      </div>
    </div>
  );
}
