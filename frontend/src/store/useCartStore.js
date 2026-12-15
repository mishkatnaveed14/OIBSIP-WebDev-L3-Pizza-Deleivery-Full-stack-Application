import { create } from "zustand";
const SIZE_MULTIPLIER = {
  small: 0.85,
  medium: 1,
  large: 1.3
};
const useCartStore = create((set, get) => ({
  items: [],
  drawerOpen: false,
  flyParticles: [],
  cartButtonRect: null,
  serverPreview: null,
  setDrawerOpen: (drawerOpen) => set({ drawerOpen }),
  setCartButtonRect: (cartButtonRect) => set({ cartButtonRect }),
  triggerFlyAnimation: (startX, startY, label, color = "#D9381E") => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    set((state) => ({
      flyParticles: [...state.flyParticles, { id, startX, startY, label, color }]
    }));
  },
  removeFlyParticle: (id) => set((state) => ({
    flyParticles: state.flyParticles.filter((p) => p.id !== id)
  })),
  addItem: (newItem) => set((state) => {
    if (newItem.itemType === "premade" && newItem.pizzaId) {
      const existing = state.items.find(
        (i) => i.itemType === "premade" && i.pizzaId === newItem.pizzaId && i.size === newItem.size
      );
      if (existing) {
        return {
          items: state.items.map(
            (i) => i.cartId === existing.cartId ? { ...i, quantity: Math.min(50, i.quantity + newItem.quantity) } : i
          ),
          serverPreview: null
        };
      }
    }
    const cartId = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    return {
      items: [...state.items, { ...newItem, cartId }],
      serverPreview: null
    };
  }),
  updateQuantity: (cartId, delta) => set((state) => ({
    items: state.items.map((i) => i.cartId === cartId ? { ...i, quantity: Math.max(0, Math.min(50, i.quantity + delta)) } : i).filter((i) => i.quantity > 0),
    serverPreview: null
  })),
  removeItem: (cartId) => set((state) => ({
    items: state.items.filter((i) => i.cartId !== cartId),
    serverPreview: null
  })),
  clearCart: () => set({ items: [], serverPreview: null }),
  setServerPreview: (serverPreview) => set({ serverPreview }),
  getSubtotal: () => {
    return get().items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  },
  getEstimatedPricing: () => {
    const subtotal = Math.round(get().getSubtotal() * 100) / 100;
    const tax = Math.round(subtotal * 0.05 * 100) / 100;
    const deliveryFee = subtotal >= 500 || subtotal === 0 ? 0 : 40;
    const totalAmount = Math.round((subtotal + tax + deliveryFee) * 100) / 100;
    return { subtotal, tax, deliveryFee, totalAmount };
  },
  getTotalCount: () => get().items.reduce((sum, item) => sum + item.quantity, 0),
  toOrderInputItems: () => get().items.map((item) => {
    if (item.itemType === "premade" && item.pizzaId) {
      return {
        itemType: "premade",
        pizzaId: item.pizzaId,
        size: item.size,
        quantity: item.quantity
      };
    }
    const cfg = item.customConfig;
    return {
      itemType: "custom",
      name: item.name,
      baseId: cfg.baseId,
      sauceId: cfg.sauceId,
      cheeseId: cfg.cheeseId,
      vegetableIds: cfg.vegetableIds,
      size: item.size,
      quantity: item.quantity
    };
  })
}));
export {
  SIZE_MULTIPLIER,
  useCartStore
};
