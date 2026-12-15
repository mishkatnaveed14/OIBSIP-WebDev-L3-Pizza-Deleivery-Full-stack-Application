import { useRef, useState } from "react";
function TiltCard({ children, className = "", maxTilt = 6 }) {
  const cardRef = useRef(null);
  const [transform, setTransform] = useState("perspective(950px) rotateX(0deg) rotateY(0deg) scale3d(1,1,1)");
  const handleMouseMove = (e) => {
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    const rotateY = (px - 0.5) * (maxTilt * 2);
    const rotateX = (0.5 - py) * (maxTilt * 2);
    setTransform(
      `perspective(950px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) scale3d(1.01,1.01,1.01)`
    );
  };
  const handleMouseLeave = () => {
    setTransform("perspective(950px) rotateX(0deg) rotateY(0deg) scale3d(1,1,1)");
  };
  return <div
    ref={cardRef}
    data-cursor="card"
    onMouseMove={handleMouseMove}
    onMouseLeave={handleMouseLeave}
    style={{ transform }}
    className={`transition-transform duration-200 ease-out will-change-transform ${className}`}
  >
      {children}
    </div>;
}
export {
  TiltCard
};
