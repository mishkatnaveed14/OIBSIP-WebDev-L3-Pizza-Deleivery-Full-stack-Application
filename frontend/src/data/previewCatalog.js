const GENERATED_IMAGES = {
  heroMargherita: "/src/assets/images/hero_artisan_pizza_1796186438163.jpg",
  doughBench: "/src/assets/images/story_dough_fermentation_1796186438774.jpg",
  truffleMushroom: "/src/assets/images/pizza_truffle_mushroom_1796186439086.jpg",
  pepperoniDiavola: "/src/assets/images/pizza_pepperoni_diavola_1796186441152.jpg",
  gardenPesto: "/src/assets/images/pizza_garden_pesto_1796186439884.jpg",
  woodOven: "/src/assets/images/story_wood_oven_fire_1796186440463.jpg"
};
const PREVIEW_PIZZAS = [
  {
    _id: "preview-margherita",
    name: "Classic Margherita",
    description: "San Marzano marinara, fresh buffalo mozzarella, and sweet basil leaves on 48-hour sourdough.",
    category: "classic",
    prices: { small: 229, medium: 349, large: 499 },
    image: { url: GENERATED_IMAGES.heroMargherita, publicId: "" },
    defaultIngredients: {
      base: { _id: "base-classic", name: "Classic Hand-Tossed", stock: 50, isAvailable: true },
      sauce: { _id: "sauce-san-marzano", name: "San Marzano Marinara", stock: 60, isAvailable: true },
      cheese: { _id: "cheese-mozzarella", name: "Fresh Mozzarella", stock: 60, isAvailable: true },
      vegetables: [
        { _id: "veg-cherry-tomatoes", name: "Cherry Tomatoes", stock: 50, isAvailable: true },
        { _id: "veg-basil", name: "Sweet Basil Leaves", stock: 45, isAvailable: true }
      ]
    },
    tags: ["Wood-Fired", "Vegetarian"],
    isAvailable: true
  },
  {
    _id: "preview-pepperoni-diavola",
    name: "Pepperoni Diavola",
    description: "Crispy cupped pepperoni, bubbling fior di latte, Calabrian chili flakes, and charred crust.",
    category: "non-veg",
    prices: { small: 299, medium: 429, large: 599 },
    image: { url: GENERATED_IMAGES.pepperoniDiavola, publicId: "" },
    defaultIngredients: {
      base: { _id: "base-classic", name: "Classic Hand-Tossed", stock: 50, isAvailable: true },
      sauce: { _id: "sauce-arrabbiata", name: "Spicy Arrabbiata", stock: 40, isAvailable: true },
      cheese: { _id: "cheese-mozzarella", name: "Fresh Mozzarella", stock: 60, isAvailable: true },
      vegetables: [
        { _id: "veg-pepperoni", name: "Crispy Pepperoni Cups", stock: 38, isAvailable: true },
        { _id: "veg-jalapeno", name: "Pickled Jalapenos", stock: 44, isAvailable: true }
      ]
    },
    tags: ["Spicy", "Signature"],
    isAvailable: true
  },
  {
    _id: "preview-truffle-mushroom",
    name: "Wild Truffle Funghi",
    description: "Roasted cremini and oyster mushrooms, white truffle cream, fresh thyme, and smoked provolone.",
    category: "specialty",
    prices: { small: 289, medium: 419, large: 579 },
    image: { url: GENERATED_IMAGES.truffleMushroom, publicId: "" },
    defaultIngredients: {
      base: { _id: "base-sourdough", name: "48h Sourdough Ferment", stock: 40, isAvailable: true },
      sauce: { _id: "sauce-truffle", name: "White Truffle Cream", stock: 32, isAvailable: true },
      cheese: { _id: "cheese-fontina", name: "Aged Fontina Blend", stock: 36, isAvailable: true },
      vegetables: [
        { _id: "veg-mushrooms", name: "Roasted Cremini Mushrooms", stock: 45, isAvailable: true },
        { _id: "veg-onions", name: "Caramelized Onions", stock: 50, isAvailable: true }
      ]
    },
    tags: ["Chef Special", "Vegetarian"],
    isAvailable: true
  },
  {
    _id: "preview-garden-pesto",
    name: "Genoese Garden Pesto",
    description: "Stone-ground basil pesto, blistered heirloom cherry tomatoes, baby arugula, and toasted pine nuts.",
    category: "veg",
    prices: { small: 269, medium: 389, large: 539 },
    image: { url: GENERATED_IMAGES.gardenPesto, publicId: "" },
    defaultIngredients: {
      base: { _id: "base-roman", name: "Thin Crispy Roman", stock: 48, isAvailable: true },
      sauce: { _id: "sauce-pesto", name: "Genoese Basil Pesto", stock: 24, isAvailable: true },
      cheese: { _id: "cheese-mozzarella", name: "Fresh Mozzarella", stock: 60, isAvailable: true },
      vegetables: [
        { _id: "veg-cherry-tomatoes", name: "Cherry Tomatoes", stock: 50, isAvailable: true },
        { _id: "veg-arugula", name: "Baby Arugula", stock: 34, isAvailable: true },
        { _id: "veg-olives", name: "Kalamata Olives", stock: 42, isAvailable: true }
      ]
    },
    tags: ["Fresh Harvest", "Vegetarian"],
    isAvailable: true
  }
];
const PREVIEW_BUILDER_OPTIONS = {
  bases: [
    {
      id: "base-classic",
      name: "Classic Hand-Tossed",
      category: "base",
      description: "Soft, airy Neapolitan cornicione crust",
      price: 120,
      image: { url: "", publicId: "" },
      inStock: true,
      stock: 50
    },
    {
      id: "base-sourdough",
      name: "48h Sourdough Ferment",
      category: "base",
      description: "Wild starter, blistered leopard-spotted edge",
      price: 150,
      image: { url: "", publicId: "" },
      inStock: true,
      stock: 40
    },
    {
      id: "base-roman",
      name: "Thin Crispy Roman",
      category: "base",
      description: "Ultra-thin snap with golden semolina dust",
      price: 130,
      image: { url: "", publicId: "" },
      inStock: true,
      stock: 48
    },
    {
      id: "base-wheat",
      name: "Stoneground Whole Wheat",
      category: "base",
      description: "Nutty whole grain flour, light crumb",
      price: 135,
      image: { url: "", publicId: "" },
      inStock: true,
      stock: 30
    }
  ],
  sauces: [
    {
      id: "sauce-san-marzano",
      name: "San Marzano Marinara",
      category: "sauce",
      description: "Crushed DOP tomatoes, sea salt, oregano",
      price: 45,
      image: { url: "", publicId: "" },
      inStock: true,
      stock: 60
    },
    {
      id: "sauce-arrabbiata",
      name: "Spicy Arrabbiata",
      category: "sauce",
      description: "Roasted garlic and crushed Calabrian chili",
      price: 55,
      image: { url: "", publicId: "" },
      inStock: true,
      stock: 40
    },
    {
      id: "sauce-pesto",
      name: "Genoese Basil Pesto",
      category: "sauce",
      description: "Fresh basil, pine nuts, cold-pressed olive oil",
      price: 70,
      image: { url: "", publicId: "" },
      inStock: true,
      stock: 16
    },
    {
      id: "sauce-truffle",
      name: "White Truffle Cream",
      category: "sauce",
      description: "Velvety roasted garlic cream with black truffle",
      price: 85,
      image: { url: "", publicId: "" },
      inStock: true,
      stock: 32
    }
  ],
  cheeses: [
    {
      id: "cheese-mozzarella",
      name: "Fresh Mozzarella",
      category: "cheese",
      description: "Creamy pulled fior di latte",
      price: 65,
      image: { url: "", publicId: "" },
      inStock: true,
      stock: 60
    },
    {
      id: "cheese-fontina",
      name: "Aged Fontina & Cheddar",
      category: "cheese",
      description: "Nutty alpine melt with golden blister",
      price: 80,
      image: { url: "", publicId: "" },
      inStock: true,
      stock: 36
    },
    {
      id: "cheese-smoked",
      name: "Smoked Scamorza",
      category: "cheese",
      description: "Oak-smoked provolone depth",
      price: 85,
      image: { url: "", publicId: "" },
      inStock: true,
      stock: 28
    },
    {
      id: "cheese-vegan",
      name: "Artisan Cashew Mozz",
      category: "cheese",
      description: "Plant-based cultured melt",
      price: 90,
      image: { url: "", publicId: "" },
      inStock: true,
      stock: 25
    }
  ],
  vegetables: [
    {
      id: "veg-cherry-tomatoes",
      name: "Cherry Tomatoes",
      category: "vegetable",
      description: "Sweet vine-ripened halves",
      price: 35,
      image: { url: "", publicId: "" },
      inStock: true,
      stock: 50
    },
    {
      id: "veg-mushrooms",
      name: "Cremini Mushrooms",
      category: "vegetable",
      description: "Wood-roasted sliced caps",
      price: 45,
      image: { url: "", publicId: "" },
      inStock: true,
      stock: 45
    },
    {
      id: "veg-basil",
      name: "Fresh Sweet Basil",
      category: "vegetable",
      description: "Hand-torn fragrant leaves",
      price: 25,
      image: { url: "", publicId: "" },
      inStock: true,
      stock: 45
    },
    {
      id: "veg-olives",
      name: "Kalamata Olives",
      category: "vegetable",
      description: "Brined dark Mediterranean olives",
      price: 40,
      image: { url: "", publicId: "" },
      inStock: true,
      stock: 42
    },
    {
      id: "veg-jalapeno",
      name: "Pickled Jalapenos",
      category: "vegetable",
      description: "Crisp heat rings",
      price: 30,
      image: { url: "", publicId: "" },
      inStock: true,
      stock: 44
    },
    {
      id: "veg-bell-peppers",
      name: "Charred Bell Peppers",
      category: "vegetable",
      description: "Sweet red and golden strips",
      price: 35,
      image: { url: "", publicId: "" },
      inStock: true,
      stock: 40
    },
    {
      id: "veg-onions",
      name: "Red Onion Rings",
      category: "vegetable",
      description: "Crisp sweet purple rings",
      price: 25,
      image: { url: "", publicId: "" },
      inStock: true,
      stock: 50
    },
    {
      id: "veg-corn",
      name: "Roasted Sweet Corn",
      category: "vegetable",
      description: "Charred golden kernels",
      price: 30,
      image: { url: "", publicId: "" },
      inStock: true,
      stock: 45
    }
  ]
};
const SAMPLE_DEMO_ORDER = {
  _id: "demo-order-1042",
  orderNumber: "PZ-20261201-DEMO42",
  user: { _id: "demo-user", name: "Guest Preview", email: "guest@fornovivo.local" },
  items: [
    {
      itemType: "premade",
      pizza: "preview-margherita",
      name: "Classic Margherita",
      size: "medium",
      quantity: 1,
      unitPrice: 349,
      subtotal: 349,
      ingredients: {
        base: { item: "base-classic", name: "Classic Hand-Tossed", price: 120 },
        sauce: { item: "sauce-san-marzano", name: "San Marzano Marinara", price: 45 },
        cheese: { item: "cheese-mozzarella", name: "Fresh Mozzarella", price: 65 },
        vegetables: [{ item: "veg-basil", name: "Sweet Basil Leaves", price: 25 }]
      }
    },
    {
      itemType: "custom",
      name: "Fire-Roasted Truffle Pie",
      size: "large",
      quantity: 1,
      unitPrice: 416,
      subtotal: 416,
      ingredients: {
        base: { item: "base-sourdough", name: "48h Sourdough Ferment", price: 150 },
        sauce: { item: "sauce-truffle", name: "White Truffle Cream", price: 85 },
        cheese: { item: "cheese-fontina", name: "Aged Fontina & Cheddar", price: 80 },
        vegetables: [{ item: "veg-mushrooms", name: "Cremini Mushrooms", price: 45 }]
      }
    }
  ],
  pricing: {
    subtotal: 765,
    tax: 38.25,
    deliveryFee: 0,
    totalAmount: 803.25
  },
  deliveryAddress: {
    street: "42 Bandra West, Chapel Road",
    city: "Mumbai",
    state: "MH",
    postalCode: "400050",
    phone: "+91 98201 44510",
    notes: "Ring bell at wooden gate"
  },
  notes: "Extra crisp crust",
  payment: {
    method: "stripe",
    status: "paid",
    currency: "inr",
    stripeCheckoutSessionId: "cs_demo_session",
    stripePaymentIntentId: "pi_demo_intent",
    stripePaymentStatus: "paid",
    paidAt: (/* @__PURE__ */ new Date()).toISOString()
  },
  status: "Sent to Delivery",
  statusHistory: [
    {
      status: "Order Received",
      updatedAt: new Date(Date.now() - 18 * 6e4).toISOString(),
      note: "Payment confirmed via Stripe"
    },
    {
      status: "In Kitchen",
      updatedAt: new Date(Date.now() - 12 * 6e4).toISOString(),
      note: "Dough stretched and fired at 485\xB0C"
    },
    {
      status: "Sent to Delivery",
      updatedAt: new Date(Date.now() - 4 * 6e4).toISOString(),
      note: "Rider Aarav dispatched with thermal box"
    }
  ],
  stockDeducted: true,
  createdAt: new Date(Date.now() - 19 * 6e4).toISOString()
};
export {
  GENERATED_IMAGES,
  PREVIEW_BUILDER_OPTIONS,
  PREVIEW_PIZZAS,
  SAMPLE_DEMO_ORDER
};
