// SQLite Database Setup - No MySQL installation required
const sqlite3 = require('sqlite3').verbose()
const fs = require('fs')
const path = require('path')

class SQLiteDatabase {
  constructor(dbPath = './ecommerce.db') {
    this.db = new sqlite3.Database(dbPath)
  }

  async query(sql, params = []) {
    return new Promise((resolve, reject) => {
      this.db.all(sql, params, (err, rows) => {
        if (err) reject(err)
        else resolve(rows)
      })
    })
  }

  async run(sql, params = []) {
    return new Promise((resolve, reject) => {
      this.db.run(sql, params, function(err) {
        if (err) reject(err)
        else resolve({ id: this.lastID, changes: this.changes })
      })
    })
  }

  close() {
    this.db.close()
  }
}

async function setupSQLiteDatabase() {
  console.log('🚀 Setting up SQLite database...')
  
  const db = new SQLiteDatabase()
  
  try {
    // Create tables (SQLite compatible schema)
    console.log('🏗️  Creating tables...')
    
    await db.run(`
      CREATE TABLE IF NOT EXISTS products (
        id TEXT PRIMARY KEY,
        asin TEXT UNIQUE NOT NULL,
        name TEXT NOT NULL,
        description TEXT,
        category TEXT NOT NULL,
        brand TEXT,
        weight TEXT,
        image_url TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `)

    await db.run(`
      CREATE TABLE IF NOT EXISTS merchants (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        description TEXT,
        rating REAL DEFAULT 0.0,
        total_reviews INTEGER DEFAULT 0,
        location TEXT,
        contact_email TEXT,
        is_active BOOLEAN DEFAULT 1,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `)

    await db.run(`
      CREATE TABLE IF NOT EXISTS product_merchant_listings (
        id TEXT PRIMARY KEY,
        product_id TEXT NOT NULL,
        merchant_id TEXT NOT NULL,
        price REAL NOT NULL,
        stock_quantity INTEGER DEFAULT 0,
        delivery_promise TEXT,
        delivery_days INTEGER DEFAULT 1,
        merchant_sku TEXT,
        is_available BOOLEAN DEFAULT 1,
        discount_percentage REAL DEFAULT 0.0,
        original_price REAL,
        shipping_cost REAL DEFAULT 0.0,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (product_id) REFERENCES products(id),
        FOREIGN KEY (merchant_id) REFERENCES merchants(id)
      )
    `)

    // Insert sample merchants
    console.log('👥 Adding merchants...')
    const merchants = [
      ['merchant_fresh_market', 'Fresh Market', 'Premium fresh groceries', 4.8, 2547, 'Downtown District', 'orders@freshmarket.com'],
      ['merchant_quick_grocery', 'QuickGrocery', 'Fast delivery grocery service', 4.5, 1823, 'City Center', 'support@quickgrocery.com'],
      ['merchant_organic_plus', 'Organic Plus', 'Certified organic foods', 4.9, 3201, 'Green Valley', 'hello@organicplus.com'],
      ['merchant_budget_mart', 'Budget Mart', 'Affordable groceries', 4.2, 987, 'Suburban Plaza', 'info@budgetmart.com'],
      ['merchant_gourmet_foods', 'Gourmet Foods Co', 'Premium specialty foods', 4.7, 1456, 'Uptown Square', 'orders@gourmetfoods.com']
    ]

    for (const merchant of merchants) {
      await db.run(`
        INSERT OR REPLACE INTO merchants (id, name, description, rating, total_reviews, location, contact_email)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `, merchant)
    }

    // Insert sample products
    console.log('📦 Adding sample products...')
    const sampleProducts = [
      ['prod_rice_001', 'B001RICE01', 'Jasmine Rice', 'Premium long-grain jasmine rice', 'Pantry Staples', 'Golden Harvest', '5 lbs', 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=300'],
      ['prod_pasta_001', 'B001PASTA1', 'Spaghetti Pasta', 'Traditional Italian spaghetti', 'Pantry Staples', 'Bella Italia', '1 lb', 'https://images.unsplash.com/photo-1551892374-ecf8754cf8b0?w=300'],
      ['prod_milk_001', 'B002MILK01', 'Whole Milk', 'Fresh whole milk', 'Dairy', 'Farm Fresh', '1 gallon', 'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=300'],
      ['prod_eggs_001', 'B003EGGS01', 'Large Eggs', 'Grade A large eggs', 'Eggs', 'Farm Fresh', '12 count', 'https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f?w=300'],
      ['prod_bananas_001', 'B004BANA01', 'Organic Bananas', 'Fresh organic bananas', 'Fruits', 'Nature\'s Best', '2 lbs', 'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=300']
    ]

    for (const product of sampleProducts) {
      await db.run(`
        INSERT OR REPLACE INTO products (id, asin, name, description, category, brand, weight, image_url)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `, product)
    }

    // Create product-merchant listings
    console.log('🔗 Creating product-merchant combinations...')
    const products = await db.query('SELECT id FROM products')
    const merchantsList = await db.query('SELECT id FROM merchants')

    let listingCount = 0
    for (const product of products) {
      for (const merchant of merchantsList) {
        const basePrice = Math.random() * 10 + 2 // $2-12
        const stock = Math.floor(Math.random() * 100) + 10 // 10-110
        const listingId = `listing_${product.id.split('_')[2]}_${merchant.id.split('_')[1]}`
        
        await db.run(`
          INSERT OR REPLACE INTO product_merchant_listings 
          (id, product_id, merchant_id, price, stock_quantity, delivery_promise, delivery_days, merchant_sku, original_price)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `, [
          listingId,
          product.id,
          merchant.id,
          basePrice.toFixed(2),
          stock,
          'Today by 6pm',
          0,
          `${merchant.id.toUpperCase()}-${product.id.split('_')[2]}`,
          basePrice.toFixed(2)
        ])
        listingCount++
      }
    }

    // Verify setup
    const productCount = await db.query('SELECT COUNT(*) as count FROM products')
    const merchantCount = await db.query('SELECT COUNT(*) as count FROM merchants')
    const listingCountResult = await db.query('SELECT COUNT(*) as count FROM product_merchant_listings')

    console.log(`
✅ SQLite Database Setup Complete!

📊 Current Data:
   • Products: ${productCount[0].count}
   • Merchants: ${merchantCount[0].count}  
   • Product-Merchant Listings: ${listingCountResult[0].count}

📁 Database File: ./ecommerce.db

🔧 To add more data, use the helper functions below or directly edit the database.
    `)

    return db
  } catch (error) {
    console.error('❌ Setup failed:', error)
    throw error
  }
}

// Helper functions to add data
async function addProduct(db, productData) {
  const { id, asin, name, description, category, brand, weight, imageUrl } = productData
  
  await db.run(`
    INSERT INTO products (id, asin, name, description, category, brand, weight, image_url)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `, [id, asin, name, description, category, brand, weight, imageUrl])
  
  console.log(`✅ Added product: ${name}`)
}

async function addMerchant(db, merchantData) {
  const { id, name, description, rating, location, email } = merchantData
  
  await db.run(`
    INSERT INTO merchants (id, name, description, rating, total_reviews, location, contact_email)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `, [id, name, description, rating, 0, location, email])
  
  console.log(`✅ Added merchant: ${name}`)
}

async function addProductMerchantListing(db, listingData) {
  const { productId, merchantId, price, stock, deliveryPromise, deliveryDays, merchantSku } = listingData
  const listingId = `listing_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`
  
  await db.run(`
    INSERT INTO product_merchant_listings 
    (id, product_id, merchant_id, price, stock_quantity, delivery_promise, delivery_days, merchant_sku, original_price)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `, [listingId, productId, merchantId, price, stock, deliveryPromise, deliveryDays, merchantSku, price])
  
  console.log(`✅ Added listing: ${productId} → ${merchantId} at $${price}`)
}

// Export functions
module.exports = {
  setupSQLiteDatabase,
  addProduct,
  addMerchant,
  addProductMerchantListing,
  SQLiteDatabase
}

// Run setup if called directly
if (require.main === module) {
  setupSQLiteDatabase().then(db => {
    console.log('🎉 Database ready! You can now add more products and merchants.')
    db.close()
  }).catch(console.error)
}