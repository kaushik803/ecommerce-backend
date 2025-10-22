// Easy interface to add products and merchants to your database
const { SQLiteDatabase, addProduct, addMerchant, addProductMerchantListing } = require('./database/sqlite_setup')

async function main() {
  const db = new SQLiteDatabase('./ecommerce.db')
  
  console.log('🛒 Product & Merchant Management System')
  console.log('=====================================\n')

  try {
    // Example: Add a new product
    console.log('📦 Adding new products...')
    
    await addProduct(db, {
      id: 'prod_coffee_001',
      asin: 'B005COFFEE',
      name: 'Premium Coffee Beans',
      description: 'Single-origin arabica coffee beans',
      category: 'Beverages',
      brand: 'Coffee Masters',
      weight: '12 oz',
      imageUrl: 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=300'
    })

    await addProduct(db, {
      id: 'prod_bread_001',
      asin: 'B006BREAD1',
      name: 'Sourdough Bread',
      description: 'Artisan sourdough bread',
      category: 'Bakery',
      brand: 'Local Bakery',
      weight: '1 loaf',
      imageUrl: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=300'
    })

    // Example: Add a new merchant
    console.log('\n👥 Adding new merchants...')
    
    await addMerchant(db, {
      id: 'merchant_express_delivery',
      name: 'Express Delivery Co',
      description: 'Ultra-fast same-hour delivery',
      rating: 4.6,
      location: 'Metro Area',
      email: 'orders@expressdelivery.com'
    })

    await addMerchant(db, {
      id: 'merchant_local_farm',
      name: 'Local Farm Market',
      description: 'Farm-to-table fresh produce',
      rating: 4.9,
      location: 'Countryside',
      email: 'hello@localfarm.com'
    })

    // Example: Add product-merchant combinations
    console.log('\n🔗 Creating product-merchant combinations...')
    
    // Coffee available from multiple merchants
    await addProductMerchantListing(db, {
      productId: 'prod_coffee_001',
      merchantId: 'merchant_fresh_market',
      price: 12.99,
      stock: 50,
      deliveryPromise: 'Today by 6pm',
      deliveryDays: 0,
      merchantSku: 'FM-COFFEE-001'
    })

    await addProductMerchantListing(db, {
      productId: 'prod_coffee_001',
      merchantId: 'merchant_express_delivery',
      price: 14.99,
      stock: 30,
      deliveryPromise: 'Within 2 hours',
      deliveryDays: 0,
      merchantSku: 'ED-COFFEE-001'
    })

    // Bread from local merchants
    await addProductMerchantListing(db, {
      productId: 'prod_bread_001',
      merchantId: 'merchant_local_farm',
      price: 5.99,
      stock: 25,
      deliveryPromise: 'Same day delivery',
      deliveryDays: 0,
      merchantSku: 'LF-BREAD-001'
    })

    // Show current data
    console.log('\n📊 Current Database Contents:')
    
    const products = await db.query('SELECT COUNT(*) as count FROM products')
    const merchants = await db.query('SELECT COUNT(*) as count FROM merchants')
    const listings = await db.query('SELECT COUNT(*) as count FROM product_merchant_listings')
    
    console.log(`   • Products: ${products[0].count}`)
    console.log(`   • Merchants: ${merchants[0].count}`)
    console.log(`   • Product-Merchant Combinations: ${listings[0].count}`)

    // Show sample data
    console.log('\n🔍 Sample Products:')
    const sampleProducts = await db.query(`
      SELECT p.name, p.category, COUNT(pml.id) as merchant_count
      FROM products p
      LEFT JOIN product_merchant_listings pml ON p.id = pml.product_id
      GROUP BY p.id
      LIMIT 5
    `)
    
    sampleProducts.forEach(product => {
      console.log(`   • ${product.name} (${product.category}) - Available from ${product.merchant_count} merchants`)
    })

    console.log('\n🏪 Sample Merchants:')
    const sampleMerchants = await db.query(`
      SELECT m.name, m.rating, COUNT(pml.id) as product_count
      FROM merchants m
      LEFT JOIN product_merchant_listings pml ON m.id = pml.merchant_id
      GROUP BY m.id
      LIMIT 5
    `)
    
    sampleMerchants.forEach(merchant => {
      console.log(`   • ${merchant.name} (${merchant.rating}⭐) - ${merchant.product_count} products`)
    })

    console.log('\n✅ Data added successfully!')
    console.log('\n💡 To add more data:')
    console.log('   1. Edit this file (add_data.js) with your products/merchants')
    console.log('   2. Run: node add_data.js')
    console.log('   3. Or use a database browser to edit ecommerce.db directly')
    console.log('\n🌐 The website will automatically show new data!')

  } catch (error) {
    console.error('❌ Error:', error)
  } finally {
    db.close()
  }
}

// Template functions for easy copying
function createProductTemplate() {
  return {
    id: 'prod_YOUR_PRODUCT_ID',
    asin: 'B007YOURASIN',
    name: 'Your Product Name',
    description: 'Product description',
    category: 'Pantry Staples', // or Dairy, Eggs, Vegetables, Fruits, etc.
    brand: 'Your Brand',
    weight: '1 unit',
    imageUrl: 'https://images.unsplash.com/photo-YOUR-IMAGE?w=300'
  }
}

function createMerchantTemplate() {
  return {
    id: 'merchant_your_merchant_id',
    name: 'Your Merchant Name',
    description: 'Merchant description',
    rating: 4.5,
    location: 'Your Location',
    email: 'contact@yourmerchant.com'
  }
}

function createListingTemplate() {
  return {
    productId: 'prod_YOUR_PRODUCT_ID',
    merchantId: 'merchant_your_merchant_id',
    price: 9.99,
    stock: 50,
    deliveryPromise: 'Today by 6pm',
    deliveryDays: 0,
    merchantSku: 'YOUR-SKU-001'
  }
}

if (require.main === module) {
  main()
}