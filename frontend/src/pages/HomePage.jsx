import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Bike,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  CreditCard,
  Flame,
  Leaf,
  Mail,
  Phone,
  Pizza,
  Plus,
  Radio,
  ShieldCheck,
  Star,
  Tag,
  Users
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { Layout } from "../components/layout/Layout";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { SafeImage } from "../components/ui/SafeImage";
import { GENERATED_IMAGES, PREVIEW_PIZZAS } from "../data/previewCatalog";
import { pizzasApi } from "../lib/api";
import { formatINR, getPizzaImageUrl } from "../lib/format";
import { useCartStore } from "../store/useCartStore";
const homeCategories = [{ label: "Pizzas", slug: "all", Icon: Pizza }];
const trustItems = [
  {
    title: "30 min delivery",
    detail: "A quick trip from oven to door.",
    Icon: Clock
  },
  {
    title: "Fresh ingredients",
    detail: "Quality produce, prepped with care.",
    Icon: Leaf
  },
  {
    title: "10k+ happy customers",
    detail: "Thanks for making us part of dinner.",
    Icon: Users
  },
  {
    title: "Hygienic kitchen",
    detail: "Clean prep, every step of the way.",
    Icon: ShieldCheck
  }
];
const HERO_VIDEO_URL = "https://assets.mixkit.co/videos/44001/44001-720.mp4";
const HERO_VIDEO_POSTER = "https://assets.mixkit.co/videos/44001/44001-thumb-720-0.jpg";
const steps = [
  {
    number: "01",
    title: "Make it your own",
    description: "Choose an oven favourite or build a custom pie with the crust, sauce, cheese, and toppings you love.",
    Icon: Pizza
  },
  {
    number: "02",
    title: "Checkout, simply",
    description: "Review your bag, confirm your delivery details, and complete payment through secure checkout.",
    Icon: CreditCard
  },
  {
    number: "03",
    title: "Follow it to your door",
    description: "Track each update as your order moves from Order Received to In Kitchen and Sent to Delivery.",
    Icon: Bike
  }
];
const sampleReviews = [
  {
    initials: "AR",
    name: "Aarav R.",
    text: "The crust was crisp at the edges and soft in the middle. Exactly what I want on pizza night."
  },
  {
    initials: "MS",
    name: "Maya S.",
    text: "The pesto and roasted tomatoes tasted so fresh. Adding this one to my regular order."
  },
  {
    initials: "ZK",
    name: "Zoya K.",
    text: "Easy to order, thoughtfully packed, and the pizza arrived warm. A lovely dinner at home."
  }
];
const samplePizzaRatings = [4.9, 4.8, 4.8, 4.7];
const builderSteps = [
  "Choose your crust",
  "Pick a sauce",
  "Select your cheese",
  "Add your toppings"
];
const comboIdeas = [
  {
    eyebrow: "For two",
    title: "Movie Night Duo",
    description: "Pick two oven favourites for a table made for sharing.",
    selection: "2 pizza picks",
    imageIndex: 0,
    href: "/menu?category=all",
    action: "Choose your pizzas"
  },
  {
    eyebrow: "For the crew",
    title: "The Family Table",
    description: "Mix classic and signature pies for an easy crowd-pleaser.",
    selection: "3 pizza picks",
    imageIndex: 1,
    href: "/menu?category=all",
    action: "Browse the menu"
  },
  {
    eyebrow: "Make it yours",
    title: "The Custom Pair",
    description: "Build one your way, then add another favourite from the menu.",
    selection: "1 custom + 1 favourite",
    imageIndex: 2,
    href: "/builder",
    action: "Build a custom pie"
  }
];
const whyChooseFeatures = [
  {
    eyebrow: "3D pizza studio",
    title: "Make each layer yours",
    description: "Choose your crust, sauce, cheese, and toppings while previewing your pizza in 3D.",
    Icon: Pizza
  },
  {
    eyebrow: "Stock-aware choices",
    title: "Choose with confidence",
    description: "Unavailable ingredients are marked in the builder, so you can choose from what is in stock.",
    Icon: CheckCircle2
  },
  {
    eyebrow: "Order tracking",
    title: "Keep an eye on progress",
    description: "Follow status updates from Order Received through the kitchen and delivery.",
    Icon: Radio
  },
  {
    eyebrow: "Clear checkout",
    title: "Know the total before paying",
    description: "Review your subtotal, delivery fee, and total before continuing to Stripe checkout.",
    Icon: CreditCard
  }
];
const faqItems = [
  {
    question: "How do I build a custom pizza?",
    answer: <>
        Open the{" "}
        <Link
      to="/builder"
      className="font-semibold text-tomato-700 underline decoration-tomato-600/30 underline-offset-2 hover:text-tomato-800 dark:text-tomato-400 dark:hover:text-tomato-300"
    >
          3D Pizza Studio
        </Link>{" "}
        to choose a size, crust, sauce, cheese, and available toppings. Your preview and price
        update as you build.
      </>
  },
  {
    question: "What if an ingredient is out of stock?",
    answer: "Unavailable ingredients are disabled in the builder, so you can choose from options currently in stock."
  },
  {
    question: "How can I track my order?",
    answer: <>
        Sign in, open{" "}
        <Link
      to="/orders"
      className="font-semibold text-tomato-700 underline decoration-tomato-600/30 underline-offset-2 hover:text-tomato-800 dark:text-tomato-400 dark:hover:text-tomato-300"
    >
          Orders
        </Link>
        , and select Track. Your order view shows updates from Order Received through delivery.
      </>
  },
  {
    question: "Which payment options are available?",
    answer: "Checkout opens Stripe Checkout. The payment options available for your order are shown on that secure payment page."
  },
  {
    question: "What is included in my order total?",
    answer: "Before paying, you can review your subtotal, GST, delivery fee, and final total in the checkout summary."
  },
  {
    question: "Are the combo previews discounted?",
    answer: "The combos on this page are preview concepts only. Bundle discounts are not configured, so current menu prices apply."
  }
];
function HomePage() {
  const [pizzas, setPizzas] = useState(PREVIEW_PIZZAS);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const addItem = useCartStore((s) => s.addItem);
  const triggerFlyAnimation = useCartStore((s) => s.triggerFlyAnimation);
  const prefersReducedMotion = useReducedMotion();
  const reducedMotion = prefersReducedMotion ?? false;
  const reviewsRef = useRef(null);
  useEffect(() => {
    let mounted = true;
    pizzasApi.list().then((list) => {
      if (mounted && list.length > 0) setPizzas(list);
    }).catch(() => {
    }).finally(() => {
      if (mounted) setCatalogLoading(false);
    });
    return () => {
      mounted = false;
    };
  }, []);
  const handleQuickAdd = (e, pizza) => {
    const rect = e.currentTarget.getBoundingClientRect();
    triggerFlyAnimation(rect.left + rect.width / 2, rect.top + rect.height / 2, pizza.name);
    addItem({
      itemType: "premade",
      pizzaId: pizza._id,
      name: pizza.name,
      size: "medium",
      quantity: 1,
      unitPrice: pizza.prices.medium,
      imageUrl: getPizzaImageUrl(pizza)
    });
  };
  const scrollReviews = (direction) => {
    const track = reviewsRef.current;
    if (!track) return;
    track.scrollBy({
      left: direction * Math.max(track.clientWidth * 0.8, 280),
      behavior: reducedMotion ? "auto" : "smooth"
    });
  };
  const visiblePizzas = pizzas.slice(0, 4);
  const availablePizzaCount = pizzas.filter((pizza) => pizza.isAvailable).length;
  const sizeOptionCount = Object.keys(pizzas[0]?.prices ?? {}).length;
  const homeStats = [
    {
      value: String(availablePizzaCount),
      label: "available pizzas",
      detail: "In the current menu catalog",
      Icon: Pizza
    },
    {
      value: String(sizeOptionCount),
      label: "size options",
      detail: "Small, medium, and large",
      Icon: CheckCircle2
    },
    {
      value: String(builderSteps.length),
      label: "customisable layers",
      detail: "Crust, sauce, cheese, toppings",
      Icon: ShieldCheck
    },
    {
      value: "Live",
      label: "order updates",
      detail: "Follow progress through delivery",
      Icon: Radio
    }
  ];
  const revealInitial = reducedMotion ? false : { opacity: 0, y: 22 };
  const revealTransition = { duration: reducedMotion ? 0 : 0.45, ease: "easeOut" };
  return <Layout>
      <section className="relative isolate min-h-[640px] overflow-hidden border-b border-white/10 bg-stone-950 text-white lg:min-h-[700px]">
        <SafeImage
    src={HERO_VIDEO_POSTER}
    alt=""
    loading="eager"
    className="absolute inset-0 h-full w-full object-cover"
  />
        <video
    aria-hidden="true"
    tabIndex={-1}
    autoPlay={!reducedMotion}
    loop
    muted
    playsInline
    preload={reducedMotion ? "none" : "metadata"}
    poster={HERO_VIDEO_POSTER}
    className="absolute inset-0 h-full w-full object-cover"
  >
          <source src={HERO_VIDEO_URL} type="video/mp4" />
        </video>
        <div
    aria-hidden="true"
    className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/30 to-black/65 lg:bg-gradient-to-r lg:from-black/75 lg:via-black/30 lg:to-transparent"
  />
        <div className="relative mx-auto grid min-h-[640px] max-w-7xl items-center px-4 py-12 sm:px-6 sm:py-16 lg:min-h-[700px] lg:grid-cols-2 lg:px-8 lg:py-20">
          <motion.div
    initial={revealInitial}
    animate={{ opacity: 1, y: 0 }}
    transition={revealTransition}
    className="relative z-10 max-w-2xl"
  >
            <div className="mb-7">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-black/30 px-3.5 py-2 text-[11px] font-bold uppercase tracking-[0.16em] text-white backdrop-blur-md">
                <Flame className="h-4 w-4 text-cheese-300" aria-hidden="true" />
                Fresh from our oven
              </span>
            </div>

            <h1 className="max-w-xl font-display text-5xl font-extrabold leading-[0.98] tracking-[-0.045em] text-white [text-wrap:balance] sm:text-6xl lg:text-7xl">
              Make tonight
              <span className="mt-1 block text-tomato-400">delicious.</span>
            </h1>
            <p className="mt-5 max-w-lg text-base leading-7 text-stone-100/95 sm:mt-6 sm:text-lg sm:leading-8">
              Hand-stretched dough, generous toppings, and bubbling cheese—made fresh to order and
              delivered hot to your door.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3 sm:mt-8">
              <Link
    to="/menu"
    className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-tomato-600 px-6 text-sm font-bold text-white shadow-lg shadow-black/25 transition hover:-translate-y-0.5 hover:bg-tomato-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-stone-950"
  >
                Order Now
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
    to="/menu"
    className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-white/35 bg-black/20 px-5 text-sm font-semibold text-white backdrop-blur-sm transition hover:-translate-y-0.5 hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-stone-950"
  >
                View Menu
              </Link>
            </div>

            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 border-t border-white/25 pt-5 text-sm font-medium text-stone-100 sm:mt-9">
              <span className="inline-flex items-center gap-2.5">
                <Flame className="h-4 w-4 text-cheese-300" aria-hidden="true" />
                Freshly baked to order
              </span>
              <span className="inline-flex items-center gap-2.5">
                <Bike className="h-4 w-4 text-cheese-300" aria-hidden="true" />
                Free delivery over ₹500
              </span>
            </div>
          </motion.div>
        </div>
      </section>

      <motion.section
    aria-label="The Forno Vivo promise"
    initial={reducedMotion ? false : { opacity: 0, y: 16 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, amount: 0.3 }}
    transition={{ duration: reducedMotion ? 0 : 0.4, ease: "easeOut" }}
    className="border-y border-stone-200/80 bg-white dark:border-stone-800 dark:bg-[#191715]"
  >
        <div className="mx-auto max-w-7xl px-4 py-7 sm:px-6 sm:py-8 lg:px-8">
          <div className="mb-5 flex items-center gap-3">
            <span className="h-px w-8 bg-tomato-600 dark:bg-tomato-500" aria-hidden="true" />
            <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-stone-500 dark:text-stone-400">
              The Forno Vivo promise
            </p>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4">
            {trustItems.map(({ title, detail, Icon }, index) => <motion.div
    key={title}
    initial={reducedMotion ? false : { opacity: 0, y: 12 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, amount: 0.35 }}
    transition={{
      duration: reducedMotion ? 0 : 0.35,
      delay: reducedMotion ? 0 : index * 0.07,
      ease: "easeOut"
    }}
    className={`flex min-h-[92px] items-center gap-3 px-3 py-4 sm:gap-4 sm:px-5 ${index % 2 === 1 ? "border-l border-stone-200 dark:border-stone-800" : ""} ${index > 1 ? "border-t border-stone-200 dark:border-stone-800 lg:border-t-0" : ""} ${index > 0 ? "lg:border-l lg:border-stone-200 dark:lg:border-stone-800" : ""}`}
  >
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-tomato-50 text-tomato-700 dark:bg-tomato-950/60 dark:text-tomato-400 sm:h-11 sm:w-11">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <h2 className="font-display text-sm font-bold leading-snug text-stone-950 dark:text-stone-50 sm:text-base">
                    {title}
                  </h2>
                  <p className="mt-1 text-xs leading-5 text-stone-600 dark:text-stone-400">
                    {detail}
                  </p>
                </div>
              </motion.div>)}
          </div>
        </div>
      </motion.section>

      <motion.section
    aria-label="Food categories"
    initial={reducedMotion ? false : { opacity: 0, y: 18 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, amount: 0.18 }}
    transition={revealTransition}
    className="bg-[#F2EEE8] py-12 dark:bg-[#171513] sm:py-16"
  >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-7 flex flex-col gap-2 sm:mb-8">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-tomato-600 dark:text-tomato-400">
              Find your favourite
            </p>
            <h2 className="font-display text-3xl font-extrabold tracking-tight text-stone-950 dark:text-stone-50 sm:text-4xl">
              Browse the menu
            </h2>
          </div>

          {catalogLoading ? <div
    role="status"
    aria-label="Loading menu categories"
    aria-busy="true"
    className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-3 no-scrollbar sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-3"
  >
              <div className="h-64 w-[min(82vw,360px)] shrink-0 snap-start animate-pulse rounded-3xl border border-stone-200 bg-white/70 dark:border-stone-800 dark:bg-[#211C18] sm:h-72 sm:w-auto" />
              <span className="sr-only">Loading menu categories</span>
            </div> : pizzas.length > 0 ? <div className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-3 no-scrollbar sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-3">
              {homeCategories.map(({ label, slug, Icon }, index) => <motion.div
    key={slug}
    initial={reducedMotion ? false : { opacity: 0, y: 16 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, amount: 0.2 }}
    transition={{
      ...revealTransition,
      delay: reducedMotion ? 0 : index * 0.08
    }}
    className="w-[min(82vw,360px)] shrink-0 snap-start sm:w-auto"
  >
                  <Card
    padding="none"
    hoverable
    className="group rounded-3xl"
  >
                    <Link
    to={`/menu?category=${slug}`}
    aria-label={`Browse ${label}`}
    className="block rounded-3xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-tomato-600"
  >
                      <div className="relative aspect-[16/10] overflow-hidden bg-stone-200 dark:bg-stone-900">
                        <SafeImage
    src={getPizzaImageUrl(pizzas[0])}
    alt={`${label} menu`}
    loading="lazy"
    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
  />
                        <div
    aria-hidden="true"
    className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent"
  />
                        <span className="absolute left-4 top-4 grid h-11 w-11 place-items-center rounded-full border border-white/30 bg-white/90 text-tomato-700 shadow-sm backdrop-blur dark:bg-stone-950/85 dark:text-tomato-400">
                          <Icon className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5 sm:p-6">
                          <div>
                            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-cheese-300">
                              {pizzas.length} oven favourites
                            </p>
                            <h3 className="mt-1 font-display text-2xl font-extrabold text-white sm:text-3xl">
                              {label}
                            </h3>
                          </div>
                          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white text-stone-900 transition-transform duration-200 group-hover:translate-x-1">
                            <ArrowRight className="h-5 w-5" aria-hidden="true" />
                          </span>
                        </div>
                      </div>
                    </Link>
                  </Card>
                </motion.div>)}
            </div> : null}
        </div>
      </motion.section>

      <motion.section
    id="popular-pizzas"
    initial={revealInitial}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, amount: 0.12 }}
    transition={revealTransition}
    className="bg-white py-12 dark:bg-[#12100E] sm:py-16"
  >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-tomato-600 dark:text-tomato-400">
                Straight from the oven
              </p>
              <h2 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-stone-950 dark:text-stone-50 sm:text-4xl">
                Best sellers
              </h2>
              <p className="mt-2 max-w-xl text-sm leading-6 text-stone-600 dark:text-stone-400">
                Start with a house favourite: hand-stretched dough, generous toppings, and a hot
                oven.
              </p>
            </div>
            <Link
    to="/menu"
    className="inline-flex min-h-10 items-center gap-2 self-start text-sm font-bold text-tomato-700 transition hover:gap-3 dark:text-tomato-400 sm:self-auto"
  >
              See the full menu
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {visiblePizzas.map((pizza, index) => {
    const sampleRating = samplePizzaRatings[index % samplePizzaRatings.length];
    return <motion.div
      key={pizza._id}
      initial={reducedMotion ? false : { opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ ...revealTransition, delay: reducedMotion ? 0 : index * 0.08 }}
      className="h-full"
    >
                  <Card
      padding="none"
      hoverable
      className="group flex h-full flex-col rounded-3xl"
    >
                    <div className="relative aspect-[4/3] overflow-hidden bg-stone-100 dark:bg-stone-900">
                      <SafeImage
      src={getPizzaImageUrl(pizza)}
      alt={pizza.name}
      loading="lazy"
      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
    />
                      <div
      aria-hidden="true"
      className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent opacity-70"
    />
                      <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1.5 text-[11px] font-bold text-stone-800 shadow-sm dark:bg-stone-950/90 dark:text-stone-100">
                        {pizza.tags[0] || "Oven favourite"}
                      </span>
                      <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-black/55 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-white backdrop-blur-sm">
                        <Flame className="h-3 w-3 text-cheese-300" aria-hidden="true" />
                        Baked to order
                      </span>
                    </div>
                    <div className="flex flex-1 flex-col p-5">
                      <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-stone-500 dark:text-stone-400">
                        {pizza.category}
                      </p>
                      <h3 className="mt-1 font-display text-lg font-bold text-stone-950 dark:text-stone-50">
                        {pizza.name}
                      </h3>
                      <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-5 text-stone-600 dark:text-stone-400">
                        {pizza.description}
                      </p>
                      <div className="mt-4 flex items-center gap-1.5" aria-label={`Sample rating ${sampleRating} out of 5`}>
                        <Star
      className="h-4 w-4 fill-cheese-500 text-cheese-500"
      aria-hidden="true"
    />
                        <span className="text-sm font-bold tabular-nums text-stone-900 dark:text-stone-100">
                          {sampleRating.toFixed(1)}
                        </span>
                        <span className="text-[11px] text-stone-500 dark:text-stone-400">
                          sample rating
                        </span>
                      </div>
                      <div className="mt-auto flex items-center justify-between gap-3 pt-5">
                        <div>
                          <p className="text-[10px] font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                            Medium
                          </p>
                          <p className="font-mono text-base font-bold tabular-nums text-stone-950 dark:text-stone-50">
                            {formatINR(pizza.prices.medium)}
                          </p>
                        </div>
                        <Button
      size="sm"
      onClick={(e) => handleQuickAdd(e, pizza)}
      className="rounded-xl"
      aria-label={`Add ${pizza.name} to cart`}
    >
                          <Plus className="h-4 w-4" aria-hidden="true" />
                          Add to bag
                        </Button>
                      </div>
                    </div>
                  </Card>
                </motion.div>;
  })}
          </div>
        </div>
      </motion.section>

      <motion.section
    id="build-your-own"
    aria-labelledby="build-your-own-heading"
    initial={revealInitial}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, amount: 0.15 }}
    transition={revealTransition}
    className="bg-[#F2EEE8] py-12 dark:bg-[#171513] sm:py-16"
  >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid overflow-hidden rounded-[2rem] border border-stone-200 bg-white shadow-sm dark:border-stone-800 dark:bg-[#211C18] lg:grid-cols-2">
            <div className="flex flex-col justify-center p-6 sm:p-10 lg:p-12">
              <span className="inline-flex w-fit items-center gap-2 rounded-full bg-tomato-600/10 px-3 py-1.5 text-xs font-bold uppercase tracking-[0.12em] text-tomato-700 dark:bg-tomato-500/15 dark:text-tomato-400">
                <Pizza className="h-4 w-4" aria-hidden="true" />
                3D Pizza Studio
              </span>
              <h2
    id="build-your-own-heading"
    className="mt-5 font-display text-3xl font-extrabold tracking-tight text-stone-950 dark:text-stone-50 sm:text-4xl"
  >
                Your pizza. Your rules.
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-6 text-stone-600 dark:text-stone-400 sm:text-base">
                Start with a crust, then layer on the sauce, cheese, and toppings you love. See
                your creation in 3D as you build it.
              </p>

              <ol className="mt-7 grid grid-cols-2 gap-3">
                {builderSteps.map((step, index) => <motion.li
    key={step}
    initial={reducedMotion ? false : { opacity: 0, y: 12 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, amount: 0.25 }}
    transition={{
      ...revealTransition,
      delay: reducedMotion ? 0 : index * 0.06
    }}
    className="flex min-h-16 items-center gap-3 rounded-2xl border border-stone-200 bg-[#FAF8F5] p-3 dark:border-stone-800 dark:bg-stone-900/70 sm:p-4"
  >
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-tomato-600 text-xs font-bold text-white">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="text-sm font-semibold text-stone-800 dark:text-stone-200">
                      {step}
                    </span>
                  </motion.li>)}
              </ol>

              <p className="mt-4 text-xs leading-5 text-stone-500 dark:text-stone-400">
                Your total updates as you choose ingredients.
              </p>
              <Link
    to="/builder"
    className="mt-6 inline-flex min-h-12 w-fit items-center justify-center gap-2 rounded-xl bg-tomato-600 px-5 text-sm font-bold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-tomato-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tomato-600 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#211C18]"
  >
                Build your pizza
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="relative min-h-[300px] overflow-hidden bg-stone-900 sm:min-h-[420px]">
              <SafeImage
    src={GENERATED_IMAGES.doughBench}
    alt="Fresh pizza dough being shaped on a workbench"
    loading="lazy"
    className="absolute inset-0 h-full w-full object-cover"
  />
              <div
    aria-hidden="true"
    className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent"
  />
              <div className="absolute left-5 top-5 inline-flex items-center gap-2 rounded-full border border-white/25 bg-black/35 px-3.5 py-2 text-xs font-bold text-white backdrop-blur-md sm:left-7 sm:top-7">
                <Flame className="h-4 w-4 text-cheese-300" aria-hidden="true" />
                Made fresh, made yours
              </div>
              <div className="absolute inset-x-5 bottom-5 rounded-2xl border border-white/20 bg-black/35 p-4 text-white backdrop-blur-md sm:inset-x-7 sm:bottom-7 sm:p-5">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-cheese-300">
                  Build it your way
                </p>
                <p className="mt-1 font-display text-lg font-bold sm:text-xl">
                  Crust · Sauce · Cheese · Toppings
                </p>
              </div>
            </div>
          </div>
        </div>
      </motion.section>

      <motion.section
    id="combo-ideas"
    aria-labelledby="combo-ideas-heading"
    initial={revealInitial}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, amount: 0.12 }}
    transition={revealTransition}
    className="bg-white py-12 dark:bg-[#12100E] sm:py-16"
  >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-tomato-600 dark:text-tomato-400">
                Sharing starts here
              </p>
              <h2
    id="combo-ideas-heading"
    className="mt-2 font-display text-3xl font-extrabold tracking-tight text-stone-950 dark:text-stone-50 sm:text-4xl"
  >
                Deals &amp; combos
              </h2>
              <p className="mt-2 max-w-xl text-sm leading-6 text-stone-600 dark:text-stone-400">
                A few delicious ways to bring everyone to the table.
              </p>
            </div>
            <span className="inline-flex w-fit items-center gap-2 rounded-full border border-cheese-500/30 bg-cheese-400/15 px-3 py-1.5 text-xs font-semibold text-stone-700 dark:text-stone-300">
              <Tag className="h-3.5 w-3.5 text-tomato-600 dark:text-tomato-400" aria-hidden="true" />
              Combo previews
            </span>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {comboIdeas.map((combo, index) => {
    const pizza = visiblePizzas[index % visiblePizzas.length];
    return <motion.div
      key={combo.title}
      initial={reducedMotion ? false : { opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.18 }}
      transition={{ ...revealTransition, delay: reducedMotion ? 0 : index * 0.08 }}
      className="h-full"
    >
                  <Card
      padding="none"
      hoverable
      className="group flex h-full flex-col overflow-hidden rounded-3xl"
    >
                    <div className="relative aspect-[16/10] overflow-hidden bg-stone-100 dark:bg-stone-900">
                      <SafeImage
      src={getPizzaImageUrl(pizza)}
      alt={pizza.name}
      loading="lazy"
      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
    />
                      <div
      aria-hidden="true"
      className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"
    />
                      <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-black/40 px-3 py-1.5 text-[11px] font-bold text-white backdrop-blur-md">
                        <Tag className="h-3 w-3 text-cheese-300" aria-hidden="true" />
                        Preview combo
                      </span>
                      <span className="absolute bottom-4 left-4 rounded-full bg-white/95 px-3 py-1.5 text-xs font-bold text-stone-900 shadow-sm">
                        {combo.selection}
                      </span>
                    </div>

                    <div className="flex flex-1 flex-col p-5 sm:p-6">
                      <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-tomato-700 dark:text-tomato-400">
                        {combo.eyebrow}
                      </p>
                      <h3 className="mt-2 font-display text-xl font-bold text-stone-950 dark:text-stone-50">
                        {combo.title}
                      </h3>
                      <p className="mt-2 flex-1 text-sm leading-6 text-stone-600 dark:text-stone-400">
                        {combo.description}
                      </p>
                      <Link
      to={combo.href}
      className="mt-5 inline-flex min-h-11 items-center gap-2 self-start text-sm font-bold text-tomato-700 transition hover:gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tomato-600 focus-visible:ring-offset-2 dark:text-tomato-400 dark:focus-visible:ring-offset-[#12100E]"
    >
                        {combo.action}
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </Link>
                    </div>
                  </Card>
                </motion.div>;
  })}
          </div>

          <p className="mt-5 text-xs leading-5 text-stone-500 dark:text-stone-400">
            Preview combos only — current menu prices apply; bundle discounts are not configured.
          </p>
        </div>
      </motion.section>

      <motion.section
    id="active-offers"
    initial={revealInitial}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, amount: 0.15 }}
    transition={revealTransition}
    className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8"
  >
        <div className="relative isolate grid overflow-hidden rounded-[2rem] bg-[#2B1D17] text-white sm:grid-cols-2">
          <div
    aria-hidden="true"
    className="absolute -left-20 -top-24 -z-10 h-72 w-72 rounded-full bg-tomato-600/35 blur-3xl"
  />
          <div className="flex flex-col items-start justify-center p-7 sm:p-10 lg:p-14">
            <span className="inline-flex items-center gap-2 rounded-full bg-cheese-400 px-3 py-1.5 text-xs font-extrabold uppercase tracking-wider text-stone-950">
              <Tag className="h-3.5 w-3.5" aria-hidden="true" />
              A little extra
            </span>
            <h2 className="mt-5 max-w-lg font-display text-3xl font-extrabold leading-tight sm:text-4xl">
              Free delivery on orders over ₹500
            </h2>
            <p className="mt-3 max-w-md text-sm leading-6 text-stone-200">
              Add your favourites to the table. When your order reaches ₹500, delivery is on us.
            </p>
            <Link
    to="/menu"
    className="mt-7 inline-flex min-h-11 items-center gap-2 rounded-xl bg-white px-4 text-sm font-bold text-stone-950 transition hover:-translate-y-0.5 hover:bg-cheese-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#2B1D17]"
  >
              Find your favourite
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
          <div className="relative min-h-56 overflow-hidden sm:min-h-[340px]">
            <SafeImage
    src={GENERATED_IMAGES.pepperoniDiavola}
    alt="Pepperoni pizza fresh from the oven"
    loading="lazy"
    className="absolute inset-0 h-full w-full object-cover"
  />
            <div
    aria-hidden="true"
    className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent sm:bg-gradient-to-l sm:from-transparent sm:via-transparent sm:to-[#2B1D17]/25"
  />
            <div className="absolute bottom-4 right-4 inline-flex items-center gap-2 rounded-full bg-white/95 px-3 py-2 text-xs font-bold text-stone-900 shadow-lg sm:bottom-6 sm:right-6">
              <Flame className="h-4 w-4 text-tomato-600" aria-hidden="true" />
              Hot, fresh, on its way
            </div>
          </div>
        </div>
      </motion.section>

      <motion.section
    id="how-it-works"
    aria-labelledby="how-it-works-heading"
    initial={revealInitial}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, amount: 0.12 }}
    transition={revealTransition}
    className="bg-[#F2EEE8] py-14 dark:bg-[#171513] sm:py-20"
  >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto mb-10 max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-tomato-600 dark:text-tomato-400">
              Easy as pie
            </p>
            <h2
    id="how-it-works-heading"
    className="mt-2 font-display text-3xl font-extrabold tracking-tight text-stone-950 dark:text-stone-50 sm:text-4xl"
  >
              From first click to front door
            </h2>
            <p className="mt-3 text-sm leading-6 text-stone-600 dark:text-stone-400">
              A simple, clear journey from choosing your pizza to tracking its delivery.
            </p>
          </div>

          <div className="relative">
            <div
    aria-hidden="true"
    className="absolute left-[17%] right-[17%] top-12 hidden h-px bg-gradient-to-r from-tomato-300 via-cheese-400 to-tomato-300 dark:from-tomato-900 dark:via-cheese-700 dark:to-tomato-900 md:block"
  />
            <ol className="grid gap-4 md:grid-cols-3 md:gap-5">
              {steps.map(({ number, title, description, Icon }, index) => <motion.li
    key={number}
    initial={reducedMotion ? false : { opacity: 0, y: 18 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, amount: 0.15 }}
    transition={{ ...revealTransition, delay: reducedMotion ? 0 : index * 0.1 }}
    className="relative z-10 h-full"
  >
                  <Card
    variant="muted"
    padding="lg"
    className="h-full rounded-3xl border border-stone-200 bg-white/95 shadow-sm dark:border-stone-800 dark:bg-[#211C18]"
  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-bold uppercase tracking-[0.14em] text-stone-500 dark:text-stone-400">
                        Step {number}
                      </span>
                      <span className="grid h-12 w-12 place-items-center rounded-2xl bg-tomato-600/10 text-tomato-700 dark:bg-tomato-500/15 dark:text-tomato-400">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                    </div>
                    <h3 className="mt-6 font-display text-xl font-bold text-stone-950 dark:text-stone-50">
                      {title}
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-stone-600 dark:text-stone-400">
                      {description}
                    </p>
                  </Card>
                </motion.li>)}
            </ol>
          </div>

          <div className="mt-8 flex justify-center">
            <Link
    to="/menu"
    className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-tomato-600 px-5 text-sm font-bold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-tomato-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tomato-600 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-[#171513]"
  >
              Find your pizza
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </motion.section>

      <motion.section
    id="why-choose-us"
    aria-labelledby="why-choose-us-heading"
    initial={revealInitial}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, amount: 0.12 }}
    transition={revealTransition}
    className="bg-white py-14 dark:bg-[#12100E] sm:py-20"
  >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-9 max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-tomato-600 dark:text-tomato-400">
              The Forno Vivo difference
            </p>
            <h2
    id="why-choose-us-heading"
    className="mt-2 font-display text-3xl font-extrabold tracking-tight text-stone-950 dark:text-stone-50 sm:text-4xl"
  >
              A little more care, at every step.
            </h2>
            <p className="mt-3 text-sm leading-6 text-stone-600 dark:text-stone-400">
              From your first topping choice to the final delivery update, everything is designed
              to make pizza night simple.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {whyChooseFeatures.map(({ eyebrow, title, description, Icon }, index) => <motion.div
    key={title}
    initial={reducedMotion ? false : { opacity: 0, y: 16 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, amount: 0.2 }}
    transition={{ ...revealTransition, delay: reducedMotion ? 0 : index * 0.07 }}
    className="h-full"
  >
                <Card
    variant="muted"
    padding="md"
    className="h-full rounded-3xl border border-stone-200 bg-[#FAF8F5] dark:border-stone-800 dark:bg-[#211C18]"
  >
                  <span className="grid h-12 w-12 place-items-center rounded-2xl bg-tomato-600/10 text-tomato-700 dark:bg-tomato-500/15 dark:text-tomato-400">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <p className="mt-6 text-[11px] font-bold uppercase tracking-[0.14em] text-tomato-700 dark:text-tomato-400">
                    {eyebrow}
                  </p>
                  <h3 className="mt-2 font-display text-lg font-bold text-stone-950 dark:text-stone-50">
                    {title}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-stone-600 dark:text-stone-400">
                    {description}
                  </p>
                </Card>
              </motion.div>)}
          </div>
        </div>
      </motion.section>

      <motion.section
    id="home-stats"
    aria-labelledby="home-stats-heading"
    initial={revealInitial}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, amount: 0.15 }}
    transition={revealTransition}
    className="relative isolate overflow-hidden bg-[#2B1D17] py-14 text-white sm:py-16"
  >
        <div
    aria-hidden="true"
    className="absolute -right-28 -top-32 -z-10 h-96 w-96 rounded-full bg-tomato-600/25 blur-3xl"
  />
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-cheese-300">
              A few details that matter
            </p>
            <h2
    id="home-stats-heading"
    className="mt-2 font-display text-3xl font-extrabold tracking-tight sm:text-4xl"
  >
              The good stuff, at a glance.
            </h2>
            <p className="mt-3 text-sm leading-6 text-stone-300">
              Menu and customisation figures reflect the options currently supported in the app.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {homeStats.map(({ value, label, detail, Icon }, index) => <motion.div
    key={label}
    initial={reducedMotion ? false : { opacity: 0, y: 16 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, amount: 0.2 }}
    transition={{ ...revealTransition, delay: reducedMotion ? 0 : index * 0.07 }}
    className="h-full"
  >
                <div className="h-full rounded-3xl border border-white/10 bg-white/[0.06] p-4 shadow-sm backdrop-blur-sm sm:p-6">
                  <Icon className="h-5 w-5 text-cheese-300" aria-hidden="true" />
                  <p className="mt-5 font-display text-3xl font-extrabold tabular-nums text-white sm:text-4xl">
                    {value}
                  </p>
                  <h3 className="mt-1 text-sm font-bold text-white sm:text-base">{label}</h3>
                  <p className="mt-2 text-xs leading-5 text-stone-300">{detail}</p>
                </div>
              </motion.div>)}
          </div>
        </div>
      </motion.section>

      <motion.section
    id="guest-reviews"
    aria-labelledby="guest-reviews-heading"
    initial={revealInitial}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, amount: 0.12 }}
    transition={revealTransition}
    className="bg-[#F2EEE8] py-14 dark:bg-[#171513] sm:py-20"
  >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-[2rem] bg-[#2B1D17] p-5 text-white shadow-xl shadow-stone-950/10 sm:p-8 lg:p-10">
            <div className="mb-7 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
              <div className="max-w-2xl">
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-cheese-300">
                  Notes from the table · sample reviews
                </p>
                <h2
    id="guest-reviews-heading"
    className="mt-2 font-display text-3xl font-extrabold tracking-tight sm:text-4xl"
  >
                  Good food, good mood.
                </h2>
                <p className="mt-2 text-sm leading-6 text-stone-300">
                  Preview quotes only — replace these with verified customer feedback before launch.
                </p>
              </div>
              <div className="flex shrink-0 gap-2 self-end">
                <button
    type="button"
    onClick={() => scrollReviews(-1)}
    aria-label="Show previous reviews"
    className="grid h-11 w-11 place-items-center rounded-full border border-white/20 bg-white/5 text-white transition hover:border-cheese-300 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cheese-300"
  >
                  <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                </button>
                <button
    type="button"
    onClick={() => scrollReviews(1)}
    aria-label="Show next reviews"
    className="grid h-11 w-11 place-items-center rounded-full border border-white/20 bg-white/5 text-white transition hover:border-cheese-300 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cheese-300"
  >
                  <ChevronRight className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div
    ref={reviewsRef}
    role="region"
    aria-roledescription="carousel"
    aria-label="Sample customer reviews"
    tabIndex={0}
    className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth pb-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cheese-300"
  >
              {sampleReviews.map((review, index) => <motion.article
    key={review.initials}
    aria-label={`Sample review ${index + 1} of ${sampleReviews.length}`}
    aria-roledescription="slide"
    initial={reducedMotion ? false : { opacity: 0, y: 18 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, amount: 0.2 }}
    transition={{ ...revealTransition, delay: reducedMotion ? 0 : index * 0.08 }}
    className="w-[min(82vw,410px)] shrink-0 snap-start"
  >
                  <div className="flex h-full flex-col rounded-3xl border border-white/10 bg-white/[0.07] p-5 sm:p-6">
                    <div className="flex items-center justify-between gap-3">
                      <div
    className="flex items-center gap-1 text-cheese-300"
    aria-label="Sample rating: 5 out of 5 stars"
  >
                        {Array.from({ length: 5 }, (_, starIndex) => <Star key={starIndex} className="h-4 w-4 fill-current" aria-hidden="true" />)}
                        <span className="sr-only">Sample rating, 5 out of 5 stars</span>
                      </div>
                      <span className="rounded-full border border-white/15 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-stone-300">
                        Sample
                      </span>
                    </div>
                    <blockquote className="mt-5 min-h-28 flex-1 text-sm leading-7 text-stone-100 sm:text-base">
                      “{review.text}”
                    </blockquote>
                    <div className="mt-5 flex items-center gap-3 border-t border-white/10 pt-5">
                      <span
    aria-hidden="true"
    className="grid h-11 w-11 place-items-center rounded-full bg-tomato-600 text-xs font-extrabold text-white"
  >
                        {review.initials}
                      </span>
                      <div>
                        <p className="text-sm font-bold text-white">{review.name}</p>
                        <p className="text-xs text-stone-300">Sample guest</p>
                      </div>
                    </div>
                  </div>
                </motion.article>)}
            </div>
          </div>
        </div>
      </motion.section>

      <motion.section
    id="faq"
    aria-labelledby="faq-heading"
    initial={revealInitial}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, amount: 0.1 }}
    transition={revealTransition}
    className="bg-white py-14 dark:bg-[#12100E] sm:py-20"
  >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-tomato-600 dark:text-tomato-400">
              Frequently asked questions
            </p>
            <h2
    id="faq-heading"
    className="mt-2 font-display text-3xl font-extrabold tracking-tight text-stone-950 dark:text-stone-50 sm:text-4xl"
  >
              A few quick answers.
            </h2>
            <p className="mt-3 text-sm leading-6 text-stone-600 dark:text-stone-400">
              Need a hand choosing, tracking, or checking out? Start here.
            </p>
          </div>

          <div className="mx-auto mt-8 max-w-3xl space-y-3">
            {faqItems.map(({ question, answer }, index) => <motion.div
    key={question}
    initial={reducedMotion ? false : { opacity: 0, y: 12 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, amount: 0.2 }}
    transition={{ ...revealTransition, delay: reducedMotion ? 0 : index * 0.05 }}
  >
                <details className="group rounded-2xl border border-stone-200 bg-[#FAF8F5] shadow-sm dark:border-stone-800 dark:bg-[#211C18]">
                  <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-5 rounded-2xl px-5 py-4 text-left font-semibold text-stone-900 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-tomato-600 dark:text-stone-100">
                    <span>{question}</span>
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-tomato-600/10 text-tomato-700 dark:bg-tomato-500/15 dark:text-tomato-400">
                      <ChevronDown
    className="h-4 w-4 transition-transform duration-200 group-open:rotate-180"
    aria-hidden="true"
  />
                    </span>
                  </summary>
                  <div className="px-5 pb-5 text-sm leading-6 text-stone-600 dark:text-stone-400">
                    <p>{answer}</p>
                  </div>
                </details>
              </motion.div>)}
          </div>
        </div>
      </motion.section>

      <motion.section
    id="newsletter"
    aria-labelledby="newsletter-heading"
    initial={revealInitial}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, amount: 0.15 }}
    transition={revealTransition}
    className="bg-white py-12 dark:bg-[#12100E] sm:py-16"
  >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="relative isolate overflow-hidden rounded-[2rem] bg-[#2B1D17] text-white">
            <div
    aria-hidden="true"
    className="absolute -right-20 -top-24 -z-10 h-72 w-72 rounded-full bg-tomato-600/30 blur-3xl"
  />
            <div className="grid gap-8 p-6 sm:p-9 lg:grid-cols-[1fr_1.05fr] lg:items-center lg:gap-12 lg:p-12">
              <div>
                <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-bold uppercase tracking-[0.12em] text-cheese-300">
                  <Mail className="h-4 w-4" aria-hidden="true" />
                  From the oven to your inbox
                </span>
                <h2
    id="newsletter-heading"
    className="mt-5 max-w-lg font-display text-3xl font-extrabold tracking-tight sm:text-4xl"
  >
                  A little more pizza in your inbox.
                </h2>
                <p className="mt-3 max-w-xl text-sm leading-6 text-stone-300">
                  Get a first look at new menu ideas, seasonal favourites, and what is coming out
                  of our oven next.
                </p>
              </div>

              <div
    role="group"
    aria-labelledby="newsletter-signup-label"
    className="rounded-3xl border border-white/10 bg-white/[0.06] p-4 sm:p-5"
  >
                <label
    id="newsletter-signup-label"
    htmlFor="newsletter-email"
    className="mb-2 block text-sm font-semibold text-white"
  >
                  Email address
                </label>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <input
    id="newsletter-email"
    type="email"
    disabled
    placeholder="you@example.com"
    aria-describedby="newsletter-status"
    className="min-h-12 min-w-0 flex-1 rounded-xl border border-white/15 bg-black/15 px-4 text-sm text-white placeholder:text-stone-400 disabled:cursor-not-allowed disabled:opacity-75"
  />
                  <button
    type="button"
    disabled
    className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-tomato-600 px-5 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-70"
  >
                    Subscribe
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
                <p id="newsletter-status" className="mt-3 text-xs leading-5 text-stone-300">
                  Newsletter signup is not connected yet, so no email addresses are collected here.
                </p>
              </div>
            </div>
          </div>
        </div>
      </motion.section>

      <section id="app-contact" className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
        <div className="flex flex-col gap-7 rounded-[2rem] bg-tomato-600 px-6 py-8 text-white sm:flex-row sm:items-center sm:justify-between sm:px-10 sm:py-9">
          <div className="max-w-xl">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-white/75">
              Hungry already?
            </p>
            <h2 className="mt-2 font-display text-2xl font-extrabold sm:text-3xl">
              Your next favourite is just a few taps away.
            </h2>
            <p className="mt-2 text-sm leading-6 text-white/85">
              Order online, or reach out if you need a hand with your meal.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2.5">
            <Link
    to="/menu"
    className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-white px-4 text-sm font-bold text-tomato-700 transition hover:-translate-y-0.5 hover:bg-cheese-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-tomato-600"
  >
              Order now
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <a
    href="tel:03332244489"
    className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/50 px-3.5 text-sm font-semibold text-white transition hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
  >
              <Phone className="h-4 w-4" aria-hidden="true" />
              Call us
            </a>
            <a
    href="mailto:fornivoapp@gmail.com"
    aria-label="Email Fornivo"
    className="inline-flex min-h-11 w-11 items-center justify-center rounded-xl border border-white/50 text-white transition hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
  >
              <Mail className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>
    </Layout>;
}
export {
  HomePage
};
