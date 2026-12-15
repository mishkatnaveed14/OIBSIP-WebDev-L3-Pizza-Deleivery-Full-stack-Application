import { Flame } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import margheritaPhoto from "../../assets/images/hero_artisan_pizza_1796186438163.jpg";
import mushroomPhoto from "../../assets/images/pizza_truffle_mushroom_1796186439086.jpg";
import pepperoniPhoto from "../../assets/images/pizza_pepperoni_diavola_1796186441152.jpg";
import gardenPhoto from "../../assets/images/pizza_garden_pesto_1796186439884.jpg";

const PREVIEW_PHOTOS = [
  { src: mushroomPhoto, alt: "Wood-fired mushroom and truffle pizza" },
  { src: gardenPhoto, alt: "Wood-fired garden pesto pizza" },
  { src: pepperoniPhoto, alt: "Wood-fired pepperoni pizza" },
  { src: margheritaPhoto, alt: "Artisan wood-fired pizza with mozzarella" },
];

function getPreviewPhoto(sauceName, cheeseName, selectedToppings) {
  const ingredients = `${sauceName} ${cheeseName} ${selectedToppings
    .map((topping) => topping.name)
    .join(" ")}`.toLowerCase();

  if (/mushroom|truffle|funghi/.test(ingredients)) return PREVIEW_PHOTOS[0];
  if (/pesto|basil|arugula|spinach|olive/.test(ingredients)) return PREVIEW_PHOTOS[1];
  if (/pepperoni|sausage|chili|jalape/.test(ingredients)) return PREVIEW_PHOTOS[2];
  return PREVIEW_PHOTOS[3];
}

function PizzaPhotoPreview({ size, baseName, sauceName, cheeseName, selectedToppings = [] }) {
  const reduceMotion = useReducedMotion();
  const photo = getPreviewPhoto(sauceName, cheeseName, selectedToppings);
  const ingredients = [baseName, sauceName, cheeseName, ...selectedToppings.map((item) => item.name)];

  return (
    <section
      aria-label="Custom pizza photo preview"
      className="relative isolate h-full min-h-[420px] overflow-hidden rounded-3xl bg-stone-950 shadow-xl"
    >
      <motion.img
        key={photo.src}
        src={photo.src}
        alt={photo.alt}
        width="1200"
        height="900"
        loading="eager"
        initial={reduceMotion ? false : { opacity: 0.65, scale: 1.025 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: reduceMotion ? 0 : 0.35 }}
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-stone-950/90 via-stone-950/15 to-stone-950/20" />

      <div className="absolute inset-x-0 top-0 flex items-center justify-between gap-3 p-4 sm:p-6">
        <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-stone-950/55 px-3 py-2 text-[10px] font-bold uppercase tracking-[0.14em] text-white backdrop-blur-md sm:text-xs">
          <Flame className="h-3.5 w-3.5 text-cheese-400" aria-hidden="true" />
          Wood-fired inspiration
        </span>
        <span className="rounded-full bg-white/90 px-3 py-2 text-xs font-bold capitalize text-stone-900 shadow-sm">
          {size} pie
        </span>
      </div>

      <div className="absolute inset-x-0 bottom-0 p-5 sm:p-7">
        <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-orange-200">
          Your pizza, your way
        </p>
        <h2 className="mt-1 font-display text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
          Made fresh to your taste
        </h2>
        <p className="mt-2 max-w-xl text-xs leading-relaxed text-white/80 sm:text-sm">
          Photo inspiration for your custom pie. Your selected ingredients are listed below.
        </p>

        <div className="mt-4 flex max-h-24 flex-wrap gap-2 overflow-y-auto">
          {ingredients.map((ingredient, index) => (
            <span
              key={`${ingredient}-${index}`}
              className="rounded-full border border-white/20 bg-stone-950/50 px-3 py-1.5 text-[11px] font-semibold text-white backdrop-blur-md"
            >
              {ingredient}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

export { PizzaPhotoPreview };
