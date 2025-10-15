import { SidebarGroup, SidebarGroupLabel, SidebarGroupContent } from "@/components/ui/sidebar"
import MarketStatusItem from "./forecast/market-status-item"
export default function MarketStatus() {
    return (
        <SidebarGroup>
            <SidebarGroupLabel className="text-xs font-semibold text-slate-500 uppercase tracking-wider px-3 py-2">
                Market status
            </SidebarGroupLabel>
            <SidebarGroupContent>
                <div className="px-4 py-3 space-y-3">
                    <MarketStatusItem label="S&P 500" value="+1.23%" valueColor="text-green-600" />
                    <MarketStatusItem label="NASDAQ" value="+ 0.9%" valueColor="text-green-600"/>
                    <MarketStatusItem label="DOW Jones" value="+ 0.5%" valueColor="text-green-600"/>
                </div>
            </SidebarGroupContent>
        </SidebarGroup>
    )
}