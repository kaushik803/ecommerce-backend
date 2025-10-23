// Simple Express server to serve product data
const express = require('express')
const cors = require('cors')
const path = require('path')
const fs = require('fs')
const { SQLiteDatabase } = require('./database/sqlite_setup')

const app = express()
const port = process.env.PORT || 3002

// Middleware
const corsOptions = {
  origin: [
    'http://localhost:3000',
    'http://localhost:5173',
    'https://precious-quokka-1082a6.netlify.app'
  ],
  credentials: true
}
app.use(cors(corsOptions))
app.use(express.json())

// Serve static images from the Product details directory (fallback for local development)
const productImagesPath = path.join(__dirname, '..', 'Product details')
if (fs.existsSync(productImagesPath)) {
  app.use('/images', express.static(productImagesPath))
  console.log(`📸 Serving local images from: ${productImagesPath}`)
  console.log(`💡 Note: After S3 migration, images will be served from S3`)
}

// Database connection
const db = new SQLiteDatabase('./ecommerce.db')

// Routes

// Search products
app.get('/api/search', async (req, res) => {
  try {
    const { q, category } = req.query
    
    if (!q || q.trim().length < 2) {
      return res.json({
        success: true,
        data: [],
        count: 0,
        message: 'Search query must be at least 2 characters'
      })
    }
    
    let query = `
      SELECT 
        p.id as product_id,
        p.asin,
        p.name as product_name,
        p.description as product_description,
        p.category,
        p.brand,
        p.weight,
        p.image_url,
        m.id as merchant_id,
        m.name as merchant_name,
        m.rating as merchant_rating,
        m.location as merchant_location,
        pml.id as listing_id,
        pml.price,
        pml.original_price,
        pml.discount_percentage,
        pml.stock_quantity,
        pml.delivery_promise,
        pml.delivery_days,
        pml.shipping_cost,
        pml.is_available,
        pml.merchant_sku
      FROM products p
      JOIN product_merchant_listings pml ON p.id = pml.product_id
      JOIN merchants m ON pml.merchant_id = m.id
      WHERE pml.is_available = 1 AND m.is_active = 1
      AND (
        p.name LIKE ? OR 
        p.description LIKE ? OR 
        p.brand LIKE ? OR 
        p.category LIKE ?
      )
    `
    
    const searchTerm = `%${q.trim()}%`
    const params = [searchTerm, searchTerm, searchTerm, searchTerm]
    
    if (category && category !== 'all') {
      query += ' AND p.category = ?'
      params.push(category)
    }
    
    // Only return products with valid image URLs
    query += ' AND p.image_url IS NOT NULL AND p.image_url != ""'
    query += ' ORDER BY p.name ASC LIMIT 100'
    
    const products = await db.query(query, params)
    
    res.json({
      success: true,
      data: products,
      count: products.length,
      query: q.trim()
    })
  } catch (error) {
    console.error('Error searching products:', error)
    res.status(500).json({
      success: false,
      error: 'Failed to search products'
    })
  }
})

// Get all products with merchant information
app.get('/api/products', async (req, res) => {
  try {
    const { category } = req.query
    
    let query = `
      SELECT 
        p.id as product_id,
        p.asin,
        p.name as product_name,
        p.description as product_description,
        p.category,
        p.brand,
        p.weight,
        p.image_url,
        m.id as merchant_id,
        m.name as merchant_name,
        m.rating as merchant_rating,
        m.location as merchant_location,
        pml.id as listing_id,
        pml.price,
        pml.original_price,
        pml.discount_percentage,
        pml.stock_quantity,
        pml.delivery_promise,
        pml.delivery_days,
        pml.shipping_cost,
        pml.is_available,
        pml.merchant_sku
      FROM products p
      JOIN product_merchant_listings pml ON p.id = pml.product_id
      JOIN merchants m ON pml.merchant_id = m.id
      WHERE pml.is_available = 1 AND m.is_active = 1
    `
    
    const params = []
    if (category && category !== 'all') {
      query += ' AND p.category = ?'
      params.push(category)
    }
    
    // Only return products with valid image URLs
    query += ' AND p.image_url IS NOT NULL AND p.image_url != ""'
    query += ' ORDER BY p.category, p.name, pml.price ASC'
    
    const products = await db.query(query, params)
    
    res.json({
      success: true,
      data: products,
      count: products.length
    })
  } catch (error) {
    console.error('Error fetching products:', error)
    res.status(500).json({
      success: false,
      error: 'Failed to fetch products'
    })
  }
})

