// Import Swagath Complete Catalog into Database
// Processes CSV file and matches with downloaded images

const fs = require('fs')
const path = require('path')
const csv = require('csv-parser')
const { SQLiteDatabase } = require('./database/sqlite_setup')

// Configuration
const CSV_FILE = '/Users/kaushikb/Documents/Test project/Product details/swagath_complete_catalog_20251021_230315.csv'
const IMAGES_DIR = '/Users/kaushikb/Documents/Test project/Product details/Swagath'
const BATCH_SIZE = 100 // Process in batches to avoid memory issues

class SwagathImporter {
  constructor() {
    this.db = new SQLiteDatabase('./ecommerce.db')
    this.processedCount = 0
    this.errorCount = 0
    this.imageMap = new Map()
    this.categoryMap = new Map()
  }

  // Create image filename mapping
  async buildImageMap() {
    console.log('📸 Building image mapping...')
    
    try {
      const imageFiles = fs.readdirSync(IMAGES_DIR)
      
      for (const imageFile of imageFiles) {
        // Extract product info from filename
        // Format: Category_ID_Product_Name.jpg
        const parts = imageFile.split('_')
        if (parts.length >= 3) {
          const category = parts[0]
          const id = parts[1]
          const productName = parts.slice(2).join('_').replace('.jpg', '').replace('.png', '')
          
          // Create multiple mapping keys for flexible matching
          const keys = [
            productName.toLowerCase().replace(/[^a-z0-9]/g, ''),
            `${category}_${id}`.toLowerCase(),
            imageFile.replace(/\.(jpg|png)$/i, '').toLowerCase()
          ]
          
          keys.forEach(key => {
            this.imageMap.set(key, path.join(IMAGES_DIR, imageFile))
          })
        }
      }
      
      console.log(`✅ Mapped ${this.imageMap.size} image variations from ${imageFiles.length} files`)
    } catch (error) {
      console.error('❌ Error building image map:', error.message)
    }
  }

  // Normalize category names
  normalizeCategory(category) {
    const categoryMappings = {
      'Fruits & Vegetables': 'Vegetables',
      'Fruits and Vegetables': 'Vegetables', 
      'Dairy & Eggs': 'Dairy',
      'Dairy and Eggs': 'Dairy',
      'Meat & Seafood': 'Meat & Seafood',
      'Meat and Seafood': 'Meat & Seafood',
      'Pantry Staples': 'Pantry Staples',
      'Pantry': 'Pantry Staples',
      'Beverages': 'Beverages',
      'Snacks': 'Snacks',
      'Frozen Foods': 'Frozen Foods',
      'Frozen': 'Frozen Foods',
      'Bakery': 'Bakery',
      'Bread & Bakery': 'Bakery'
    }
    
    return categoryMappings[category] || 'Pantry Staples'
  }

  // Find matching image for product
  findProductImage(product) {
    const searchKeys = [
      product.title.toLowerCase().replace(/[^a-z0-9]/g, ''),
      product.title.toLowerCase().replace(/\s+/g, '_'),
      product.title.toLowerCase().replace(/[^a-z0-9\s]/g, '').replace(/\s+/g, '_')
    ]
    
    for (const key of searchKeys) {
      if (this.imageMap.has(key)) {
        return this.imageMap.get(key)
      }
    }
    
    // Try partial matches
    for (const [mapKey, imagePath] of this.imageMap.entries()) {
      const productWords = product.title.toLowerCase().split(/\s+/)
      const matchCount = productWords.filter(word => 
        word.length > 2 && mapKey.includes(word.replace(/[^a-z0-9]/g, ''))
      ).length
      
      if (matchCount >= 2) {
        return imagePath
      }
    }
    
    return null
  }

  // Generate unique IDs
  generateProductId(title, index) {
    const cleanTitle = title.toLowerCase()
      .replace(/[^a-z0-9\s]/g, '')
      .replace(/\s+/g, '_')
      .substring(0, 20)
    return `prod_swagath_${cleanTitle}_${String(index).padStart(4, '0')}`
  }

  generateASIN(index) {
    return `SW${String(index).padStart(8, '0')}`
  }

  // Parse price from string
  parsePrice(priceStr) {
    if (!priceStr) return 0
    const match = priceStr.match(/\$?(\d+\.?\d*)/)
    return match ? parseFloat(match[1]) : 0
  }

  // Add Swagath as a merchant if not exists
  async ensureSwagathMerchant() {
    try {
      const existing = await this.db.query('SELECT id FROM merchants WHERE id = ?', ['merchant_swagath'])
      
      if (existing.length === 0) {
        await this.db.run(`
          INSERT INTO merchants (id, name, description, rating, total_reviews, location, contact_email, is_active)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `, [
          'merchant_swagath',
          'Swagath Grocery & Restaurant',
          'Authentic Indian grocery and fresh produce',
          4.8,
          1250,
          'Indian Grocery Store',
          'orders@swagathgrocery.com',
          1
        ])
        console.log('✅ Added Swagath as merchant')
      }
    } catch (error) {
      console.error('❌ Error adding Swagath merchant:', error.message)
    }
  }

