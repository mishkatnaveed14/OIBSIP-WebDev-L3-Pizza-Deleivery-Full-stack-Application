import { motion, AnimatePresence } from "motion/react";
import { useCartStore } from "../../store/useCartStore";
function FlyToCartLayer() {
  const flyParticles = useCartStore((s) => s.flyParticles);
  const cartButtonRect = useCartStore((s) => s.cartButtonRect);
  const removeFlyParticle = useCartStore((s) => s.removeFlyParticle);
  const targetX = cartButtonRect?.x ?? (typeof window !== "undefined" ? window.innerWidth - 60 : 1200);
  const targetY = cartButtonRect?.y ?? 32;
  return <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
      <AnimatePresence>
        {flyParticles.map((particle) => <motion.div
    key={particle.id}
    initial={{
      x: particle.startX - 20,
      y: particle.startY - 20,
      scale: 1.15,
      opacity: 1,
      rotate: 0
    }}
    animate={{
      x: [particle.startX - 20, (particle.startX + targetX) / 2, targetX - 14],
      y: [particle.startY - 20, Math.min(particle.startY, targetY) - 90, targetY - 14],
      scale: [1.15, 0.9, 0.35],
      opacity: [1, 1, 0.2],
      rotate: [0, 140, 290]
    }}
    exit={{ opacity: 0 }}
    transition={{ duration: 0.62, ease: [0.22, 1, 0.36, 1] }}
    onAnimationComplete={() => removeFlyParticle(particle.id)}
    className="fixed left-0 top-0 flex h-10 w-10 items-center justify-center rounded-full shadow-lg"
    style={{ backgroundColor: particle.color }}
  >
            {
    /* Mini pizza slice / topping SVG */
  }
            <svg viewBox="0 0 32 32" className="h-6 w-6">
              <circle cx="16" cy="16" r="13" fill="#FDE047" stroke="#B45309" strokeWidth="2.5" />
              <circle cx="16" cy="16" r="10" fill="#DC2626" opacity="0.85" />
              <circle cx="12" cy="13" r="2.2" fill="#FEF08A" />
              <circle cx="20" cy="14" r="2" fill="#FEF08A" />
              <circle cx="16" cy="20" r="2.2" fill="#2F6F4E" />
            </svg>
          </motion.div>)}
      </AnimatePresence>
    </div>;
}
export {
  FlyToCartLayer
};
