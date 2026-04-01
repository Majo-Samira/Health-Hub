import { ReactNode } from "react";
import { Card, CardContent } from "./card";
import { cn } from "@/lib/utils";

interface StatCardProps {
  title: string;
  value: string | number;
  icon: ReactNode;
  description?: string;
  trend?: { value: number; isPositive: boolean };
  className?: string;
  iconBgColor?: string;
}

export function StatCard({ title, value, icon, description, trend, className, iconBgColor = "bg-primary/10 text-primary" }: StatCardProps) {
  return (
    <Card className={cn("overflow-hidden border-border/50 shadow-sm hover:shadow-md transition-shadow", className)}>
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-muted-foreground mb-1">{title}</p>
            <h3 className="text-3xl font-display font-bold text-foreground">{value}</h3>
            
            {(description || trend) && (
              <div className="mt-2 flex items-center text-sm">
                {trend && (
                  <span className={cn(
                    "font-medium mr-2 flex items-center", 
                    trend.isPositive ? "text-success" : "text-destructive"
                  )}>
                    {trend.isPositive ? '↑' : '↓'} {Math.abs(trend.value)}%
                  </span>
                )}
                {description && <span className="text-muted-foreground">{description}</span>}
              </div>
            )}
          </div>
          <div className={cn("p-4 rounded-2xl", iconBgColor)}>
            {icon}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
