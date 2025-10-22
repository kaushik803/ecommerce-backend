// Database setup script
// Run this to initialize the complete product-merchant database

const { Database } = require('./src/database/connection')
const fs = require('fs')
const path = require('path')

async function setupDatabase() {
  console.log('🚀 Starting database setup...')
  
  const db = new Database()
  
  try {
    // Initialize database
    console.log('📊 Initializing database...')
    await db.initializeDatabase()
    
    // Read and execute schema
    console.log('🏗️  Creating tables...')
    const schemaSQL = fs.readFileSync(path.join(__dirname, 'database/schema.sql'), 'utf8')
    const schemaStatements = schemaSQL.split(';').filter(stmt => stmt.trim())
    
    for (const statement of schemaStatements) {
      if (statement.trim()) {
        await db.query(statement)
      }
    }
    
    // Read and execute seed data
    console.log('🌱 Loading basic seed data...')
    const seedSQL = fs.readFileSync(path.join(__dirname, 'database/seed_data.sql'), 'utf8')
    const seedStatements = seedSQL.split(';').filter(stmt => stmt.trim())
    
    for (const statement of seedStatements) {
      if (statement.trim()) {
        await db.query(statement)
      }
    }
    
    // Read and execute complete product data
    console.log('📦 Loading complete product catalog (280 products × 5 merchants)...')
    const completeSQL = fs.readFileSync(path.join(__dirname, 'database/complete_seed_data.sql'), 'utf8')
    const completeStatements = completeSQL.split(';').filter(stmt => stmt.trim())
    
    for (const statement of completeStatements) {
      if (statement.trim()) {
        await db.query(statement)
      }
    }
    
    // Verify setup
    console.log('✅ Verifying setup...')
    const productCount = await db.query('SELECT COUNT(*) as count FROM products')
    const merchantCount = await db.query('SELECT COUNT(*) as count FROM merchants')
    const listingCount = await db.query('SELECT COUNT(*) as count FROM product_merchant_listings')
    const categoryCount = await db.query('SELECT COUNT(*) as count FROM product_categories')
    
    console.log(`
🎉 Database setup complete!

📊 Summary:
   • Products: ${productCount[0].count}
   • Merchants: ${merchantCount[0].count}
   • Product-Merchant Listings: ${listingCount[0].count}
   • Categories: ${categoryCount[0].count}

🔗 The system is now ready and extensible:
   • Add new products → Automatically available on website
   • Add new merchants → Automatically integrated
   • Add new product-merchant combinations → Instantly reflected
   
🌐 API endpoints available:
   • GET /api/products - All product listings
   • GET /api/products/categories - All categories
   • GET /api/products/category/:category - Products by category
   • POST /api/products/listings - Add new combinations

📝 Next steps:
   1. Start the backend server: npm run dev
   2. The frontend will automatically show all products
   3. Add new data to see instant updates
    `)
    
  } catch (error) {
    console.error('❌ Database setup failed:', error)
    process.exit(1)
  } finally {
    await db.disconnect()
  }
}

// Run setup if called directly
if (require.main === module) {
  setupDatabase()
}

module.exports = { setupDatabase }