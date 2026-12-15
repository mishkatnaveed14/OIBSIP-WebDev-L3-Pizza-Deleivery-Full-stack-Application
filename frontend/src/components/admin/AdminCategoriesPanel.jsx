import { ArrowRight, Layers3, Pizza } from 'lucide-react';
import { Card } from '../ui/Card';

const CATEGORIES = [
  { key: 'classic', label: 'Classic', description: 'Traditional customer favorites' },
  { key: 'specialty', label: 'Specialty', description: 'Signature and chef-inspired pizzas' },
  { key: 'veg', label: 'Vegetarian', description: 'Meat-free menu options' },
  { key: 'non-veg', label: 'Non-vegetarian', description: 'Pizzas with meat toppings' },
];

export function AdminCategoriesPanel({ pizzas = [], loading = false, onOpenCategory }) {
  return (
    <section className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-tomato-700 dark:text-tomato-500">
          Menu organization
        </p>
        <h2 className="mt-1 font-display text-2xl font-extrabold text-stone-950 dark:text-stone-50">
          Categories
        </h2>
        <p className="mt-1 text-sm text-stone-500 dark:text-stone-400">
          Browse the categories supported by your current pizza catalog.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {CATEGORIES.map((category) => {
          const count = pizzas.filter((pizza) => pizza.category === category.key).length;
          return (
            <Card key={category.key} className="flex flex-col">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-tomato-50 text-tomato-700 dark:bg-tomato-950/40 dark:text-tomato-300">
                <Pizza className="h-5 w-5" aria-hidden="true" />
              </span>
              <h3 className="mt-4 font-display text-lg font-extrabold text-stone-950 dark:text-stone-50">
                {category.label}
              </h3>
              <p className="mt-1 min-h-10 text-xs leading-5 text-stone-500 dark:text-stone-400">
                {category.description}
              </p>
              <div className="mt-4 flex items-center justify-between border-t border-stone-100 pt-4 dark:border-stone-800">
                <span className="text-sm font-bold text-stone-800 dark:text-stone-200">
                  {loading ? '…' : `${count} ${count === 1 ? 'pizza' : 'pizzas'}`}
                </span>
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => onOpenCategory?.(category.key)}
                  className="inline-flex min-h-9 items-center gap-1 rounded-lg px-2 text-xs font-bold text-tomato-700 transition hover:bg-tomato-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tomato-600 disabled:opacity-50 dark:text-tomato-400 dark:hover:bg-tomato-950/30"
                >
                  Browse <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </Card>
          );
        })}
      </div>

      <Card className="flex items-start gap-3 border-dashed">
        <Layers3 className="mt-0.5 h-5 w-5 shrink-0 text-stone-400" aria-hidden="true" />
        <p className="text-xs leading-5 text-stone-500 dark:text-stone-400">
          Categories follow the menu types currently supported by the pizza model. Use Menu to
          add products to a category.
        </p>
      </Card>
    </section>
  );
}
