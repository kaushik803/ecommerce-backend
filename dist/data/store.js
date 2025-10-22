"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.productCatalog = exports.sharedPantries = exports.pantryAlerts = exports.consumptionLogs = exports.pantryItems = exports.pantryCategories = exports.orders = exports.carts = exports.products = exports.merchants = exports.users = void 0;
// In-memory data store (replace with database in production)
exports.users = [];
// Create 5 merchants
exports.merchants = [
    {
        id: '1',
        name: 'TechHub Electronics',
        description: 'Premium electronics and gadgets store with latest technology',
        email: 'contact@techhub.com',
        phone: '+1-555-0101',
        address: {
            street: '123 Tech Street',
            city: 'San Francisco',
            state: 'CA',
            zipCode: '94105',
            country: 'US'
        },
        rating: 4.8,
        totalProducts: 0,
        deliveryFee: 9.99,
        deliveryTime: '1-2 business days',
        createdAt: new Date()
    },
    {
        id: '2',
        name: 'SportZone Pro',
        description: 'Professional sports equipment and fitness gear',
        email: 'info@sportzone.com',
        phone: '+1-555-0202',
        address: {
            street: '456 Athletic Ave',
            city: 'Denver',
            state: 'CO',
            zipCode: '80202',
            country: 'US'
        },
        rating: 4.6,
        totalProducts: 0,
        deliveryFee: 7.99,
        deliveryTime: '2-3 business days',
        createdAt: new Date()
    },
    {
        id: '3',
        name: 'Fashion Forward',
        description: 'Trendy clothing and accessories for modern lifestyle',
        email: 'hello@fashionforward.com',
        phone: '+1-555-0303',
        address: {
            street: '789 Style Boulevard',
            city: 'New York',
            state: 'NY',
            zipCode: '10001',
            country: 'US'
        },
        rating: 4.7,
        totalProducts: 0,
        deliveryFee: 12.99,
        deliveryTime: '1-2 business days',
        createdAt: new Date()
    },
    {
        id: '4',
        name: 'HomeComfort Living',
        description: 'Quality home goods and furniture for comfortable living',
        email: 'support@homecomfort.com',
        phone: '+1-555-0404',
        address: {
            street: '321 Comfort Lane',
            city: 'Austin',
            state: 'TX',
            zipCode: '73301',
            country: 'US'
        },
        rating: 4.5,
        totalProducts: 0,
        deliveryFee: 5.99,
        deliveryTime: '3-5 business days',
        createdAt: new Date()
    },
    {
        id: '5',
        name: 'Universal Marketplace',
        description: 'Multi-category marketplace with diverse product selection',
        email: 'contact@universalmp.com',
        phone: '+1-555-0505',
        address: {
            street: '654 Market Plaza',
            city: 'Seattle',
            state: 'WA',
            zipCode: '98101',
            country: 'US'
        },
        rating: 4.4,
        totalProducts: 0,
        deliveryFee: 0, // Free shipping
        deliveryTime: '5-7 business days',
        createdAt: new Date()
    }
];
// Generate 200 products distributed across 5 merchants (40 products each)
const generateProducts = () => {
    const products = [];
    const productTemplates = {
        Electronics: [
            { name: 'Wireless Headphones', desc: 'High-quality wireless headphones with noise cancellation', basePrice: 199.99, image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500' },
            { name: 'Smart Watch', desc: 'Feature-rich smartwatch with health tracking', basePrice: 299.99, image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500' },
            { name: 'iPhone 15 Pro', desc: 'Latest iPhone with titanium design and A17 Pro chip', basePrice: 999.99, image: 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=500' },
            { name: 'MacBook Air M2', desc: 'Powerful laptop with M2 chip and all-day battery life', basePrice: 1199.99, image: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=500' },
            { name: 'iPad Pro 12.9"', desc: 'Professional tablet with M2 chip and Liquid Retina display', basePrice: 1099.99, image: 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=500' },
            { name: '4K Gaming Monitor', desc: '27-inch 4K monitor with 144Hz refresh rate', basePrice: 449.99, image: 'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=500' },
            { name: 'Mechanical Keyboard', desc: 'RGB mechanical keyboard with Cherry MX switches', basePrice: 149.99, image: 'https://images.unsplash.com/photo-1541140532154-b024d705b90a?w=500' },
            { name: 'Gaming Mouse', desc: 'High-precision gaming mouse with customizable buttons', basePrice: 79.99, image: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=500' },
            { name: 'Bluetooth Speaker', desc: 'Portable waterproof speaker with 360-degree sound', basePrice: 89.99, image: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=500' },
            { name: 'Wireless Earbuds', desc: 'True wireless earbuds with active noise cancellation', basePrice: 179.99, image: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=500' }
        ],
        Sports: [
            { name: 'Running Shoes', desc: 'Comfortable running shoes for all terrains', basePrice: 129.99, image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500' },
            { name: 'Yoga Mat', desc: 'Non-slip yoga mat with extra cushioning', basePrice: 39.99, image: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=500' },
            { name: 'Dumbbell Set', desc: 'Adjustable dumbbell set for home workouts', basePrice: 299.99, image: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=500' },
            { name: 'Basketball', desc: 'Official size basketball for indoor and outdoor play', basePrice: 29.99, image: 'https://images.unsplash.com/photo-1546519638-68e109498ffc?w=500' },
            { name: 'Tennis Racket', desc: 'Professional tennis racket with carbon fiber frame', basePrice: 199.99, image: 'https://images.unsplash.com/photo-1551698618-1dfe5d97d256?w=500' },
            { name: 'Fitness Tracker', desc: 'Advanced fitness tracker with heart rate monitoring', basePrice: 149.99, image: 'https://images.unsplash.com/photo-1575311373937-040b8e1fd5b6?w=500' },
            { name: 'Resistance Bands', desc: 'Set of resistance bands for strength training', basePrice: 24.99, image: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=500' },
            { name: 'Soccer Ball', desc: 'FIFA approved soccer ball for professional play', basePrice: 34.99, image: 'https://images.unsplash.com/photo-1614632537190-23e4b21577de?w=500' },
            { name: 'Cycling Helmet', desc: 'Lightweight cycling helmet with ventilation', basePrice: 79.99, image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=500' },
            { name: 'Water Bottle', desc: 'Insulated stainless steel water bottle', basePrice: 19.99, image: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=500' }
        ],
        Clothing: [
            { name: 'Cotton T-Shirt', desc: 'Comfortable 100% cotton t-shirt in various colors', basePrice: 19.99, image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500' },
            { name: 'Denim Jeans', desc: 'Classic fit denim jeans with stretch comfort', basePrice: 79.99, image: 'https://images.unsplash.com/photo-1542272604-787c3835535d?w=500' },
            { name: 'Hoodie', desc: 'Cozy fleece hoodie with kangaroo pocket', basePrice: 49.99, image: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=500' },
            { name: 'Dress Shirt', desc: 'Professional dress shirt for business occasions', basePrice: 59.99, image: 'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=500' },
            { name: 'Summer Dress', desc: 'Flowy summer dress perfect for warm weather', basePrice: 69.99, image: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=500' },
            { name: 'Leather Jacket', desc: 'Genuine leather jacket with classic styling', basePrice: 299.99, image: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=500' },
            { name: 'Sneakers', desc: 'Casual sneakers for everyday wear', basePrice: 89.99, image: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?w=500' },
            { name: 'Winter Coat', desc: 'Warm winter coat with down insulation', basePrice: 199.99, image: 'https://images.unsplash.com/photo-1544966503-7cc5ac882d5f?w=500' },
            { name: 'Baseball Cap', desc: 'Adjustable baseball cap with embroidered logo', basePrice: 24.99, image: 'https://images.unsplash.com/photo-1588850561407-ed78c282e89b?w=500' },
            { name: 'Scarf', desc: 'Soft wool scarf for cold weather', basePrice: 34.99, image: 'https://images.unsplash.com/photo-1601924994987-69e26d50dc26?w=500' }
        ],
        Home: [
            { name: 'Coffee Maker', desc: 'Programmable coffee maker with thermal carafe', basePrice: 129.99, image: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=500' },
            { name: 'Throw Pillow', desc: 'Decorative throw pillow with removable cover', basePrice: 29.99, image: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=500' },
            { name: 'Table Lamp', desc: 'Modern table lamp with LED bulb included', basePrice: 79.99, image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=500' },
            { name: 'Area Rug', desc: 'Soft area rug for living room or bedroom', basePrice: 149.99, image: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=500' },
            { name: 'Kitchen Knife Set', desc: 'Professional kitchen knife set with wooden block', basePrice: 199.99, image: 'https://images.unsplash.com/photo-1594736797933-d0401ba2fe65?w=500' },
            { name: 'Vacuum Cleaner', desc: 'Cordless vacuum cleaner with multiple attachments', basePrice: 299.99, image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=500' },
            { name: 'Bed Sheets Set', desc: 'Luxury cotton bed sheets set with pillowcases', basePrice: 89.99, image: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=500' },
            { name: 'Wall Art', desc: 'Framed wall art print for home decoration', basePrice: 49.99, image: 'https://images.unsplash.com/photo-1513475382585-d06e58bcb0e0?w=500' },
            { name: 'Candle Set', desc: 'Scented candle set with various fragrances', basePrice: 39.99, image: 'https://images.unsplash.com/photo-1602874801006-e26d405c9c0f?w=500' },
            { name: 'Plant Pot', desc: 'Ceramic plant pot with drainage holes', basePrice: 24.99, image: 'https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=500' }
        ]
    };
    let id = 1;
    const categories = Object.keys(productTemplates);
    // Distribute products across merchants (40 products per merchant)
    exports.merchants.forEach((merchant, merchantIndex) => {
        let merchantProductCount = 0;
        // Each merchant gets products from all categories
        categories.forEach(category => {
            const templates = productTemplates[category];
            const productsPerCategoryPerMerchant = 10; // 10 products per category per merchant
            for (let i = 0; i < productsPerCategoryPerMerchant; i++) {
                const template = templates[i % templates.length];
                const variation = Math.floor(i / templates.length) + 1;
                const priceVariation = 1 + (Math.random() * 0.4 - 0.2); // ±20% price variation
                // Add merchant-specific pricing strategy
                let merchantPriceMultiplier = 1;
                switch (merchant.name) {
                    case 'TechHub Electronics':
                        merchantPriceMultiplier = 1.1; // Premium pricing
                        break;
                    case 'SportZone Pro':
                        merchantPriceMultiplier = 1.05; // Slightly higher for quality
                        break;
                    case 'Fashion Forward':
                        merchantPriceMultiplier = 1.15; // Fashion premium
                        break;
                    case 'HomeComfort Living':
                        merchantPriceMultiplier = 0.95; // Competitive pricing
                        break;
                    case 'Universal Marketplace':
                        merchantPriceMultiplier = 0.9; // Discount marketplace
                        break;
                }
                products.push({
                    id: id.toString(),
                    name: variation > 1 ? `${template.name} ${variation}` : template.name,
                    description: template.desc,
                    price: Math.round(template.basePrice * priceVariation * merchantPriceMultiplier * 100) / 100,
                    imageUrl: template.image,
                    category: category,
                    stock: Math.floor(Math.random() * 100) + 10,
                    merchantId: merchant.id,
                    merchantName: merchant.name,
                    createdAt: new Date()
                });
                id++;
                merchantProductCount++;
            }
        });
        // Update merchant's total product count
        merchant.totalProducts = merchantProductCount;
    });
    console.log(`✅ Generated ${products.length} products across ${exports.merchants.length} merchants`);
    exports.merchants.forEach(merchant => {
        console.log(`   ${merchant.name}: ${merchant.totalProducts} products`);
    });
    return products;
};
exports.products = generateProducts();
exports.carts = [];
exports.orders = [];
exports.pantryCategories = [
    { id: '1', name: 'Fruits & Vegetables', icon: '🥕', color: '#10B981' },
    { id: '2', name: 'Dairy & Eggs', icon: '🥛', color: '#3B82F6' },
    { id: '3', name: 'Meat & Seafood', icon: '🥩', color: '#EF4444' },
    { id: '4', name: 'Grains & Cereals', icon: '🌾', color: '#F59E0B' },
    { id: '5', name: 'Pantry Staples', icon: '🥫', color: '#8B5CF6' },
    { id: '6', name: 'Beverages', icon: '🥤', color: '#06B6D4' },
    { id: '7', name: 'Snacks', icon: '🍿', color: '#F97316' },
    { id: '8', name: 'Frozen Foods', icon: '🧊', color: '#6366F1' },
    { id: '9', name: 'Condiments & Sauces', icon: '🍯', color: '#84CC16' },
    { id: '10', name: 'Baking & Cooking', icon: '🧄', color: '#A855F7' }
];
exports.pantryItems = [];
exports.consumptionLogs = [];
exports.pantryAlerts = [];
exports.sharedPantries = [];
// Product catalog for search and add functionality
exports.productCatalog = [
    // Fruits & Vegetables
    { id: '1', name: 'Bananas', brand: 'Fresh', category: 'Fruits & Vegetables', commonUnits: ['pieces', 'kg'], averageShelfLife: 7, imageUrl: 'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=200' },
    { id: '2', name: 'Apples', brand: 'Fresh', category: 'Fruits & Vegetables', commonUnits: ['pieces', 'kg'], averageShelfLife: 14, imageUrl: 'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?w=200' },
    { id: '3', name: 'Carrots', brand: 'Fresh', category: 'Fruits & Vegetables', commonUnits: ['pieces', 'kg'], averageShelfLife: 21, imageUrl: 'https://images.unsplash.com/photo-1445282768818-728615cc910a?w=200' },
    { id: '4', name: 'Onions', brand: 'Fresh', category: 'Fruits & Vegetables', commonUnits: ['pieces', 'kg'], averageShelfLife: 30, imageUrl: 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=200' },
    // Dairy & Eggs
    { id: '5', name: 'Milk', brand: 'Organic Valley', category: 'Dairy & Eggs', commonUnits: ['liters', 'ml'], averageShelfLife: 7, imageUrl: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=200' },
    { id: '6', name: 'Eggs', brand: 'Farm Fresh', category: 'Dairy & Eggs', commonUnits: ['pieces', 'dozen'], averageShelfLife: 21, imageUrl: 'https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f?w=200' },
    { id: '7', name: 'Cheese', brand: 'Kraft', category: 'Dairy & Eggs', commonUnits: ['grams', 'pieces'], averageShelfLife: 14, imageUrl: 'https://images.unsplash.com/photo-1486297678162-eb2a19b0a32d?w=200' },
    // Meat & Seafood
    { id: '8', name: 'Chicken Breast', brand: 'Fresh', category: 'Meat & Seafood', commonUnits: ['kg', 'pieces'], averageShelfLife: 3, imageUrl: 'https://images.unsplash.com/photo-1604503468506-a8da13d82791?w=200' },
    { id: '9', name: 'Ground Beef', brand: 'Fresh', category: 'Meat & Seafood', commonUnits: ['kg', 'grams'], averageShelfLife: 2, imageUrl: 'https://images.unsplash.com/photo-1588347818133-38c4106ca7b4?w=200' },
    // Grains & Cereals
    { id: '10', name: 'Rice', brand: 'Uncle Ben\'s', category: 'Grains & Cereals', commonUnits: ['kg', 'grams'], averageShelfLife: 365, imageUrl: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=200' },
    { id: '11', name: 'Pasta', brand: 'Barilla', category: 'Grains & Cereals', commonUnits: ['grams', 'pieces'], averageShelfLife: 730, imageUrl: 'https://images.unsplash.com/photo-1551892374-ecf8754cf8b0?w=200' },
    { id: '12', name: 'Bread', brand: 'Wonder', category: 'Grains & Cereals', commonUnits: ['pieces', 'loaves'], averageShelfLife: 5, imageUrl: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=200' },
    // Pantry Staples
    { id: '13', name: 'Olive Oil', brand: 'Extra Virgin', category: 'Pantry Staples', commonUnits: ['ml', 'liters'], averageShelfLife: 730, imageUrl: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=200' },
    { id: '14', name: 'Salt', brand: 'Morton', category: 'Pantry Staples', commonUnits: ['grams', 'kg'], averageShelfLife: 1825, imageUrl: 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=200' },
    { id: '15', name: 'Sugar', brand: 'Domino', category: 'Pantry Staples', commonUnits: ['grams', 'kg'], averageShelfLife: 730, imageUrl: 'https://images.unsplash.com/photo-1559181567-c3190ca9959b?w=200' },
    // Beverages
    { id: '16', name: 'Orange Juice', brand: 'Tropicana', category: 'Beverages', commonUnits: ['ml', 'liters'], averageShelfLife: 7, imageUrl: 'https://images.unsplash.com/photo-1621506289937-a8e4df240d0b?w=200' },
    { id: '17', name: 'Coffee', brand: 'Starbucks', category: 'Beverages', commonUnits: ['grams', 'kg'], averageShelfLife: 365, imageUrl: 'https://images.unsplash.com/photo-1447933601403-0c6688de566e?w=200' },
    // Snacks
    { id: '18', name: 'Potato Chips', brand: 'Lay\'s', category: 'Snacks', commonUnits: ['grams', 'pieces'], averageShelfLife: 60, imageUrl: 'https://images.unsplash.com/photo-1566478989037-eec170784d0b?w=200' },
    { id: '19', name: 'Cookies', brand: 'Oreo', category: 'Snacks', commonUnits: ['pieces', 'grams'], averageShelfLife: 90, imageUrl: 'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?w=200' },
    // Frozen Foods
    { id: '20', name: 'Frozen Pizza', brand: 'DiGiorno', category: 'Frozen Foods', commonUnits: ['pieces'], averageShelfLife: 180, imageUrl: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=200' }
];
