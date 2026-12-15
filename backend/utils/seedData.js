require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const InventoryItem = require('../models/InventoryItem');
const Pizza = require('../models/Pizza');
const User = require('../models/User');

const INVENTORY_SEED = [
  // 5 Pizza Bases
  { name: 'Classic Hand-Tossed', category: 'base', description: 'Soft, airy traditional crust', price: 120, stock: 50, unit: 'pcs' },
  { name: 'Thin & Crispy', category: 'base', description: 'Light golden crisp artisan crust', price: 130, stock: 50, unit: 'pcs' },
  { name: 'Cheese Burst', category: 'base', description: 'Molten cheese-filled crust', price: 180, stock: 45, unit: 'pcs' },
  { name: 'Whole Wheat Thin', category: 'base', description: 'Nutty whole-grain healthier base', price: 140, stock: 40, unit: 'pcs' },
  { name: 'Neapolitan Sourdough', category: 'base', description: '24-hour fermented wood-fired style base', price: 160, stock: 35, unit: 'pcs' },

  // 5 Sauces
  { name: 'San Marzano Marinara', category: 'sauce', description: 'Slow-simmered crushed tomato & basil', price: 40, stock: 60, unit: 'servings' },
  { name: 'Spicy Arrabbiata', category: 'sauce', description: 'Fiery red chili & garlic tomato sauce', price: 45, stock: 55, unit: 'servings' },
  { name: 'Creamy Garlic Alfredo', category: 'sauce', description: 'Rich parmesan and roasted garlic cream', price: 55, stock: 50, unit: 'servings' },
  { name: 'Smoky BBQ Glaze', category: 'sauce', description: 'Tangy hickory-smoked barbecue sauce', price: 50, stock: 45, unit: 'servings' },
  { name: 'Basil Pesto', category: 'sauce', description: 'Fresh sweet basil, olive oil & pine nut pesto', price: 65, stock: 40, unit: 'servings' },

  // Cheese Types
  { name: 'Fresh Mozzarella', category: 'cheese', description: 'Classic stretchy Italian mozzarella', price: 60, stock: 60, unit: 'servings' },
  { name: 'Aged Cheddar Blend', category: 'cheese', description: 'Sharp golden cheddar and mozzarella', price: 70, stock: 50, unit: 'servings' },
  { name: 'Four Cheese Gourmet', category: 'cheese', description: 'Mozzarella, parmesan, gouda, and feta', price: 95, stock: 40, unit: 'servings' },
  { name: 'Vegan Cashew Mozzarella', category: 'cheese', description: 'Plant-based creamy dairy-free melt', price: 85, stock: 30, unit: 'servings' },

  // Vegetables
  { name: 'Bell Peppers', category: 'vegetable', description: 'Crisp red, yellow & green peppers', price: 25, stock: 70, unit: 'portions' },
  { name: 'Red Onions', category: 'vegetable', description: 'Sweet caramelized-ready onion rings', price: 20, stock: 75, unit: 'portions' },
  { name: 'Button Mushrooms', category: 'vegetable', description: 'Fresh sliced earthy mushrooms', price: 35, stock: 60, unit: 'portions' },
  { name: 'Black Olives', category: 'vegetable', description: 'Briny Mediterranean sliced olives', price: 30, stock: 65, unit: 'portions' },
  { name: 'Sweet Corn', category: 'vegetable', description: 'Juicy golden corn kernels', price: 25, stock: 70, unit: 'portions' },
  { name: 'Jalapenos', category: 'vegetable', description: 'Zesty pickled green jalapeno slices', price: 30, stock: 55, unit: 'portions' },
  { name: 'Baby Spinach', category: 'vegetable', description: 'Tender fresh spinach leaves', price: 30, stock: 45, unit: 'portions' },
  { name: 'Cherry Tomatoes', category: 'vegetable', description: 'Sweet roasted cherry tomato halves', price: 35, stock: 50, unit: 'portions' },
];

