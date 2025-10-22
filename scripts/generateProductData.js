// Script to generate 200 products × 5 merchants = 1000 product-merchant combinations
// This demonstrates the extensible nature of the database design

const fs = require('fs')
const path = require('path')

// Product categories with their items
const categories = {
  'Pantry Staples': [
    'Rice', 'Pasta', 'Olive Oil', 'Flour', 'Sugar', 'Salt', 'Black Beans', 'Lentils', 'Quinoa', 'Oats',
    'Vinegar', 'Honey', 'Crushed Tomatoes', 'Coconut Oil', 'Turmeric', 'Black Pepper', 'Garlic Powder', 'Paprika', 'Cumin', 'Cinnamon',
    'Vanilla Extract', 'Baking Powder', 'Baking Soda', 'Corn Starch', 'Yeast', 'Breadcrumbs', 'Soy Sauce', 'Sesame Oil', 'Rice Vinegar', 'Miso Paste',
    'Tahini', 'Coconut Milk', 'Almond Butter', 'Peanut Butter', 'Strawberry Jam', 'Maple Syrup', 'Agave Nectar', 'Molasses', 'Brown Sugar', 'Powdered Sugar'
  ],
  'Dairy': [
    'Whole Milk', 'Skim Milk', '2% Milk', 'Almond Milk', 'Oat Milk', 'Cheddar Cheese', 'Mozzarella', 'Parmesan', 'Swiss Cheese', 'Goat Cheese',
    'Greek Yogurt', 'Regular Yogurt', 'Vanilla Yogurt', 'Strawberry Yogurt', 'Plain Yogurt', 'Unsalted Butter', 'Salted Butter', 'Heavy Cream', 'Half & Half', 'Sour Cream',
    'Cottage Cheese', 'Ricotta Cheese', 'Cream Cheese', 'Blue Cheese', 'Brie Cheese', 'Camembert', 'Feta Cheese', 'Mascarpone', 'Whipped Cream', 'Buttermilk'
  ],
  'Eggs': [
    'Large Eggs', 'Extra Large Eggs', 'Medium Eggs', 'Organic Eggs', 'Free Range Eggs', 'Cage Free Eggs', 'Brown Eggs', 'White Eggs', 'Duck Eggs', 'Quail Eggs',
    'Liquid Egg Whites', 'Liquid Whole Eggs', 'Pasteurized Eggs', 'Omega-3 Eggs', 'Vegetarian Fed Eggs', 'Farm Fresh Eggs', 'Grade AA Eggs', 'Jumbo Eggs', 'Fertile Eggs', 'Specialty Eggs'
  ],
  'Vegetables': [
    'Carrots', 'Broccoli', 'Spinach', 'Kale', 'Lettuce', 'Tomatoes', 'Cucumbers', 'Bell Peppers', 'Onions', 'Garlic',
    'Potatoes', 'Sweet Potatoes', 'Celery', 'Zucchini', 'Eggplant', 'Cauliflower', 'Brussels Sprouts', 'Asparagus', 'Green Beans', 'Peas',
    'Corn', 'Mushrooms', 'Avocados', 'Radishes', 'Beets', 'Turnips', 'Parsnips', 'Leeks', 'Scallions', 'Cabbage',
    'Bok Choy', 'Arugula', 'Watercress', 'Swiss Chard', 'Collard Greens', 'Artichokes', 'Fennel', 'Okra', 'Jalapeños', 'Serrano Peppers'
  ],
  'Fruits': [
    'Bananas', 'Apples', 'Oranges', 'Grapes', 'Strawberries', 'Blueberries', 'Raspberries', 'Blackberries', 'Pineapple', 'Mango',
    'Peaches', 'Pears', 'Plums', 'Cherries', 'Watermelon', 'Cantaloupe', 'Honeydew', 'Kiwi', 'Papaya', 'Coconut',
    'Lemons', 'Limes', 'Grapefruit', 'Tangerines', 'Clementines', 'Pomegranate', 'Cranberries', 'Dates', 'Figs', 'Apricots',
    'Nectarines', 'Dragon Fruit', 'Star Fruit', 'Passion Fruit', 'Guava', 'Lychee', 'Rambutan', 'Persimmons', 'Pomelo', 'Blood Oranges'
  ],
  'Meat & Seafood': [
    'Chicken Breast', 'Chicken Thighs', 'Ground Beef', 'Ribeye Steak', 'Pork Chops', 'Bacon', 'Salmon Fillet', 'Tuna Steak', 'Shrimp', 'Crab Legs',
    'Ground Turkey', 'Turkey Breast', 'Lamb Chops', 'Pork Tenderloin', 'Beef Brisket', 'Chicken Wings', 'Drumsticks', 'Whole Chicken', 'Ground Pork', 'Italian Sausage',
    'Cod Fillet', 'Halibut', 'Mahi Mahi', 'Lobster Tail', 'Scallops', 'Mussels', 'Clams', 'Oysters', 'Catfish', 'Tilapia'
  ],
  'Beverages': [
    'Orange Juice', 'Apple Juice', 'Cranberry Juice', 'Grape Juice', 'Tomato Juice', 'Coffee', 'Tea', 'Green Tea', 'Herbal Tea', 'Energy Drinks',
    'Soda', 'Sparkling Water', 'Still Water', 'Coconut Water', 'Sports Drinks', 'Protein Shakes', 'Smoothies', 'Kombucha', 'Wine', 'Beer'
  ],
  'Snacks': [
    'Potato Chips', 'Tortilla Chips', 'Pretzels', 'Crackers', 'Nuts', 'Trail Mix', 'Granola Bars', 'Protein Bars', 'Popcorn', 'Rice Cakes',
    'Cookies', 'Candy', 'Chocolate', 'Gummy Bears', 'Dried Fruit', 'Beef Jerky', 'Cheese Sticks', 'Hummus', 'Salsa', 'Guacamole'
  ],
  'Frozen Foods': [
    'Frozen Vegetables', 'Frozen Fruits', 'Ice Cream', 'Frozen Pizza', 'Frozen Dinners', 'Frozen Fish', 'Frozen Chicken', 'Frozen Shrimp', 'Frozen Berries', 'Frozen Waffles',
    'Frozen Bagels', 'Frozen Bread', 'Frozen Yogurt', 'Sorbet', 'Frozen Burritos', 'Frozen Pasta', 'Frozen Stir Fry', 'Frozen Soup', 'Frozen Appetizers', 'Frozen Desserts'
  ],
  'Bakery': [
    'White Bread', 'Whole Wheat Bread', 'Sourdough Bread', 'Bagels', 'Croissants', 'Muffins', 'Donuts', 'Cookies', 'Cakes', 'Pies',
    'Rolls', 'Baguettes', 'Pita Bread', 'Naan', 'Tortillas', 'English Muffins', 'Danish', 'Scones', 'Brownies', 'Cupcakes'
  ]
}

