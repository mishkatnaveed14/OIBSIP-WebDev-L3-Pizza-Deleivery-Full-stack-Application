import { useEffect, useMemo, useState } from "react";
import { Check, Plus, RefreshCw } from "lucide-react";
import { Layout } from "../components/layout/Layout";
import { PizzaPhotoPreview } from "../components/builder/PizzaPhotoPreview";
import { PREVIEW_BUILDER_OPTIONS } from "../data/previewCatalog";
import { parseApiError, pizzasApi } from "../lib/api";
import { formatINR } from "../lib/format";
import { SIZE_MULTIPLIER, useCartStore } from "../store/useCartStore";
function BuilderPage() {
  const [options, setOptions] = useState(PREVIEW_BUILDER_OPTIONS);
  const [usingPreview, setUsingPreview] = useState(false);
  const [activeTab, setActiveTab] = useState("base");
  const [pizzaName, setPizzaName] = useState("Custom Wood-Fired Pie");
  const [size, setSize] = useState("medium");
  const [baseId, setBaseId] = useState(PREVIEW_BUILDER_OPTIONS.bases[0].id);
  const [sauceId, setSauceId] = useState(PREVIEW_BUILDER_OPTIONS.sauces[0].id);
  const [cheeseId, setCheeseId] = useState(PREVIEW_BUILDER_OPTIONS.cheeses[0].id);
  const [vegetableIds, setVegetableIds] = useState([
    PREVIEW_BUILDER_OPTIONS.vegetables[0].id,
    PREVIEW_BUILDER_OPTIONS.vegetables[2].id
  ]);
  const [addedFeedback, setAddedFeedback] = useState(false);
  const addItem = useCartStore((s) => s.addItem);
  const triggerFlyAnimation = useCartStore((s) => s.triggerFlyAnimation);
  const loadBuilderOptions = async () => {
    try {
      const data = await pizzasApi.builderOptions();
      setOptions(data);
      setUsingPreview(false);
      if (data.bases.length > 0) setBaseId(data.bases.find((b) => b.inStock)?.id || data.bases[0].id);
      if (data.sauces.length > 0) setSauceId(data.sauces.find((s) => s.inStock)?.id || data.sauces[0].id);
      if (data.cheeses.length > 0) setCheeseId(data.cheeses.find((c) => c.inStock)?.id || data.cheeses[0].id);
      setVegetableIds([]);
    } catch (err) {
      const parsed = parseApiError(err);
      if (parsed.isNetworkError) {
        setOptions(PREVIEW_BUILDER_OPTIONS);
        setUsingPreview(true);
      }
    }
  };
  useEffect(() => {
    loadBuilderOptions();
  }, []);
  const selectedBase = options.bases.find((b) => b.id === baseId) || options.bases[0];
  const selectedSauce = options.sauces.find((s) => s.id === sauceId) || options.sauces[0];
  const selectedCheese = options.cheeses.find((c) => c.id === cheeseId) || options.cheeses[0];
  const selectedVeggies = useMemo(
    () => options.vegetables.filter((v) => vegetableIds.includes(v.id)),
    [options.vegetables, vegetableIds]
  );
  const unitPrice = useMemo(() => {
    const baseCost = (selectedBase?.price || 0) + (selectedSauce?.price || 0) + (selectedCheese?.price || 0) + selectedVeggies.reduce((sum, v) => sum + v.price, 0);
    return Math.round(baseCost * SIZE_MULTIPLIER[size] * 100) / 100;
  }, [selectedBase, selectedSauce, selectedCheese, selectedVeggies, size]);
  const toggleTopping = (id, inStock) => {
    if (!inStock) return;
    setVegetableIds(
      (prev) => prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };
  const handleAddCustomToBag = (e) => {
    if (!selectedBase || !selectedSauce || !selectedCheese) return;
    const rect = e.currentTarget.getBoundingClientRect();
    triggerFlyAnimation(rect.left + rect.width / 2, rect.top + rect.height / 2, pizzaName);
    addItem({
      itemType: "custom",
      name: pizzaName.trim() || "Custom Wood-Fired Pie",
      size,
      quantity: 1,
      unitPrice,
      customConfig: {
        baseId: selectedBase.id,
        baseName: selectedBase.name,
        sauceId: selectedSauce.id,
        sauceName: selectedSauce.name,
        cheeseId: selectedCheese.id,
        cheeseName: selectedCheese.name,
        vegetableIds: selectedVeggies.map((v) => v.id),
        vegetableNames: selectedVeggies.map((v) => v.name)
      }
    });
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1600);
  };
  return <Layout>
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 lg:py-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-mono uppercase tracking-[0.16em] text-tomato-600 dark:text-tomato-500">
              Made to order
            </p>
            <h1 className="mt-1 font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-stone-950 dark:text-stone-50">
              Build Your Own Pizza
            </h1>
            <p className="mt-2 max-w-xl text-sm text-stone-600 dark:text-stone-400">
              Choose your crust, sauce, cheese, and toppings. We will make it fresh in our wood-fired oven.
            </p>
          </div>

          {usingPreview && <div className="flex items-center gap-3 rounded-xl border border-amber-300/70 dark:border-amber-800/70 bg-amber-50/80 dark:bg-amber-950/30 px-3.5 py-2 text-xs text-amber-900 dark:text-amber-200">
              <span>Live ingredient stock is unavailable. Showing sample options.</span>
              <button
    type="button"
    onClick={loadBuilderOptions}
    className="inline-flex items-center gap-1 font-semibold underline"
  >
                <RefreshCw className="h-3 w-3" aria-hidden="true" />
                <span>Retry</span>
              </button>
            </div>}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-7 h-[460px] sm:h-[540px] lg:h-[620px]">
            <PizzaPhotoPreview
    size={size}
    baseName={selectedBase?.name || "Classic Hand-Tossed"}
    sauceName={selectedSauce?.name || "San Marzano Marinara"}
    cheeseName={selectedCheese?.name || "Fresh Mozzarella"}
    selectedToppings={selectedVeggies.map((v) => ({ id: v.id, name: v.name }))}
  />
          </div>

          {
    /* Right 5 cols: Ingredient & Size Controls */
  }
          <div className="lg:col-span-5 flex flex-col justify-between rounded-3xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-[#191715] p-5 sm:p-6">
            <div className="space-y-5">
              {
    /* Custom Pie Name & Size */
  }
              <div className="space-y-3">
                <label className="block">
                  <span className="text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                    Name Your Pie
                  </span>
                  <input
    type="text"
    maxLength={80}
    value={pizzaName}
    onChange={(e) => setPizzaName(e.target.value)}
    className="mt-1.5 w-full rounded-xl border border-stone-200 dark:border-stone-700 bg-stone-50 dark:bg-stone-900 px-3.5 py-2.5 text-sm font-medium text-stone-900 dark:text-stone-100 focus:border-tomato-600 focus:outline-none"
  />
                </label>

                <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-stone-100 dark:bg-stone-900 p-1">
                  {["small", "medium", "large"].map((sz) => <button
    key={sz}
    type="button"
    onClick={() => setSize(sz)}
    className={`rounded-lg py-2 text-xs font-semibold capitalize transition-colors ${size === sz ? "bg-white dark:bg-stone-800 text-stone-950 dark:text-white shadow-xs" : "text-stone-600 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-200"}`}
  >
                      {sz} ({SIZE_MULTIPLIER[sz]}x)
                    </button>)}
                </div>
              </div>

              {
    /* Layer Tabs */
  }
              <div className="grid grid-cols-4 gap-1 rounded-xl bg-[#EFEAE2] dark:bg-stone-900 p-1">
                {[
    { key: "base", label: "Crust" },
    { key: "sauce", label: "Sauce" },
    { key: "cheese", label: "Cheese" },
    { key: "toppings", label: `Toppings (${selectedVeggies.length})` }
  ].map((tab) => <button
    key={tab.key}
    type="button"
    onClick={() => setActiveTab(tab.key)}
    className={`rounded-lg px-2 py-2 text-xs font-semibold transition-colors whitespace-nowrap truncate ${activeTab === tab.key ? "bg-tomato-600 text-white" : "text-stone-700 dark:text-stone-300 hover:bg-white/60 dark:hover:bg-stone-800"}`}
  >
                    {tab.label}
                  </button>)}
              </div>

              {
    /* Ingredient List */
  }
              <div className="max-h-[290px] overflow-y-auto space-y-2.5 pr-1">
                {activeTab === "base" && options.bases.map((item) => {
    const active = item.id === baseId;
    return <button
      key={item.id}
      type="button"
      disabled={!item.inStock}
      onClick={() => setBaseId(item.id)}
      className={`w-full flex items-center justify-between gap-3 rounded-2xl border p-3.5 text-left transition-colors ${active ? "border-tomato-600 bg-tomato-50/70 dark:bg-tomato-950/25" : "border-stone-200 dark:border-stone-800 hover:border-stone-300 dark:hover:border-stone-700"} ${!item.inStock ? "opacity-50 cursor-not-allowed" : ""}`}
    >
                        <div className="min-w-0">
                          <p className="font-display text-sm font-bold text-stone-900 dark:text-stone-100">
                            {item.name}
                          </p>
                          <p className="text-xs text-stone-500 dark:text-stone-400 truncate">
                            {item.description}
                          </p>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="font-mono text-xs font-bold tabular-nums text-stone-900 dark:text-stone-100">
                            {formatINR(item.price)}
                          </p>
                          <p className="text-[11px] font-mono text-stone-500">
                            {item.inStock ? `${item.stock} left` : "Out of stock"}
                          </p>
                        </div>
                      </button>;
  })}

                {activeTab === "sauce" && options.sauces.map((item) => {
    const active = item.id === sauceId;
    return <button
      key={item.id}
      type="button"
      disabled={!item.inStock}
      onClick={() => setSauceId(item.id)}
      className={`w-full flex items-center justify-between gap-3 rounded-2xl border p-3.5 text-left transition-colors ${active ? "border-tomato-600 bg-tomato-50/70 dark:bg-tomato-950/25" : "border-stone-200 dark:border-stone-800 hover:border-stone-300 dark:hover:border-stone-700"} ${!item.inStock ? "opacity-50 cursor-not-allowed" : ""}`}
    >
                        <div className="min-w-0">
                          <p className="font-display text-sm font-bold text-stone-900 dark:text-stone-100">
                            {item.name}
                          </p>
                          <p className="text-xs text-stone-500 dark:text-stone-400 truncate">
                            {item.description}
                          </p>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="font-mono text-xs font-bold tabular-nums text-stone-900 dark:text-stone-100">
                            {formatINR(item.price)}
                          </p>
                          <p className="text-[11px] font-mono text-stone-500">
                            {item.inStock ? `${item.stock} left` : "Out of stock"}
                          </p>
                        </div>
                      </button>;
  })}

                {activeTab === "cheese" && options.cheeses.map((item) => {
    const active = item.id === cheeseId;
    return <button
      key={item.id}
      type="button"
      disabled={!item.inStock}
      onClick={() => setCheeseId(item.id)}
      className={`w-full flex items-center justify-between gap-3 rounded-2xl border p-3.5 text-left transition-colors ${active ? "border-tomato-600 bg-tomato-50/70 dark:bg-tomato-950/25" : "border-stone-200 dark:border-stone-800 hover:border-stone-300 dark:hover:border-stone-700"} ${!item.inStock ? "opacity-50 cursor-not-allowed" : ""}`}
    >
                        <div className="min-w-0">
                          <p className="font-display text-sm font-bold text-stone-900 dark:text-stone-100">
                            {item.name}
                          </p>
                          <p className="text-xs text-stone-500 dark:text-stone-400 truncate">
                            {item.description}
                          </p>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="font-mono text-xs font-bold tabular-nums text-stone-900 dark:text-stone-100">
                            {formatINR(item.price)}
                          </p>
                          <p className="text-[11px] font-mono text-stone-500">
                            {item.inStock ? `${item.stock} left` : "Out of stock"}
                          </p>
                        </div>
                      </button>;
  })}

                {activeTab === "toppings" && options.vegetables.map((item) => {
    const checked = vegetableIds.includes(item.id);
    return <button
      key={item.id}
      type="button"
      disabled={!item.inStock}
      onClick={() => toggleTopping(item.id, item.inStock)}
      className={`w-full flex items-center justify-between gap-3 rounded-2xl border p-3.5 text-left transition-colors ${checked ? "border-basil-600 bg-basil-500/10 dark:bg-basil-950/35" : "border-stone-200 dark:border-stone-800 hover:border-stone-300 dark:hover:border-stone-700"} ${!item.inStock ? "opacity-50 cursor-not-allowed" : ""}`}
    >
                        <div className="flex items-center gap-3 min-w-0">
                          <span
      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${checked ? "border-basil-600 bg-basil-600 text-white" : "border-stone-300 dark:border-stone-600"}`}
    >
                            {checked && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                          </span>
                          <div className="min-w-0">
                            <p className="font-display text-sm font-bold text-stone-900 dark:text-stone-100">
                              {item.name}
                            </p>
                            <p className="text-xs text-stone-500 dark:text-stone-400 truncate">
                              {item.description}
                            </p>
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="font-mono text-xs font-bold tabular-nums text-stone-900 dark:text-stone-100">
                            +{formatINR(item.price)}
                          </p>
                          <p className="text-[11px] font-mono text-stone-500">
                            {item.inStock ? `${item.stock} left` : "Out of stock"}
                          </p>
                        </div>
                      </button>;
  })}
              </div>
            </div>

            {
    /* Bottom Summary & CTA */
  }
            <div className="mt-6 pt-5 border-t border-stone-200 dark:border-stone-800 space-y-4">
              <div className="flex items-baseline justify-between">
                <div>
                  <p className="text-xs text-stone-500 dark:text-stone-400">Live Custom Price</p>
                  <p className="font-mono text-2xl font-bold tabular-nums text-stone-950 dark:text-white">
                    {formatINR(unitPrice)}
                  </p>
                </div>
                <p className="text-xs font-mono text-stone-500 dark:text-stone-400 capitalize">
                  {size} · {selectedVeggies.length} toppings
                </p>
              </div>

              <button
    type="button"
    onClick={handleAddCustomToBag}
    className="flex w-full items-center justify-center gap-2 rounded-2xl bg-tomato-600 px-5 py-3.5 text-sm font-semibold text-white hover:bg-tomato-700 active:scale-[0.98] transition-all"
  >
                {addedFeedback ? <>
                    <Check className="h-4 w-4" aria-hidden="true" />
                    <span>Added to Bag!</span>
                  </> : <>
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    <span>Add Custom Pie to Bag</span>
                  </>}
              </button>
            </div>
          </div>
        </div>
      </section>
    </Layout>;
}
export {
  BuilderPage
};
