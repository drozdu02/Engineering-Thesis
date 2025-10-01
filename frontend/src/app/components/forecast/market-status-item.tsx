interface MarketStatusItemProps {
  label: string;
  value: string;
  valueColor?: string;
}

export default function MarketStatusItem({ label, value, valueColor = "text-green-600" }: MarketStatusItemProps) {
  return (
    <div className="flex items-center justify-between text-sm">
      <span className="text-slate-600">{label}</span>
      <span className={`font-semibold ${valueColor}`}>{value}</span>
    </div>
  );
}