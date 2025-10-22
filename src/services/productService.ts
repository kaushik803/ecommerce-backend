import { Database } from '../database/connection'

export interface ProductListing {
  productId: string
  asin: string
  productName: string
  productDescription: string
  category: string
  brand: string
  weight: string
  imageUrl: string
  merchantId: string
  merchantName: string
  merchantRating: number
  merchantLocation: string
  listingId: string
  price: number
  originalPrice: number
  discountPercentage: number
  stockQuantity: number
  deliveryPromise: string
  deliveryDays: number
  shippingCost: number
  isAvailable: boolean
  merchantSku: string
  priceUpdatedAt: Date
}

export interface ProductCategory {
  id: string
  name: string
  description: string
  icon: string
  sortOrder: number
}

export class ProductService {
  private db: Database

  constructor(database: Database) {
    this.db = database
  }

  /**
   * Get all product listings with merchant information
   * This automatically reflects any new ASIN-merchant combinations added to the database
   */
  async getAllProductListings(filters?: {
    category?: string
    merchantId?: string
    maxPrice?: number
    minRating?: number
    availableOnly?: boolean
  }): Promise<ProductListing[]> {
    let query = `
      SELECT * FROM product_listings_view
      WHERE 1=1
    `
    const params: any[] = []

    if (filters?.category && filters.category !== 'all') {
      query += ` AND category = ?`
      params.push(filters.category)
    }

    if (filters?.merchantId) {
      query += ` AND merchant_id = ?`
      params.push(filters.merchantId)
    }

    if (filters?.maxPrice) {
      query += ` AND price <= ?`
      params.push(filters.maxPrice)
    }

    if (filters?.minRating) {
      query += ` AND merchant_rating >= ?`
      params.push(filters.minRating)
    }

    if (filters?.availableOnly !== false) {
      query += ` AND is_available = TRUE AND stock_quantity > 0`
    }

    query += ` ORDER BY category, product_name, price ASC`

    const results = await this.db.query(query, params)
    return results.map(this.mapRowToProductListing)
  }

  /**
   * Get product listings by category
   * Automatically includes all merchants for each product in the category
   */
  async getProductsByCategory(category: string): Promise<ProductListing[]> {
    return this.getAllProductListings({ category })
  }

  /**
   * Get all available categories
   * Automatically reflects new categories added to the database
   */
  async getCategories(): Promise<ProductCategory[]> {
    const query = `
      SELECT id, name, description, icon, sort_order
      FROM product_categories
      WHERE is_active = TRUE
      ORDER BY sort_order ASC
    `
    
    const results = await this.db.query(query)
    return results.map(row => ({
      id: row.id,
      name: row.name,
      description: row.description,
      icon: row.icon,
      sortOrder: row.sort_order
    }))
  }

  /**
   * Get best price for each product across all merchants
   */
  async getBestPriceListings(): Promise<ProductListing[]> {
    const query = `
      SELECT plv.*
      FROM product_listings_view plv
      INNER JOIN (
        SELECT product_id, MIN(price) as min_price
        FROM product_listings_view
        WHERE is_available = TRUE AND stock_quantity > 0
        GROUP BY product_id
      ) best_prices ON plv.product_id = best_prices.product_id 
                   AND plv.price = best_prices.min_price
      ORDER BY category, product_name
    `
    
    const results = await this.db.query(query)
    return results.map(this.mapRowToProductListing)
  }

  /**
   * Get product listings by merchant
   */
  async getProductsByMerchant(merchantId: string): Promise<ProductListing[]> {
    return this.getAllProductListings({ merchantId })
  }