// Merchants with their characteristics
const merchants = [
  {
    id: 'merchant_fresh_market',
    name: 'Fresh Market',
    priceMultiplier: 1.0, // Base price
    deliveryPromise: 'Today by 6pm',
    deliveryDays: 0,
    shippingCost: 0.00,
    discountRange: [0, 10]
  },
  {
    id: 'merchant_quick_grocery',
    name: 'QuickGrocery',
    priceMultiplier: 0.85, // 15% cheaper
    deliveryPromise: 'Same day delivery',
    deliveryDays: 0,
    shippingCost: 2.99,
    discountRange: [15, 25]
  },
  {
    id: 'merchant_organic_plus',
    name: 'Organic Plus',
    priceMultiplier: 1.4, // 40% premium
    deliveryPromise: 'Tomorrow by 2pm',
    deliveryDays: 1,
    shippingCost: 0.00,
    discountRange: [0, 5]
  },
  {
    id: 'merchant_budget_mart',
    name: 'Budget Mart',
    priceMultiplier: 0.75, // 25% cheaper
    deliveryPromise: '2-3 business days',
    deliveryDays: 3,
    shippingCost: 1.99,
    discountRange: [20, 35]
  },
  {
    id: 'merchant_gourmet_foods',
    name: 'Gourmet Foods Co',
    priceMultiplier: 1.8, // 80% premium
    deliveryPromise: 'Next day delivery',
    deliveryDays: 1,
    shippingCost: 4.99,
    discountRange: [0, 10]
  }
]

// Base prices for different categories
const basePrices = {
  'Pantry Staples': { min: 2.99, max: 15.99 },
  'Dairy': { min: 3.49, max: 12.99 },
  'Eggs': { min: 2.99, max: 8.99 },
  'Vegetables': { min: 1.99, max: 6.99 },
  'Fruits': { min: 2.49, max: 8.99 },
  'Meat & Seafood': { min: 8.99, max: 29.99 },
  'Beverages': { min: 1.99, max: 12.99 },
  'Snacks': { min: 2.99, max: 9.99 },
  'Frozen Foods': { min: 3.99, max: 14.99 },
  'Bakery': { min: 2.49, max: 8.99 }
}

