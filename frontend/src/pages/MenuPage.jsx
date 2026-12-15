import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Plus, RefreshCw, Search } from "lucide-react";
import { Layout } from "../components/layout/Layout";
import { TiltCard } from "../components/ui/TiltCard";
import { SafeImage } from "../components/ui/SafeImage";
import { PREVIEW_PIZZAS } from "../data/previewCatalog";
import { API_BASE_URL, parseApiError, pizzasApi } from "../lib/api";
import { formatINR, getPizzaImageUrl } from "../lib/format";
import { useCartStore } from "../store/useCartStore";
const CATEGORIES = [
  { key: "all", label: "All Pies" },
  { key: "classic", label: "Classic" },
  { key: "specialty", label: "Specialty" },
  { key: "veg", label: "Vegetarian" },
  { key: "non-veg", label: "Non-Veg" }
];
function isMenuCategory(value) {
  return CATEGORIES.some((category) => category.key === value);
}
function MenuPage() {
  const [searchParams] = useSearchParams();
  const [pizzas, setPizzas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [usingPreview, setUsingPreview] = useState(false);
  const [category, setCategory] = useState(() => {
    const requestedCategory = searchParams.get("category");
    return isMenuCategory(requestedCategory) ? requestedCategory : "all";
  });
  const [search, setSearch] = useState("");
  const [sizeMap, setSizeMap] = useState({});
  const addItem = useCartStore((s) => s.addItem);
  const triggerFlyAnimation = useCartStore((s) => s.triggerFlyAnimation);
  const loadPizzas = async () => {
    setLoading(true);
    try {
      const list = await pizzasApi.list({
        category: category === "all" ? void 0 : category,
        search: search.trim() || void 0
      });
      setPizzas(list);
      setUsingPreview(false);
    } catch (err) {
      const parsed = parseApiError(err);
      if (parsed.isNetworkError) {
        const filtered = PREVIEW_PIZZAS.filter((p) => {
          const catOk = category === "all" || p.category === category;
          const q = search.trim().toLowerCase();
          const searchOk = !q || p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q) || p.tags.some((t) => t.toLowerCase().includes(q));
          return catOk && searchOk;
        });
        setPizzas(filtered);
        setUsingPreview(true);
      }
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    const timer = setTimeout(() => {
      loadPizzas();
    }, 180);
    return () => clearTimeout(timer);
  }, [category, search]);
  const getSize = (id) => sizeMap[id] || "medium";
  const handleAdd = (e, pizza) => {
    const size = getSize(pizza._id);
    const rect = e.currentTarget.getBoundingClientRect();
    triggerFlyAnimation(rect.left + rect.width / 2, rect.top + rect.height / 2, pizza.name);
    addItem({
      itemType: "premade",
      pizzaId: pizza._id,
      name: pizza.name,
      size,
      quantity: 1,
      unitPrice: pizza.prices[size],
      imageUrl: getPizzaImageUrl(pizza)
    });
  };
  return <Layout>
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 lg:py-14">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
          <div>
            <p className="text-xs font-mono uppercase tracking-[0.16em] text-tomato-600 dark:text-tomato-500">
              Wood-Fired Catalog
            </p>
            <h1 className="mt-2 font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-stone-950 dark:text-stone-50">
              Artisanal Pizza Menu
            </h1>
          </div>

          <div className="relative w-full md:w-72">
            <Search
    className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400"
    aria-hidden="true"
  />
            <input
    type="search"
    value={search}
    onChange={(e) => setSearch(e.target.value)}
    placeholder="Search flavors or tags..."
    aria-label="Search pizzas"
    className="w-full rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#191715] pl-10 pr-4 py-2.5 text-sm text-stone-900 dark:text-stone-100 placeholder:text-stone-400 focus:border-tomato-600 focus:outline-none"
  />
          </div>
        </div>

        {
    /* Category Filter Bar */
  }
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div className="inline-flex flex-wrap items-center gap-1.5 rounded-2xl bg-[#EFEAE2] dark:bg-[#1C1A17] p-1.5">
            {CATEGORIES.map((c) => <button
    key={c.key}
    type="button"
    onClick={() => setCategory(c.key)}
    className={`rounded-xl px-4 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${category === c.key ? "bg-white dark:bg-stone-800 text-stone-950 dark:text-white shadow-xs" : "text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200"}`}
  >
                {c.label}
              </button>)}
          </div>

          {usingPreview && <div className="flex items-center gap-3 rounded-xl border border-amber-300/70 dark:border-amber-800/70 bg-amber-50/80 dark:bg-amber-950/30 px-3.5 py-2 text-xs text-amber-900 dark:text-amber-200">
              <span>Showing preview catalog ({API_BASE_URL} offline)</span>
              <button
    type="button"
    onClick={loadPizzas}
    className="inline-flex items-center gap-1 font-semibold underline hover:no-underline"
  >
                <RefreshCw className="h-3 w-3" aria-hidden="true" />
                <span>Retry</span>
              </button>
            </div>}
        </div>

        {
    /* Pizza Bento Grid */
  }
        {loading ? <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => <div
    key={n}
    className="h-96 animate-pulse rounded-3xl border border-stone-200 dark:border-stone-800 bg-stone-200/50 dark:bg-stone-800/40"
  />)}
          </div> : pizzas.length === 0 ? <div className="rounded-3xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#191715] p-12 text-center">
            <h2 className="font-display text-xl font-bold text-stone-900 dark:text-stone-100">
              No matching pizzas found
            </h2>
            <p className="mt-2 text-sm text-stone-600 dark:text-stone-400">
              Clear your search filter or build your own custom creation in the 3D Studio.
            </p>
          </div> : <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {pizzas.map((pizza, idx) => {
    const size = getSize(pizza._id);
    const price = pizza.prices[size];
    const isWideFeatured = idx === 0 && pizzas.length >= 4 && category === "all" && !search;
    return <TiltCard
      key={pizza._id}
      className={isWideFeatured ? "md:col-span-2 lg:col-span-2" : ""}
    >
                  <article className="group flex h-full flex-col overflow-hidden rounded-3xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#1A1816]">
                    <div
      className={`relative overflow-hidden ${isWideFeatured ? "h-64 sm:h-72" : "h-56"}`}
    >
                      <SafeImage
      src={getPizzaImageUrl(pizza)}
      alt={pizza.name}
      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
    />
                    </div>

                    <div className="flex flex-1 flex-col justify-between p-6">
                      <div>
                        <div className="flex items-center gap-2 text-xs font-mono text-stone-500 dark:text-stone-400">
                          <span className="capitalize">{pizza.category}</span>
                          {pizza.tags?.slice(0, 2).map((tag) => <span key={tag} className="inline-flex items-center gap-2">
                              <span aria-hidden="true">·</span>
                              <span>{tag}</span>
                            </span>)}
                        </div>

                        <h2 className="mt-2 font-display text-xl font-bold text-stone-900 dark:text-stone-100">
                          {pizza.name}
                        </h2>
                        <p className="mt-2 text-sm leading-relaxed text-stone-600 dark:text-stone-400">
                          {pizza.description}
                        </p>
                      </div>

                      <div className="mt-6 space-y-4">
                        {
      /* Size Selector */
    }
                        <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-stone-100 dark:bg-stone-900 p-1">
                          {["small", "medium", "large"].map((sz) => <button
      key={sz}
      type="button"
      onClick={() => setSizeMap((prev) => ({ ...prev, [pizza._id]: sz }))}
      className={`rounded-lg py-1.5 text-xs font-semibold capitalize transition-colors ${size === sz ? "bg-white dark:bg-stone-800 text-stone-950 dark:text-white shadow-xs" : "text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200"}`}
    >
                              {sz}
                            </button>)}
                        </div>

                        <div className="flex items-center justify-between gap-4">
                          <span className="font-mono text-lg font-bold tabular-nums text-stone-950 dark:text-white">
                            {formatINR(price)}
                          </span>
                          <button
      type="button"
      onClick={(e) => handleAdd(e, pizza)}
      className="inline-flex items-center gap-2 rounded-xl bg-tomato-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-tomato-700 active:scale-[0.97] transition-all whitespace-nowrap shrink-0"
    >
                            <Plus className="h-4 w-4" aria-hidden="true" />
                            <span>Add to Bag</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                </TiltCard>;
  })}
          </div>}
      </section>
    </Layout>;
}
export {
  MenuPage
};
