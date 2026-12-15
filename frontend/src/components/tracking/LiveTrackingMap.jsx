import { motion } from "motion/react";
import { Bike, CheckCircle2, Flame, Home, ReceiptText, XCircle } from "lucide-react";
const STAGES = [
  {
    key: "Order Received",
    title: "Order Received",
    subtitle: "Ticket printed at wood-fire bench",
    progress: 0.12
  },
  {
    key: "In Kitchen",
    title: "In 485\xB0C Oven",
    subtitle: "Hand-stretched & baking on stone hearth",
    progress: 0.4
  },
  {
    key: "Sent to Delivery",
    title: "On The Way",
    subtitle: "Thermal box riding to your street",
    progress: 0.76
  },
  {
    key: "Delivered",
    title: "Delivered Hot",
    subtitle: "Handed over at your doorstep",
    progress: 1
  }
];
function LiveTrackingMap({ status, city = "Mumbai", street = "Your Street" }) {
  const isCancelled = status === "Cancelled";
  const currentIdx = STAGES.findIndex((s) => s.key === status);
  const stageIdx = currentIdx === -1 ? 0 : currentIdx;
  const activeStage = STAGES[stageIdx];
  const riderPoint = (() => {
    if (stageIdx <= 1) return { x: 88, y: 185 };
    if (stageIdx === 2) return { x: 315, y: 112 };
    return { x: 512, y: 76 };
  })();
  return <div className="space-y-6">
      {
    /* Vector Neighborhood Route Map */
  }
      <div className="relative overflow-hidden rounded-3xl border border-stone-200 dark:border-stone-800 bg-[#EFEAE2] dark:bg-[#191714] p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <p className="text-xs font-mono uppercase tracking-wider text-stone-500 dark:text-stone-400">
              Live Dispatch Corridor · {city}
            </p>
            <h3 className="font-display text-lg font-bold text-stone-900 dark:text-stone-100">
              {isCancelled ? "Order Cancelled" : `${activeStage.title} \u2014 ${activeStage.subtitle}`}
            </h3>
          </div>
          <span className="font-mono text-xs font-semibold text-tomato-600 dark:text-tomato-400 tabular-nums">
            {isCancelled ? "Closed" : status === "Delivered" ? "Arrived" : status === "Sent to Delivery" ? "ETA ~8 min" : "ETA ~22 min"}
          </span>
        </div>

        <div className="relative aspect-[16/7] min-h-[200px] w-full overflow-hidden rounded-2xl border border-stone-300/70 dark:border-stone-800 bg-[#E6E0D5] dark:bg-[#13110F]">
          <svg
    viewBox="0 0 600 260"
    className="h-full w-full"
    role="img"
    aria-label={`Delivery route map showing status ${status}`}
  >
            {
    /* Subtle neighborhood street grid */
  }
            <g className="stroke-stone-300/80 dark:stroke-stone-800" strokeWidth="1.5" fill="none">
              <path d="M 0 60 H 600 M 0 130 H 600 M 0 205 H 600" />
              <path d="M 110 0 V 260 M 235 0 V 260 M 370 0 V 260 M 495 0 V 260" />
              <rect x="130" y="75" width="85" height="42" rx="6" className="fill-stone-300/35 dark:fill-stone-800/40 stroke-none" />
              <rect x="260" y="145" width="90" height="45" rx="6" className="fill-stone-300/35 dark:fill-stone-800/40 stroke-none" />
              <rect x="390" y="75" width="85" height="42" rx="6" className="fill-stone-300/35 dark:fill-stone-800/40 stroke-none" />
            </g>

            {
    /* Full planned delivery route */
  }
            <path
    d="M 88 185 C 165 185, 200 112, 315 112 C 415 112, 435 76, 512 76"
    fill="none"
    strokeWidth="6"
    strokeLinecap="round"
    className="stroke-stone-400/50 dark:stroke-stone-700"
    strokeDasharray="8 8"
  />

            {
    /* Active animated route line */
  }
            {!isCancelled && <motion.path
    d="M 88 185 C 165 185, 200 112, 315 112 C 415 112, 435 76, 512 76"
    fill="none"
    stroke="#D9381E"
    strokeWidth="6"
    strokeLinecap="round"
    initial={{ pathLength: 0.05 }}
    animate={{ pathLength: activeStage.progress }}
    transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
  />}

            {
    /* Kitchen Pin */
  }
            <g transform="translate(88, 185)">
              <circle r="18" fill="#D9381E" opacity="0.18" />
              <circle r="11" fill="#D9381E" />
              <text
    x="0"
    y="28"
    textAnchor="middle"
    className="fill-stone-800 dark:fill-stone-200 text-[11px] font-semibold"
  >
                Forno Vivo Oven
              </text>
            </g>

            {
    /* Destination Pin */
  }
            <g transform="translate(512, 76)">
              <circle r="18" fill="#2F6F4E" opacity="0.2" />
              <circle r="11" fill="#2F6F4E" />
              <text
    x="0"
    y="-18"
    textAnchor="middle"
    className="fill-stone-800 dark:fill-stone-200 text-[11px] font-semibold"
  >
                {street.slice(0, 22)}
              </text>
            </g>

            {
    /* Animated Rider Marker */
  }
            {!isCancelled && <motion.g
    initial={false}
    animate={{ x: riderPoint.x, y: riderPoint.y }}
    transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
  >
                <circle r="16" fill="#EAB308" />
                <circle r="16" fill="none" stroke="#1C1917" strokeWidth="2.5" />
                <circle r="4.5" fill="#1C1917" />
              </motion.g>}
          </svg>
        </div>

        {
    /* 4-Step Progress Bar */
  }
        {isCancelled ? <div className="mt-5 flex items-center gap-3 rounded-2xl border border-red-300 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 p-4 text-sm text-red-800 dark:text-red-300">
            <XCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
            <span>This order has been marked as Cancelled.</span>
          </div> : <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3">
            {STAGES.map((stage, idx) => {
    const completed = idx <= stageIdx;
    const isCurrent = idx === stageIdx;
    const Icon = idx === 0 ? ReceiptText : idx === 1 ? Flame : idx === 2 ? Bike : Home;
    return <div
      key={stage.key}
      className={`rounded-2xl border p-3.5 transition-colors ${isCurrent ? "border-tomato-600 bg-white dark:bg-[#221F1C]" : completed ? "border-basil-600/40 bg-white/70 dark:bg-[#1C1A17]" : "border-stone-200 dark:border-stone-800 opacity-60"}`}
    >
                  <div className="flex items-center justify-between">
                    <Icon
      className={`h-4 w-4 ${isCurrent ? "text-tomato-600" : completed ? "text-basil-600" : "text-stone-400"}`}
      aria-hidden="true"
    />
                    {completed && idx < stageIdx && <CheckCircle2 className="h-4 w-4 text-basil-600" aria-hidden="true" />}
                  </div>
                  <p className="mt-2 font-display text-sm font-bold text-stone-900 dark:text-stone-100">
                    {stage.title}
                  </p>
                  <p className="mt-0.5 text-xs text-stone-500 dark:text-stone-400 line-clamp-2">
                    {stage.subtitle}
                  </p>
                </div>;
  })}
          </div>}
      </div>
    </div>;
}
export {
  LiveTrackingMap
};
