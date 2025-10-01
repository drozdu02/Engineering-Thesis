import { Tooltip as UITooltip, TooltipContent, TooltipProvider, TooltipTrigger} from "@/components/ui/tooltip";
import { Info } from "lucide-react";


interface AccuracyItemProps{
    label : string;
    value? : number;
    tooltip? : string;
    colorClass? : string;
    formatPercent? : boolean;
}

export default function AccuracyItem({label, value, tooltip, colorClass, formatPercent} : AccuracyItemProps){
    const displayValue = value !== undefined
        ? formatPercent
            ? `${(value * 100).toFixed(2)}%`
            : value.toFixed(2)
        : "---";
    return(
        <li className="flex items-center gap-1">
            <strong>{label}:</strong>
            <UITooltip>
                <TooltipTrigger>
                <Info className={`w-4 h-4 cursor-pointer ${colorClass}`} />
                </TooltipTrigger>
                <TooltipContent>{tooltip}</TooltipContent>
            </UITooltip>
            <span>{displayValue}</span>
        </li>
    );
}