const runSeed = async () => {
  await connectDB();

  const itemMap = new Map();

  for (const itemData of INVENTORY_SEED) {
    const doc = await InventoryItem.findOneAndUpdate(
      { category: itemData.category, name: itemData.name },
      { $setOnInsert: itemData },
      { upsert: true, new: true }
    );
    itemMap.set(`${doc.category}:${doc.name}`, doc._id);
  }

  const premadePizzas = [
    {
      name: 'Classic Margherita',
      description: 'San Marzano marinara, fresh mozzarella, and sweet basil on hand-tossed dough.',
      category: 'classic',
      prices: { small: 229, medium: 349, large: 499 },
      tags: ['Bestseller', 'Vegetarian'],
      defaultIngredients: {
        base: itemMap.get('base:Classic Hand-Tossed'),
        sauce: itemMap.get('sauce:San Marzano Marinara'),
        cheese: itemMap.get('cheese:Fresh Mozzarella'),
        vegetables: [itemMap.get('vegetable:Cherry Tomatoes')],
      },
    },
    {
      name: 'Farmhouse Garden',
      description: 'Loaded with crisp bell peppers, mushrooms, red onions, and sweet corn.',
      category: 'veg',
      prices: { small: 279, medium: 419, large: 579 },
      tags: ['Popular', 'Vegetarian'],
      defaultIngredients: {
        base: itemMap.get('base:Thin & Crispy'),
        sauce: itemMap.get('sauce:San Marzano Marinara'),
        cheese: itemMap.get('cheese:Fresh Mozzarella'),
        vegetables: [
          itemMap.get('vegetable:Bell Peppers'),
          itemMap.get('vegetable:Red Onions'),
          itemMap.get('vegetable:Button Mushrooms'),
          itemMap.get('vegetable:Sweet Corn'),
        ],
      },
    },
    {
      name: 'Fiery Peri-Peri Arrabbiata',
      description: 'Spicy arrabbiata sauce topped with jalapenos, bell peppers, and aged cheddar.',
      category: 'specialty',
      prices: { small: 299, medium: 449, large: 619 },
      tags: ['Spicy'],
      defaultIngredients: {
        base: itemMap.get('base:Cheese Burst'),
        sauce: itemMap.get('sauce:Spicy Arrabbiata'),
        cheese: itemMap.get('cheese:Aged Cheddar Blend'),
        vegetables: [
          itemMap.get('vegetable:Jalapenos'),
          itemMap.get('vegetable:Bell Peppers'),
          itemMap.get('vegetable:Red Onions'),
        ],
      },
    },
    {
      name: 'Four Cheese Pesto Bianca',
      description: 'Artisan sourdough crust with fragrant basil pesto, four-cheese blend, olives, and spinach.',
      category: 'specialty',
      prices: { small: 329, medium: 479, large: 659 },
      tags: ['Gourmet', 'Vegetarian'],
      defaultIngredients: {
        base: itemMap.get('base:Neapolitan Sourdough'),
        sauce: itemMap.get('sauce:Basil Pesto'),
        cheese: itemMap.get('cheese:Four Cheese Gourmet'),
        vegetables: [
          itemMap.get('vegetable:Black Olives'),
          itemMap.get('vegetable:Baby Spinach'),
        ],
      },
    },
    {
      name: 'Smoky BBQ Garden',
      description: 'Smoky barbecue glaze, golden cheddar, roasted peppers, red onion, and mushrooms.',
      category: 'veg',
      prices: { small: 279, medium: 419, large: 579 },
      tags: ['Vegetarian', 'Smoky'],
      defaultIngredients: {
        base: itemMap.get('base:Thin & Crispy'),
        sauce: itemMap.get('sauce:Smoky BBQ Glaze'),
        cheese: itemMap.get('cheese:Aged Cheddar Blend'),
        vegetables: [
          itemMap.get('vegetable:Bell Peppers'),
          itemMap.get('vegetable:Red Onions'),
          itemMap.get('vegetable:Button Mushrooms'),
        ],
      },
    },
    {
      name: 'Wild Mushroom Alfredo',
      description: 'Roasted mushrooms and baby spinach over garlic Alfredo with a rich four-cheese melt.',
      category: 'specialty',
      prices: { small: 299, medium: 449, large: 619 },
      tags: ['Vegetarian', 'Creamy'],
      defaultIngredients: {
        base: itemMap.get('base:Neapolitan Sourdough'),
        sauce: itemMap.get('sauce:Creamy Garlic Alfredo'),
        cheese: itemMap.get('cheese:Four Cheese Gourmet'),
        vegetables: [
          itemMap.get('vegetable:Button Mushrooms'),
          itemMap.get('vegetable:Baby Spinach'),
        ],
      },
    },
    {
      name: 'Mediterranean Pesto',
      description: 'Fragrant basil pesto, fresh mozzarella, cherry tomatoes, olives, and tender spinach.',
      category: 'veg',
      prices: { small: 289, medium: 429, large: 589 },
      tags: ['Vegetarian', 'Fresh'],
      defaultIngredients: {
        base: itemMap.get('base:Whole Wheat Thin'),
        sauce: itemMap.get('sauce:Basil Pesto'),
        cheese: itemMap.get('cheese:Fresh Mozzarella'),
        vegetables: [
          itemMap.get('vegetable:Cherry Tomatoes'),
          itemMap.get('vegetable:Black Olives'),
          itemMap.get('vegetable:Baby Spinach'),
        ],
      },
    },
    {
      name: 'Spicy Corn & Jalapeno',
      description: 'Fiery arrabbiata, sweet corn, pickled jalapenos, bell peppers, and aged cheddar.',
      category: 'veg',
      prices: { small: 269, medium: 399, large: 559 },
      tags: ['Vegetarian', 'Spicy'],
      defaultIngredients: {
        base: itemMap.get('base:Classic Hand-Tossed'),
        sauce: itemMap.get('sauce:Spicy Arrabbiata'),
        cheese: itemMap.get('cheese:Aged Cheddar Blend'),
        vegetables: [
          itemMap.get('vegetable:Sweet Corn'),
          itemMap.get('vegetable:Jalapenos'),
          itemMap.get('vegetable:Bell Peppers'),
        ],
      },
    },
    {
      name: 'Roasted Garlic Veggie',
      description: 'Garlic Alfredo, mozzarella, roasted peppers, mushrooms, and fresh spinach.',
      category: 'veg',
      prices: { small: 279, medium: 419, large: 579 },
      tags: ['Vegetarian', 'Garlic'],
      defaultIngredients: {
        base: itemMap.get('base:Whole Wheat Thin'),
        sauce: itemMap.get('sauce:Creamy Garlic Alfredo'),
        cheese: itemMap.get('cheese:Fresh Mozzarella'),
        vegetables: [
          itemMap.get('vegetable:Bell Peppers'),
          itemMap.get('vegetable:Button Mushrooms'),
          itemMap.get('vegetable:Baby Spinach'),
        ],
      },
    },
    {
      name: 'Pesto Spinach & Feta',
      description: 'Basil pesto, four-cheese blend, spinach, cherry tomatoes, and briny olives.',
      category: 'specialty',
      prices: { small: 309, medium: 459, large: 629 },
      tags: ['Vegetarian', 'Gourmet'],
      defaultIngredients: {
        base: itemMap.get('base:Neapolitan Sourdough'),
        sauce: itemMap.get('sauce:Basil Pesto'),
        cheese: itemMap.get('cheese:Four Cheese Gourmet'),
        vegetables: [
          itemMap.get('vegetable:Baby Spinach'),
          itemMap.get('vegetable:Cherry Tomatoes'),
          itemMap.get('vegetable:Black Olives'),
        ],
      },
    },
    {
      name: 'Golden Corn Melt',
      description: 'Sweet corn, red onion, fresh mozzarella, and slow-simmered tomato sauce.',
      category: 'classic',
      prices: { small: 249, medium: 379, large: 529 },
      tags: ['Vegetarian', 'Family Favorite'],
      defaultIngredients: {
        base: itemMap.get('base:Classic Hand-Tossed'),
        sauce: itemMap.get('sauce:San Marzano Marinara'),
        cheese: itemMap.get('cheese:Fresh Mozzarella'),
        vegetables: [
          itemMap.get('vegetable:Sweet Corn'),
          itemMap.get('vegetable:Red Onions'),
        ],
      },
    },
    {
      name: 'Charred Pepper Arrabbiata',
      description: 'Hot arrabbiata, charred bell peppers, jalapenos, and a golden cheddar finish.',
      category: 'specialty',
      prices: { small: 289, medium: 439, large: 599 },
      tags: ['Vegetarian', 'Spicy'],
      defaultIngredients: {
        base: itemMap.get('base:Thin & Crispy'),
        sauce: itemMap.get('sauce:Spicy Arrabbiata'),
        cheese: itemMap.get('cheese:Aged Cheddar Blend'),
        vegetables: [
          itemMap.get('vegetable:Bell Peppers'),
          itemMap.get('vegetable:Jalapenos'),
          itemMap.get('vegetable:Red Onions'),
        ],
      },
    },
  ];

  for (const pizzaData of premadePizzas) {
    await Pizza.findOneAndUpdate(
      { name: pizzaData.name },
      { $setOnInsert: pizzaData },
      { upsert: true, new: true }
    );
  }

  // Optional initial admin creation strictly from environment variables
  if (process.env.ADMIN_EMAIL && process.env.ADMIN_PASSCODE) {
    const adminEmail = process.env.ADMIN_EMAIL.trim().toLowerCase();
    const existingAdmin = await User.findOne({ email: adminEmail });
    if (!existingAdmin) {
      await User.create({
        name: 'Store Administrator',
        email: adminEmail,
        password: process.env.ADMIN_PASSCODE,
        role: 'admin',
        isVerified: true,
      });
      console.log(`Seeded admin account for ${adminEmail}`);
    }
  }

  console.log('Seed completed: 5 bases, 5 sauces, 4 cheeses, 8 vegetables, and 12 signature pizzas.');
  await mongoose.connection.close();
};

if (require.main === module) {
  runSeed()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('Seed failed:', err);
      process.exit(1);
    });
}

module.exports = runSeed;