// Get products by category
app.get('/api/products/category/:category', async (req, res) => {
  try {
    const { category } = req.params
    
    const query = `
      SELECT 
        p.id as product_id,
        p.asin,
        p.name as product_name,
        p.description as product_description,
        p.category,
        p.brand,
        p.weight,
        p.image_url,
        m.id as merchant_id,
        m.name as merchant_name,
        m.rating as merchant_rating,
        m.location as merchant_location,
        pml.id as listing_id,
        pml.price,
        pml.original_price,
        pml.discount_percentage,
        pml.stock_quantity,
        pml.delivery_promise,
        pml.delivery_days,
        pml.shipping_cost,
        pml.is_available,
        pml.merchant_sku
      FROM products p
      JOIN product_merchant_listings pml ON p.id = pml.product_id
      JOIN merchants m ON pml.merchant_id = m.id
      WHERE p.category = ? AND pml.is_available = 1 AND m.is_active = 1
      AND p.image_url IS NOT NULL AND p.image_url != ""
      ORDER BY p.name, pml.price ASC
    `
    
    const products = await db.query(query, [category])
    
    res.json({
      success: true,
      data: products,
      category: category,
      count: products.length
    })
  } catch (error) {
    console.error('Error fetching products by category:', error)
    res.status(500).json({
      success: false,
      error: 'Failed to fetch products by category'
    })
  }
})

// Get all categories
app.get('/api/categories', async (req, res) => {
  try {
    const query = `
      SELECT DISTINCT category as name, COUNT(*) as product_count
      FROM products p
      JOIN product_merchant_listings pml ON p.id = pml.product_id
      WHERE pml.is_available = 1
      GROUP BY category
      ORDER BY category
    `
    
    const categories = await db.query(query)
    
    res.json({
      success: true,
      data: categories
    })
  } catch (error) {
    console.error('Error fetching categories:', error)
    res.status(500).json({
      success: false,
      error: 'Failed to fetch categories'
    })
  }
})

// Get all merchants
app.get('/api/merchants', async (req, res) => {
  try {
    const query = `
      SELECT m.*, COUNT(pml.id) as product_count
      FROM merchants m
      LEFT JOIN product_merchant_listings pml ON m.id = pml.merchant_id
      WHERE m.is_active = 1
      GROUP BY m.id
      ORDER BY m.name
    `
    
    const merchants = await db.query(query)
    
    res.json({
      success: true,
      data: merchants
    })
  } catch (error) {
    console.error('Error fetching merchants:', error)
    res.status(500).json({
      success: false,
      error: 'Failed to fetch merchants'
    })
  }
})

// Add new product
app.post('/api/products', async (req, res) => {
  try {
    const { id, asin, name, description, category, brand, weight, imageUrl } = req.body
    
    await db.run(`
      INSERT INTO products (id, asin, name, description, category, brand, weight, image_url)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `, [id, asin, name, description, category, brand, weight, imageUrl])
    
    res.json({
      success: true,
      message: 'Product added successfully',
      productId: id
    })
  } catch (error) {
    console.error('Error adding product:', error)
    res.status(500).json({
      success: false,
      error: 'Failed to add product'
    })
  }
})

// Add new merchant
app.post('/api/merchants', async (req, res) => {
  try {
    const { id, name, description, rating, location, email } = req.body
    
    await db.run(`
      INSERT INTO merchants (id, name, description, rating, total_reviews, location, contact_email)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `, [id, name, description, rating, 0, location, email])
    
    res.json({
      success: true,
      message: 'Merchant added successfully',
      merchantId: id
    })
  } catch (error) {
    console.error('Error adding merchant:', error)
    res.status(500).json({
      success: false,
      error: 'Failed to add merchant'
    })
  }
})

// Add new product-merchant listing
app.post('/api/listings', async (req, res) => {
  try {
    const { productId, merchantId, price, stock, deliveryPromise, deliveryDays, merchantSku } = req.body
    const listingId = `listing_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`
    
    await db.run(`
      INSERT INTO product_merchant_listings 
      (id, product_id, merchant_id, price, stock_quantity, delivery_promise, delivery_days, merchant_sku, original_price)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [listingId, productId, merchantId, price, stock, deliveryPromise, deliveryDays, merchantSku, price])
    
    res.json({
      success: true,
      message: 'Product listing added successfully',
      listingId: listingId
    })
  } catch (error) {
    console.error('Error adding listing:', error)
    res.status(500).json({
      success: false,
      error: 'Failed to add listing'
    })
  }
})

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() })
})

// Start server
app.listen(port, () => {
  console.log(`
🚀 Ecommerce API Server running on port ${port}

📊 Available endpoints:
   • GET  /api/products - All products with merchants
   • GET  /api/products/category/:category - Products by category  
   • GET  /api/categories - All categories
   • GET  /api/merchants - All merchants
   • POST /api/products - Add new product
   • POST /api/merchants - Add new merchant
   • POST /api/listings - Add product-merchant combination

🌐 Frontend can now fetch data from: http://localhost:${port}
  `)
})

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\n🛑 Shutting down server...')
  db.close()
  process.exit(0)
})