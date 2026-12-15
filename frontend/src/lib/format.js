import { GENERATED_IMAGES } from "../data/previewCatalog";
function formatINR(amount) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: amount % 1 === 0 ? 0 : 2
  }).format(amount);
}
function formatTimestamp(iso) {
  if (!iso) return "Just now";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "Just now";
  return date.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit"
  });
}
function getPizzaImageUrl(pizza) {
  if (pizza.image?.url) return pizza.image.url;
  const lower = pizza.name.toLowerCase();
  if (lower.includes("pepperoni") || lower.includes("diavola") || pizza.category === "non-veg") {
    return GENERATED_IMAGES.pepperoniDiavola;
  }
  if (lower.includes("mushroom") || lower.includes("truffle") || pizza.category === "specialty") {
    return GENERATED_IMAGES.truffleMushroom;
  }
  if (lower.includes("pesto") || lower.includes("garden") || pizza.category === "veg") {
    return GENERATED_IMAGES.gardenPesto;
  }
  return GENERATED_IMAGES.heroMargherita;
}
export {
  formatINR,
  formatTimestamp,
  getPizzaImageUrl
};
