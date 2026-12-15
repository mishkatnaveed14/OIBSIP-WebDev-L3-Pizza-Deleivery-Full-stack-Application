import { useState } from "react";
import { Flame } from "lucide-react";
function SafeImage({ src, alt, className = "", loading = "eager" }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) {
    return <div
      role="img"
      aria-label={alt}
      className={`flex flex-col items-center justify-center bg-gradient-to-br from-stone-200 via-[#EDE6DC] to-stone-300 dark:from-stone-800 dark:via-[#231F1B] dark:to-stone-900 text-stone-500 dark:text-stone-400 p-4 text-center ${className}`}
    >
        <Flame className="h-6 w-6 text-tomato-600/80 mb-1.5" aria-hidden="true" />
        <span className="text-xs font-medium line-clamp-2">{alt}</span>
      </div>;
  }
  return <img
    src={src}
    alt={alt}
    loading={loading}
    decoding="async"
    referrerPolicy="no-referrer"
    onError={() => setFailed(true)}
    className={className}
  />;
}
export {
  SafeImage
};
