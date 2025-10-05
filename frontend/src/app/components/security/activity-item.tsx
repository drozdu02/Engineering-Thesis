import { useState } from "react";

interface ActivityItem {
  id: string;
  action: string;
  device: string;
  location?: string;
  time: string;
  status: "success" | "warning" | "info";
  icon: "desktop" | "mobile";
}


export default function useActivityLog(){
    const [activities, setActivites] = useState<ActivityItem[]>([]);

    const addActivity = async (action : string, status : "success" | "warning" | "info") => {
        const device = navigator.userAgent;
        const icon = /Mobile|Android|iPhone/i.test(device) ? "mobile" : "desktop";

        const newActivity : ActivityItem = {
            id : crypto.randomUUID(),
            action,
            device,
            time : new Date().toLocaleString(),
            status,
            icon,
        };

        if (navigator.geolocation){
            navigator.geolocation.getCurrentPosition(
                async (position) => {
                    const {latitude, longitude} = position.coords;
                    try{
                        const res = await fetch(
                            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`
                        )
                        const data = await res.json();
                        const city = data.address.city || data.address.town || data.address.village || '';
                        const country = data.address.country || '';
                        newActivity.location = city && country;
                    }catch{
                        newActivity.location = `${latitude.toFixed(2)}, ${longitude.toFixed(2)}`;
                    }
                    setActivites((prev) => [newActivity, ...prev]);
                },
            );
        }else {
            setActivites((prev) => [newActivity, ...prev]);
        }


    }
    return {activities, addActivity};
}