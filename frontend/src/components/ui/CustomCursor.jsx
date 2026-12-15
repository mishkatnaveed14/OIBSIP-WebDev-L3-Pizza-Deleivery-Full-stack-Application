import { useEffect, useRef, useState } from "react";
function CustomCursor() {
  const ringRef = useRef(null);
  const dotRef = useRef(null);
  const [enabled, setEnabled] = useState(false);
  const [variant, setVariant] = useState("default");
  useEffect(() => {
    if (typeof window === "undefined") return;
    const finePointer = window.matchMedia("(pointer: fine)").matches;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!finePointer || reducedMotion) return;
    setEnabled(true);
    let mouseX = -100;
    let mouseY = -100;
    let ringX = -100;
    let ringY = -100;
    let rafId = 0;
    const onMove = (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;
      }
      const target = e.target;
      if (target?.closest('[data-cursor="card"]')) {
        setVariant("card");
      } else if (target?.closest('a, button, input, select, textarea, [role="button"]')) {
        setVariant("interactive");
      } else {
        setVariant("default");
      }
    };
    const tick = () => {
      ringX += (mouseX - ringX) * 0.2;
      ringY += (mouseY - ringY) * 0.2;
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
      }
      rafId = requestAnimationFrame(tick);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    rafId = requestAnimationFrame(tick);
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(rafId);
    };
  }, []);
  if (!enabled) return null;
  return <>
      <div
    ref={ringRef}
    aria-hidden="true"
    className={`pointer-events-none fixed left-0 top-0 z-50 -ml-4 -mt-4 h-8 w-8 rounded-full border transition-all duration-150 will-change-transform ${variant === "card" ? "scale-150 border-tomato-600/80 bg-tomato-600/10" : variant === "interactive" ? "scale-125 border-cheese-500/80 bg-cheese-500/10" : "scale-100 border-stone-900/30 dark:border-stone-100/30"}`}
  />
      <div
    ref={dotRef}
    aria-hidden="true"
    className="pointer-events-none fixed left-0 top-0 z-50 -ml-1 -mt-1 h-2 w-2 rounded-full bg-tomato-600 will-change-transform"
  />
    </>;
}
export {
  CustomCursor
};