  /**
   * Search products across all merchants
   */
  async searchProducts(searchTerm: string, filters?: {
    category?: string
    maxPrice?: number
  }): Promise<ProductListing[]> {
    let query = `
      SELECT * FROM product_listings_view
      WHERE (
        product_name LIKE ? OR
        product_description LIKE ? OR
        brand LIKE ? OR
        merchant_name LIKE ?
      )
    `
    const params = [
      `%${searchTerm}%`,
      `%${searchTerm}%`,
      `%${searchTerm}%`,
      `%${searchTerm}%`
    ]

    if (filters?.category && filters.category !== 'all') {
      query += ` AND category = ?`
      params.push(filters.category)
    }

    if (filters?.maxPrice) {
      query += ` AND price <= ?`
      params.push(filters.maxPrice)
    }

    query += ` AND is_available = TRUE AND stock_quantity > 0`
    query += ` ORDER BY product_name, price ASC`

    const results = await this.db.query(query, params)
    return results.map(this.mapRowToProductListing)
  }

  /**
   * Get product with all merchant options
   */
  async getProductWithAllMerchants(productId: string): Promise<ProductListing[]> {
    const query = `
      SELECT * FROM product_listings_view
      WHERE product_id = ? AND is_available = TRUE
      ORDER BY price ASC
    `
    
    const results = await this.db.query(query, [productId])
    return results.map(this.mapRowToProductListing)
  }

  /**
   * Add new product-merchant listing
   * This allows for easy extension of ASIN-merchant combinations
   */
  async addProductMerchantListing(listing: {
    productId: string
    merchantId: string
    price: number
    stockQuantity: number
    deliveryPromise: string
    deliveryDays: number
    merchantSku: string
    discountPercentage?: number
    originalPrice?: number
    shippingCost?: number
  }): Promise<string> {
    const listingId = `listing_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    
    const query = `
      INSERT INTO product_merchant_listings (
        id, product_id, merchant_id, price, stock_quantity, 
        delivery_promise, delivery_days, merchant_sku, 
        discount_percentage, original_price, shipping_cost
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `
    
    await this.db.query(query, [
      listingId,
      listing.productId,
      listing.merchantId,
      listing.price,
      listing.stockQuantity,
      listing.deliveryPromise,
      listing.deliveryDays,
      listing.merchantSku,
      listing.discountPercentage || 0,
      listing.originalPrice || listing.price,
      listing.shippingCost || 0
    ])

    return listingId
  }

  /**
   * Update product-merchant listing
   */
  async updateProductMerchantListing(listingId: string, updates: {
    price?: number
    stockQuantity?: number
    deliveryPromise?: string
    deliveryDays?: number
    discountPercentage?: number
    isAvailable?: boolean
  }): Promise<void> {
    const fields = []
    const params = []

    Object.entries(updates).forEach(([key, value]) => {
      if (value !== undefined) {
        fields.push(`${this.camelToSnake(key)} = ?`)
        params.push(value)
      }
    })

    if (fields.length === 0) return

    params.push(listingId)
    
    const query = `
      UPDATE product_merchant_listings 
      SET ${fields.join(', ')}, updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `
    
    await this.db.query(query, params)
  }

  private mapRowToProductListing(row: any): ProductListing {
    return {
      productId: row.product_id,
      asin: row.asin,
      productName: row.product_name,
      productDescription: row.product_description,
      category: row.category,
      brand: row.brand,
      weight: row.weight,
      imageUrl: row.image_url,
      merchantId: row.merchant_id,
      merchantName: row.merchant_name,
      merchantRating: row.merchant_rating,
      merchantLocation: row.merchant_location,
      listingId: row.listing_id,
      price: row.price,
      originalPrice: row.original_price,
      discountPercentage: row.discount_percentage,
      stockQuantity: row.stock_quantity,
      deliveryPromise: row.delivery_promise,
      deliveryDays: row.delivery_days,
      shippingCost: row.shipping_cost,
      isAvailable: row.is_available,
      merchantSku: row.merchant_sku,
      priceUpdatedAt: row.price_updated_at
    }
  }

  private camelToSnake(str: string): string {
    return str.replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`)
  }
}