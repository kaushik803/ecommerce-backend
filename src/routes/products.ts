import { Router } from 'express'
import { ProductService } from '../services/productService'
import { Database } from '../database/connection'

const router = Router()
const db = new Database() // Initialize your database connection
const productService = new ProductService(db)

/**
 * GET /api/products
 * Get all product listings with optional filters
 * Automatically reflects new ASIN-merchant combinations
 */
router.get('/', async (req, res) => {
  try {
    const filters = {
      category: req.query.category as string,
      merchantId: req.query.merchantId as string,
      maxPrice: req.query.maxPrice ? parseFloat(req.query.maxPrice as string) : undefined,
      minRating: req.query.minRating ? parseFloat(req.query.minRating as string) : undefined,
      availableOnly: req.query.availableOnly !== 'false'
    }

    const products = await productService.getAllProductListings(filters)
    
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

/**
 * GET /api/products/categories
 * Get all product categories
 * Automatically reflects new categories added to database
 */
router.get('/categories', async (req, res) => {
  try {
    const categories = await productService.getCategories()
    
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

/**
 * GET /api/products/category/:category
 * Get products by category across all merchants
 */
router.get('/category/:category', async (req, res) => {
  try {
    const { category } = req.params
    const products = await productService.getProductsByCategory(category)
    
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

/**
 * GET /api/products/merchant/:merchantId
 * Get all products from a specific merchant
 */
router.get('/merchant/:merchantId', async (req, res) => {
  try {
    const { merchantId } = req.params
    const products = await productService.getProductsByMerchant(merchantId)
    
    res.json({
      success: true,
      data: products,
      merchantId: merchantId,
      count: products.length
    })
  } catch (error) {
    console.error('Error fetching products by merchant:', error)
    res.status(500).json({
      success: false,
      error: 'Failed to fetch products by merchant'
    })
  }
})

/**
 * GET /api/products/best-prices
 * Get best price for each product across all merchants
 */
router.get('/best-prices', async (req, res) => {
  try {
    const products = await productService.getBestPriceListings()
    
    res.json({
      success: true,
      data: products,
      count: products.length
    })
  } catch (error) {
    console.error('Error fetching best prices:', error)
    res.status(500).json({
      success: false,
      error: 'Failed to fetch best prices'
    })
  }
})

/**
 * GET /api/products/search
 * Search products across all merchants
 */
router.get('/search', async (req, res) => {
  try {
    const searchTerm = req.query.q as string
    if (!searchTerm) {
      return res.status(400).json({
        success: false,
        error: 'Search term is required'
      })
    }

    const filters = {
      category: req.query.category as string,
      maxPrice: req.query.maxPrice ? parseFloat(req.query.maxPrice as string) : undefined
    }

    const products = await productService.searchProducts(searchTerm, filters)
    
    res.json({
      success: true,
      data: products,
      searchTerm: searchTerm,
      count: products.length
    })
  } catch (error) {
    console.error('Error searching products:', error)
    res.status(500).json({
      success: false,
      error: 'Failed to search products'
    })
  }
})

/**
 * GET /api/products/:productId/merchants
 * Get a specific product with all merchant options
 */
router.get('/:productId/merchants', async (req, res) => {
  try {
    const { productId } = req.params
    const products = await productService.getProductWithAllMerchants(productId)
    
    if (products.length === 0) {
      return res.status(404).json({
        success: false,
        error: 'Product not found'
      })
    }
    
    res.json({
      success: true,
      data: products,
      productId: productId,
      merchantCount: products.length
    })
  } catch (error) {
    console.error('Error fetching product merchants:', error)
    res.status(500).json({
      success: false,
      error: 'Failed to fetch product merchants'
    })
  }
})

/**
 * POST /api/products/listings
 * Add new product-merchant listing (for extensibility)
 */
router.post('/listings', async (req, res) => {
  try {
    const {
      productId,
      merchantId,
      price,
      stockQuantity,
      deliveryPromise,
      deliveryDays,
      merchantSku,
      discountPercentage,
      originalPrice,
      shippingCost
    } = req.body

    // Validate required fields
    if (!productId || !merchantId || !price || !stockQuantity || !deliveryPromise || !merchantSku) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields'
      })
    }

    const listingId = await productService.addProductMerchantListing({
      productId,
      merchantId,
      price,
      stockQuantity,
      deliveryPromise,
      deliveryDays: deliveryDays || 1,
      merchantSku,
      discountPercentage,
      originalPrice,
      shippingCost
    })
    
    res.status(201).json({
      success: true,
      data: { listingId },
      message: 'Product listing created successfully'
    })
  } catch (error) {
    console.error('Error creating product listing:', error)
    res.status(500).json({
      success: false,
      error: 'Failed to create product listing'
    })
  }
})

/**
 * PUT /api/products/listings/:listingId
 * Update product-merchant listing
 */
router.put('/listings/:listingId', async (req, res) => {
  try {
    const { listingId } = req.params
    const updates = req.body

    await productService.updateProductMerchantListing(listingId, updates)
    
    res.json({
      success: true,
      message: 'Product listing updated successfully'
    })
  } catch (error) {
    console.error('Error updating product listing:', error)
    res.status(500).json({
      success: false,
      error: 'Failed to update product listing'
    })
  }
})

export default router