function generateRandomPrice(category) {
  const range = basePrices[category]
  return (Math.random() * (range.max - range.min) + range.min).toFixed(2)
}

function generateRandomStock() {
  return Math.floor(Math.random() * 150) + 10 // 10-160 items
}

function generateProductId(category, item, index) {
  const categoryPrefix = category.toLowerCase().replace(/[^a-z]/g, '').substring(0, 4)
  const itemPrefix = item.toLowerCase().replace(/[^a-z]/g, '').substring(0, 6)
  return `prod_${categoryPrefix}_${itemPrefix}_${String(index).padStart(3, '0')}`
}

function generateASIN(category, index) {
  const categoryCode = category.substring(0, 3).toUpperCase().replace(/[^A-Z]/g, 'X')
  return `B${categoryCode}${String(index).padStart(6, '0')}`
}

function generateListingId(productId, merchantId) {
  const merchantCode = merchantId.split('_')[1].substring(0, 2).toUpperCase()
  const productCode = productId.split('_')[2]
  return `listing_${productCode}_${merchantCode.toLowerCase()}`
}

// Generate products SQL
let productsSql = ''
let listingsSql = ''
let productIndex = 1

Object.entries(categories).forEach(([category, items]) => {
  items.forEach((item, itemIndex) => {
    const productId = generateProductId(category, item, productIndex)
    const asin = generateASIN(category, productIndex)
    const basePrice = generateRandomPrice(category)
    
    // Generate product
    productsSql += `('${productId}', '${asin}', '${item}', 'Premium ${item.toLowerCase()} for your kitchen', '${category}', 'Premium Brand', '1 unit', 'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=300'),\n`
    
    // Generate listings for each merchant
    merchants.forEach(merchant => {
      const listingId = generateListingId(productId, merchant.id)
      const merchantPrice = (parseFloat(basePrice) * merchant.priceMultiplier).toFixed(2)
      const originalPrice = merchant.discountRange[1] > 0 ? 
        (parseFloat(merchantPrice) / (1 - merchant.discountRange[1] / 100)).toFixed(2) : merchantPrice
      const discount = merchant.discountRange[1] > 0 ? 
        Math.floor(Math.random() * (merchant.discountRange[1] - merchant.discountRange[0]) + merchant.discountRange[0]) : 0
      const stock = generateRandomStock()
      const merchantSku = `${merchant.id.split('_')[1].toUpperCase()}-${asin}`
      
      listingsSql += `('${listingId}', '${productId}', '${merchant.id}', ${merchantPrice}, ${stock}, '${merchant.deliveryPromise}', ${merchant.deliveryDays}, '${merchantSku}', ${discount}, ${originalPrice}, ${merchant.shippingCost}),\n`
    })
    
    productIndex++
  })
})

// Remove trailing commas
productsSql = productsSql.slice(0, -2)
listingsSql = listingsSql.slice(0, -2)

// Generate complete SQL file
const completeSql = `-- Complete Product and Listing Data
-- 200 Products × 5 Merchants = 1000 combinations

-- Insert all products
INSERT INTO products (id, asin, name, description, category, brand, weight, image_url) VALUES
${productsSql};

-- Insert all product-merchant listings
INSERT INTO product_merchant_listings (id, product_id, merchant_id, price, stock_quantity, delivery_promise, delivery_days, merchant_sku, discount_percentage, original_price, shipping_cost) VALUES
${listingsSql};
`

// Write to file
fs.writeFileSync(path.join(__dirname, '../database/complete_seed_data.sql'), completeSql)

console.log(`Generated ${productIndex - 1} products with ${(productIndex - 1) * merchants.length} product-merchant combinations`)
console.log('SQL file written to: backend/database/complete_seed_data.sql')

// Generate summary report
const summary = {
  totalProducts: productIndex - 1,
  totalListings: (productIndex - 1) * merchants.length,
  categoriesCount: Object.keys(categories).length,
  merchantsCount: merchants.length,
  categories: Object.entries(categories).map(([name, items]) => ({
    name,
    itemCount: items.length
  })),
  merchants: merchants.map(m => ({
    name: m.name,
    priceStrategy: m.priceMultiplier > 1 ? 'Premium' : 'Discount',
    deliveryPromise: m.deliveryPromise
  }))
}

fs.writeFileSync(
  path.join(__dirname, '../database/generation_summary.json'), 
  JSON.stringify(summary, null, 2)
)

console.log('Generation summary written to: backend/database/generation_summary.json')