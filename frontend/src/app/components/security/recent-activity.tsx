'use client'

import { Monitor, Smartphone, MapPin, Activity } from "lucide-react"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import useActivityLog from "./activity-item"
import { useState } from "react"

export default function RecentActivity() {
  const { activities, addActivity } = useActivityLog()
  const [hasLoggedActivity, setHasLoggedActivity] = useState(false);
  const handleAddActivity = () => {
    if (hasLoggedActivity) return;
    addActivity("Signed in", "success")
    setHasLoggedActivity(true);
  }



  return (
    <Card className="p-6">
      <div className="flex items-center gap-3 mb-4">
        <Activity className="h-5 w-5 text-primary" />
        <h3 className="text-lg font-semibold">Recent Activity</h3>
      </div>

      <div className="space-y-3">
        {activities.map((activity) => (
          <div
            key={activity.id}
            className="flex items-center justify-between p-3 bg-accent/30 rounded-lg"
          >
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
                  {activity.location && (
                    <>
                      <MapPin className="h-3 w-3" />
                      <span>{activity.location}</span>
                    </>
                  )}
                </div>
              </div>
            </div>

            <div className="text-right">
              <div className="text-xs text-muted-foreground">{activity.time}</div>
              <Badge
                variant="secondary"
                className="text-xs"
              >
                {activity.status === "success"
                  ? "Success"
                  : activity.status === "warning"
                  ? "Alert"
                  : "Info"}
              </Badge>
            </div>
          </div>
        ))}
      </div>

      <button
        onClick={handleAddActivity}
        disabled={hasLoggedActivity}
        className={`mt-4 px-4 py-2 rounded text-white ${
          hasLoggedActivity ? "bg-gray-400 cursor-not-allowed" : "bg-blue-600 hover:bg-blue-700"
        }`}      >
        Download recent activity
      </button>
    </Card>
  )
}
