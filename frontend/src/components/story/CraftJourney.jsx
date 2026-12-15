import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motion } from "motion/react";
import { GENERATED_IMAGES } from "../../data/previewCatalog";
import { SafeImage } from "../ui/SafeImage";
gsap.registerPlugin(ScrollTrigger);
const STEPS = [
  {
    index: "01",
    title: "Hand-Stretched 48h Dough",
    subtitle: "Slow cold fermentation",
    detail: "Tipo 00 stone-milled flour, wild sourdough levain, and sea salt rest 48 hours for an airy, digestible cornicione rim.",
    metric: "68% hydration \xB7 48h ferment",
    accentColor: "#EAB308"
  },
  {
    index: "02",
    title: "Crushed San Marzano Sauce",
    subtitle: "Uncooked bright acidity",
    detail: "Whole volcanic-soil tomatoes crushed by hand with cold-pressed olive oil and Sicilian sea salt\u2014never boiled before the oven.",
    metric: "100% DOP plum tomatoes",
    accentColor: "#D9381E"
  },
  {
    index: "03",
    title: "Fior di Latte & Garden Harvest",
    subtitle: "Layered to breathe",
    detail: "Hand-torn fresh mozzarella, sweet basil leaves, roasted cremini mushrooms, and crisp toppings balanced so the center stays crisp.",
    metric: "Zero moisture pooling",
    accentColor: "#2F6F4E"
  },
  {
    index: "04",
    title: "90 Seconds at 485\xB0C",
    subtitle: "Oak-fired brick dome",
    detail: "Launched off a dusted beechwood peel onto volcanic stone. Blistered leopard spots form in under ninety seconds.",
    metric: "485\xB0C hearth \xB7 90s bake",
    accentColor: "#EA580C"
  },
  {
    index: "05",
    title: "Vented Box to Your Door",
    subtitle: "Crisp steam-locked dispatch",
    detail: "Folded into a breathable corrugated thermal box and tracked live from our kitchen counter straight to your street.",
    metric: "Avg 24 min \xB7 Live SSE GPS",
    accentColor: "#D9381E"
  }
];
function CraftJourney() {
  const sectionRef = useRef(null);
  const [activeStep, setActiveStep] = useState(0);
  const [scrollProgress, setScrollProgress] = useState(0);
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) return;
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: el,
        start: "top 25%",
        end: "bottom 75%",
        scrub: true,
        onUpdate: (self) => {
          const p = self.progress;
          setScrollProgress(p);
          const idx = Math.min(STEPS.length - 1, Math.floor(p * STEPS.length));
          setActiveStep(idx);
        }
      });
    }, el);
    return () => ctx.revert();
  }, []);
  const current = STEPS[activeStep];
  const sauceScale = activeStep >= 1 ? 1 : 0;
  const cheeseOpacity = activeStep >= 2 ? 1 : 0;
  const bakeGlow = activeStep === 3 ? 1 : 0;
  const boxClosed = activeStep === 4;
  return <section
    ref={sectionRef}
    id="craft-story"
    className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20 lg:py-28 border-t border-stone-200 dark:border-stone-800"
  >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-tomato-600 dark:text-tomato-500">
            Craft Choreography
          </p>
          <h2 className="mt-2 font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-stone-900 dark:text-stone-100 max-w-2xl [text-wrap:balance]">
            From flour bench to front door in five acts.
          </h2>
        </div>
        <p className="text-sm text-stone-600 dark:text-stone-400 max-w-sm">
          Scroll through each step—or click any chapter—to watch our pie transform from raw dough to boxed delivery.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
        {
    /* Sticky visual stage */
  }
        <div className="lg:col-span-6 lg:sticky lg:top-24">
          <div className="relative overflow-hidden rounded-3xl border border-stone-200 dark:border-stone-800 bg-[#F2EEE8] dark:bg-[#191715] p-6 sm:p-8">
            {
    /* Top stage indicator bar */
  }
            <div className="flex items-center justify-between text-xs font-mono text-stone-500 dark:text-stone-400 mb-6">
              <span className="tabular-nums">
                Chapter {current.index} / 05
              </span>
              <span className="tabular-nums">{current.metric}</span>
            </div>

            {
    /* Interactive layered SVG + Photo stage */
  }
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-stone-950 flex items-center justify-center">
              {
    /* Background photography transitions subtly on Stage 0 & Stage 3 */
  }
              <SafeImage
    src={activeStep === 3 ? GENERATED_IMAGES.woodOven : GENERATED_IMAGES.doughBench}
    alt={current.title}
    className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${activeStep === 0 || activeStep === 3 ? "opacity-35" : "opacity-15"}`}
  />
              <div
    aria-hidden="true"
    className="absolute inset-0 bg-gradient-to-t from-stone-950/90 via-stone-950/50 to-stone-950/30"
  />

              {
    /* Live SVG Craft Transformation Stage */
  }
              <div className="relative z-10 flex items-center justify-center w-64 h-64 sm:w-72 sm:h-72">
                {
    /* Heat glow ring during oven stage */
  }
                <motion.div
    animate={{ opacity: bakeGlow, scale: bakeGlow ? [0.96, 1.04, 0.98] : 0.9 }}
    transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
    className="absolute -inset-6 rounded-full bg-radial from-orange-500/45 via-tomato-600/20 to-transparent blur-xl pointer-events-none"
  />

                {
    /* Pizza Box Transformation on Stage 5 */
  }
                <motion.div
    animate={{
      scale: boxClosed ? 1 : 0.72,
      opacity: boxClosed ? 1 : 0,
      y: boxClosed ? 0 : 30
    }}
    transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
    className="absolute inset-4 rounded-2xl border-2 border-amber-300/60 bg-[#C89D66] shadow-2xl flex flex-col items-center justify-center p-5 text-center pointer-events-none"
  >
                  <div className="w-full border border-stone-900/20 rounded-xl p-4 bg-[#D6AD78]">
                    <p className="font-display text-lg font-extrabold tracking-tight text-stone-900">
                      FORNO VIVO
                    </p>
                    <p className="mt-1 text-xs font-mono uppercase tracking-widest text-stone-800">
                      Wood-Fired Express
                    </p>
                    <div className="mt-3 h-1 w-16 mx-auto rounded-full bg-tomato-600" />
                    <p className="mt-3 text-xs font-medium text-stone-800">
                      Vented Crisp Seal · Dispatched
                    </p>
                  </div>
                </motion.div>

                {
    /* Dough -> Sauce -> Toppings -> Baked Pie SVG */
  }
                <motion.svg
    viewBox="0 0 260 260"
    animate={{
      scale: boxClosed ? 0.65 : 1,
      opacity: boxClosed ? 0 : 1,
      rotate: scrollProgress * 42
    }}
    transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
    className="w-full h-full drop-shadow-2xl"
  >
                  {
    /* Dough crust rim */
  }
                  <circle
    cx="130"
    cy="130"
    r="112"
    fill={activeStep >= 3 ? "#D48C46" : "#F3DEC0"}
    stroke={activeStep >= 3 ? "#7C2D12" : "#D6B88D"}
    strokeWidth="12"
  />
                  {
    /* Inner stretched dough */
  }
                  <circle
    cx="130"
    cy="130"
    r="98"
    fill={activeStep >= 3 ? "#E5A963" : "#F7E7CE"}
  />

                  {
    /* Leopard char spots in oven */
  }
                  {activeStep >= 3 && <g fill="#29170B" opacity="0.72">
                      <circle cx="34" cy="95" r="5" />
                      <circle cx="222" cy="108" r="6" />
                      <circle cx="96" cy="24" r="5" />
                      <circle cx="174" cy="228" r="6" />
                      <circle cx="48" cy="188" r="4.5" />
                      <circle cx="212" cy="176" r="5" />
                    </g>}

                  {
    /* San Marzano tomato sauce layer */
  }
                  <motion.circle
    cx="130"
    cy="130"
    r="88"
    fill="#D9381E"
    initial={false}
    animate={{ scale: sauceScale, opacity: sauceScale }}
    transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
    style={{ transformOrigin: "130px 130px" }}
  />

                  {
    /* Mozzarella & Toppings layer */
  }
                  <motion.g
    initial={false}
    animate={{ opacity: cheeseOpacity, scale: cheeseOpacity ? 1 : 0.7 }}
    transition={{ duration: 0.4 }}
    style={{ transformOrigin: "130px 130px" }}
  >
                    {
    /* Melted mozzarella patches */
  }
                    <circle cx="95" cy="92" r="22" fill="#FEF3C7" opacity="0.94" />
                    <circle cx="164" cy="96" r="20" fill="#FEF3C7" opacity="0.94" />
                    <circle cx="132" cy="145" r="26" fill="#FEF3C7" opacity="0.94" />
                    <circle cx="88" cy="158" r="19" fill="#FEF3C7" opacity="0.94" />
                    <circle cx="172" cy="160" r="21" fill="#FEF3C7" opacity="0.94" />

                    {
    /* Crispy pepperoni / tomatoes */
  }
                    <circle cx="114" cy="116" r="10" fill="#B91C1C" />
                    <circle cx="155" cy="128" r="11" fill="#B91C1C" />
                    <circle cx="105" cy="172" r="9.5" fill="#B91C1C" />
                    <circle cx="162" cy="82" r="9" fill="#B91C1C" />

                    {
    /* Fresh sweet basil leaves */
  }
                    <ellipse cx="130" cy="88" rx="11" ry="6" transform="rotate(-25 130 88)" fill="#2F6F4E" />
                    <ellipse cx="145" cy="165" rx="12" ry="6" transform="rotate(32 145 165)" fill="#2F6F4E" />
                    <ellipse cx="82" cy="130" rx="10" ry="5.5" transform="rotate(15 82 130)" fill="#2F6F4E" />
                  </motion.g>
                </motion.svg>
              </div>

              {
    /* Bottom caption scrim */
  }
              <div className="absolute bottom-0 inset-x-0 z-20 p-5 bg-gradient-to-t from-black/85 via-black/45 to-transparent">
                <p className="font-display text-lg font-bold text-white">{current.title}</p>
                <p className="text-xs text-stone-300 mt-0.5">{current.subtitle}</p>
              </div>
            </div>

            {
    /* Linear progress bar */
  }
            <div className="mt-5 h-1.5 w-full overflow-hidden rounded-full bg-stone-300 dark:bg-stone-800">
              <div
    className="h-full rounded-full bg-tomato-600 transition-all duration-150"
    style={{ width: `${(activeStep + 1) / STEPS.length * 100}%` }}
  />
            </div>
          </div>
        </div>

        {
    /* Scrollable 5-chapter prose rail */
  }
        <div className="lg:col-span-6 space-y-5">
          {STEPS.map((step, idx) => {
    const isActive = idx === activeStep;
    return <button
      key={step.index}
      type="button"
      onClick={() => setActiveStep(idx)}
      className={`w-full text-left rounded-2xl border p-6 transition-all duration-200 ${isActive ? "border-tomato-600/60 bg-white dark:bg-[#1C1917] shadow-sm" : "border-stone-200 dark:border-stone-800 bg-transparent hover:bg-white/60 dark:hover:bg-[#191715]"}`}
    >
                <div className="flex items-center justify-between gap-4">
                  <span className="font-mono text-xs font-semibold text-tomato-600 dark:text-tomato-500">
                    {step.index}. {step.subtitle}
                  </span>
                  <span className="text-xs font-mono text-stone-500 dark:text-stone-400">
                    {step.metric}
                  </span>
                </div>
                <h3 className="mt-2 font-display text-xl sm:text-2xl font-bold text-stone-900 dark:text-stone-100">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-stone-600 dark:text-stone-400">
                  {step.detail}
                </p>
              </button>;
  })}
        </div>
      </div>
    </section>;
}
export {
  CraftJourney
};
