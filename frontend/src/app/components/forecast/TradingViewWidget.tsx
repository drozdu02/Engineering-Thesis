import { useEffect, useRef, memo } from "react";

interface TradingViewWidgetProps{
    symbol? : string;
}


const TradingViewWidget: React.FC<TradingViewWidgetProps> = ({ symbol }) => {
  const container = useRef<HTMLDivElement>(null);

  useEffect(() => {
  if (!container.current || !symbol) return;

    const script = document.createElement("script");
    script.src = "https://s3.tradingview.com/external-embedding/embed-widget-advanced-chart.js";
    script.type = "text/javascript";
    script.async = true;
    script.innerHTML = JSON.stringify({
    allow_symbol_change: true,
    calendar: false,
    details: false,
    hide_side_toolbar: true,
    hide_top_toolbar: false,
    hide_legend: false,
    hide_volume: false,
    hotlist: false,
    interval: "D",
    locale: "en",
    save_image: true,
    style: "1",
    symbol: symbol,
    theme: "light",
    timezone: "America/New_York",
    backgroundColor: "#ffffff",
    gridColor: "rgba(46, 46, 46, 0.06)",
    watchlist: [],
    withdateranges: true,
    compareSymbols: [],
    studies: [],
    autosize: true
  });

  container.current.appendChild(script);

  return () => {
    if (container.current) {
      container.current.innerHTML = "";
    }
  };
}, [symbol]);

  return (
    <div
      ref={container}
      style={{ width: "100%", height: "100%" }}
      className="tradingview-widget-container"
    />
  );
};

export default memo(TradingViewWidget);