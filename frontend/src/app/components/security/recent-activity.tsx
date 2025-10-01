import { Activity, MapPin, Monitor, Smartphone } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface ActivityItem {
  id: string;
  action: string;
  device: string;
  location: string;
  time: string;
  status: "success" | "warning" | "info";
  icon: "desktop" | "mobile";
}

const activities: ActivityItem[] = [
  {
    id: "1",
    action: "Signed in",
    device: "Chrome on Windows",
    location: "New York, NY",
    time: "2 hours ago",
    status: "success",
    icon: "desktop"
  },
  {
    id: "2",
    action: "Password changed",
    device: "iPhone Safari",
    location: "New York, NY",
    time: "2 days ago",
    status: "info",
    icon: "mobile"
  },
  {
    id: "3",
    action: "Failed login attempt",
    device: "Unknown device",
    location: "Unknown location",
    time: "1 week ago",
    status: "warning",
    icon: "desktop"
  }
];

export const RecentActivity = () => {
  return (
    <Card className="p-6">
      <div className="flex items-center gap-3 mb-4">
        <Activity className="h-5 w-5 text-primary" />
        <h3 className="text-lg font-semibold">Recent Activity</h3>
      </div>

      <div className="space-y-3">
        {activities.map((activity) => (
          <div key={activity.id} className="flex items-center justify-between p-3 bg-accent/30 rounded-lg">
            <div className="flex items-center gap-3">
              {activity.icon === "desktop" ? (
                <Monitor className="h-4 w-4 text-muted-foreground" />
              ) : (
                <Smartphone className="h-4 w-4 text-muted-foreground" />
              )}
              <div>
                <div className="font-medium text-sm">{activity.action}</div>
                <div className="text-xs text-muted-foreground flex items-center gap-2">
                  <span>{activity.device}</span>
                  <MapPin className="h-3 w-3" />
                  <span>{activity.location}</span>
                </div>
              </div>
            </div>
            <div className="text-right">
              <div className="text-xs text-muted-foreground">{activity.time}</div>
              <Badge
                variant="secondary"
                className={`text-xs ${
                  activity.status === "success" ? "bg-security-safe text-security-safe-foreground" :
                  activity.status === "warning" ? "bg-security-warning text-security-warning-foreground" :
                  "bg-primary text-primary-foreground"
                }`}
              >
                {activity.status === "success" ? "Success" :
                 activity.status === "warning" ? "Alert" : "Info"}
              </Badge>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
};