  // Process CSV and import products
  async importProducts() {
    console.log('📦 Starting product import...')
    
    const products = []
    let lineNumber = 0
    
    return new Promise((resolve, reject) => {
      fs.createReadStream(CSV_FILE)
        .pipe(csv())
        .on('data', (row) => {
          lineNumber++
          
          // Skip header or invalid rows
          if (!row.title || !row.price) return
          
          const product = {
            lineNumber,
            title: row.title.trim(),
            price: this.parsePrice(row.price),
            unit: row.Unit || row.unit || 'each',
            imageUrl: row.image || '',
            category: this.normalizeCategory(row.category || 'Pantry Staples')
          }
          
          products.push(product)
        })
        .on('end', async () => {
          console.log(`📊 Parsed ${products.length} products from CSV`)
          await this.processBatches(products)
          resolve()
        })
        .on('error', reject)
    })
  }

  // Process products in batches
  async processBatches(products) {
    const totalBatches = Math.ceil(products.length / BATCH_SIZE)
    
    for (let i = 0; i < totalBatches; i++) {
      const start = i * BATCH_SIZE
      const end = Math.min(start + BATCH_SIZE, products.length)
      const batch = products.slice(start, end)
      
      console.log(`🔄 Processing batch ${i + 1}/${totalBatches} (${start + 1}-${end})`)
      
      await this.processBatch(batch, start)
      
      // Progress update
      const progress = Math.round((end / products.length) * 100)
      console.log(`📈 Progress: ${progress}% (${end}/${products.length})`)
    }
  }

  // Process a single batch
  async processBatch(batch, startIndex) {
    for (let i = 0; i < batch.length; i++) {
      const product = batch[i]
      const globalIndex = startIndex + i + 1
      
      try {
        await this.addProduct(product, globalIndex)
        this.processedCount++
      } catch (error) {
        console.error(`❌ Error processing product ${globalIndex}: ${product.title}`, error.message)
        this.errorCount++
      }
    }
  }

  // Add individual product
  async addProduct(product, index) {
    const productId = this.generateProductId(product.title, index)
    const asin = this.generateASIN(index)
    
    // Find local image or use original URL
    const localImagePath = this.findProductImage(product)
    const imageUrl = localImagePath ? 
      `file://${localImagePath}` : 
      product.imageUrl || 'https://via.placeholder.com/300x300?text=No+Image'
    
    // Extract brand from title (first word usually)
    const titleParts = product.title.split(' ')
    const brand = titleParts.length > 1 ? titleParts[0] : 'Swagath'
    
    // Add product
    await this.db.run(`
      INSERT OR REPLACE INTO products (id, asin, name, description, category, brand, weight, image_url)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      productId,
      asin,
      product.title,
      `Fresh ${product.title.toLowerCase()} from Swagath Grocery`,
      product.category,
      brand,
      product.unit,
      imageUrl
    ])

    // Add product-merchant listing
    const listingId = `listing_swagath_${String(index).padStart(4, '0')}`
    const stock = Math.floor(Math.random() * 50) + 10 // 10-60 items
    const deliveryDays = Math.random() < 0.7 ? 0 : 1 // 70% same day
    const deliveryPromise = deliveryDays === 0 ? 'Same day delivery' : 'Next day delivery'
    
    await this.db.run(`
      INSERT OR REPLACE INTO product_merchant_listings 
      (id, product_id, merchant_id, price, stock_quantity, delivery_promise, delivery_days, merchant_sku, original_price, is_available)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      listingId,
      productId,
      'merchant_swagath',
      product.price,
      stock,
      deliveryPromise,
      deliveryDays,
      `SW-${asin}`,
      product.price,
      1
    ])
  }

  // Main import process
  async run() {
    console.log('🚀 Starting Swagath Catalog Import')
    console.log('==================================')
    
    const startTime = Date.now()
    
    try {
      // Build image mapping
      await this.buildImageMap()
      
      // Ensure Swagath merchant exists
      await this.ensureSwagathMerchant()
      
      // Import all products
      await this.importProducts()
      
      // Final statistics
      const endTime = Date.now()
      const duration = Math.round((endTime - startTime) / 1000)
      
      const finalStats = await this.db.query(`
        SELECT 
          COUNT(*) as total_products,
          COUNT(DISTINCT category) as categories,
          AVG(price) as avg_price,
          MIN(price) as min_price,
          MAX(price) as max_price
        FROM products p
        JOIN product_merchant_listings pml ON p.id = pml.product_id
        WHERE pml.merchant_id = 'merchant_swagath'
      `)
      
      console.log(`
✅ Import Complete!

📊 Final Statistics:
   • Products Processed: ${this.processedCount}
   • Errors: ${this.errorCount}
   • Success Rate: ${Math.round((this.processedCount / (this.processedCount + this.errorCount)) * 100)}%
   • Duration: ${duration} seconds
   
📈 Database Stats:
   • Total Swagath Products: ${finalStats[0].total_products}
   • Categories: ${finalStats[0].categories}
   • Price Range: $${finalStats[0].min_price} - $${finalStats[0].max_price}
   • Average Price: $${finalStats[0].avg_price.toFixed(2)}

🌐 Your website will now show all ${this.processedCount} Swagath products!
      `)
      
    } catch (error) {
      console.error('❌ Import failed:', error)
    } finally {
      this.db.close()
    }
  }
}

// Run import if called directly
if (require.main === module) {
  const importer = new SwagathImporter()
  importer.run().catch(console.error)
}

module.exports = { SwagathImporter }