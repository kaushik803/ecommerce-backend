# Product-Merchant Database System

## Overview

This database system is designed to handle an extensible marketplace where products (ASINs) can be sold by multiple merchants with different prices, delivery promises, and terms. The system automatically reflects new product-merchant combinations on the website.

## Database Structure

### Core Tables

#### 1. `products` - Product Catalog (ASINs)
- Stores unique products with ASIN identifiers
- Contains product metadata: name, description, category, brand, etc.
- Independent of merchant-specific information

#### 2. `merchants` - Merchant Directory
- Stores merchant information and ratings
- Contains merchant metadata: name, location, contact info, etc.
- Independent of product-specific information

#### 3. `product_merchant_listings` - The Extensible Core
- **This is the key table that makes the system extensible**
- Links products to merchants with specific terms
- Contains: price, stock, delivery promise, merchant SKU, discounts
- **Adding a new row here automatically makes a product available from a new merchant**

#### 4. `product_categories` - Category Management
- Hierarchical category system
- Supports parent-child relationships
- Includes display metadata (icons, sort order)

#### 5. `product_attributes` & `merchant_attributes` - Extensible Metadata
- Key-value storage for additional product/merchant properties
- Supports different data types (string, number, boolean, date, JSON)
- Allows adding new properties without schema changes

### Views

#### `product_listings_view`
- Combines all tables for easy querying
- Shows products with all merchant options
- Used by the API to serve data to the website

## Extensibility Features

### 1. Automatic Website Updates
When you add new data to the database, it automatically appears on the website:

```sql
-- Add a new product-merchant combination
INSERT INTO product_merchant_listings (
    id, product_id, merchant_id, price, stock_quantity, 
    delivery_promise, delivery_days, merchant_sku
) VALUES (
    'new_listing_001', 'prod_rice_001', 'merchant_new_store', 
    7.99, 50, 'Same day delivery', 0, 'NS-RICE-001'
);
```

### 2. Dynamic Category System
```sql
-- Add a new category
INSERT INTO product_categories (id, name, description, icon, sort_order) 
VALUES ('cat_health', 'Health & Wellness', 'Health and wellness products', '💊', 11);

-- Products in this category will automatically appear in the website navigation
```

### 3. Flexible Attributes
```sql
-- Add custom product attributes
INSERT INTO product_attributes (id, product_id, attribute_name, attribute_value, attribute_type) 
VALUES ('attr_001', 'prod_rice_001', 'organic_certified', 'true', 'boolean');

INSERT INTO product_attributes (id, product_id, attribute_name, attribute_value, attribute_type) 
VALUES ('attr_002', 'prod_rice_001', 'nutrition_facts', '{"calories": 130, "protein": "3g"}', 'json');
```

## Sample Data

The system includes:
- **200 Products** across 10 categories
- **5 Merchants** with different pricing strategies
- **1000 Product-Merchant Combinations** (200 × 5)

### Categories (20 products each):
1. Pantry Staples
2. Dairy
3. Eggs  
4. Vegetables
5. Fruits
6. Meat & Seafood
7. Beverages
8. Snacks
9. Frozen Foods
10. Bakery

### Merchants:
1. **Fresh Market** - Premium, same-day delivery
2. **QuickGrocery** - Discount, fast delivery with shipping
3. **Organic Plus** - Premium organic, next-day delivery
4. **Budget Mart** - Budget-friendly, slower delivery
5. **Gourmet Foods Co** - Luxury, premium pricing

## Setup Instructions

### 1. Create Database
```bash
mysql -u root -p
CREATE DATABASE ecommerce_marketplace;
USE ecommerce_marketplace;
```

### 2. Run Schema
```bash
mysql -u root -p ecommerce_marketplace < schema.sql
```

### 3. Load Sample Data
```bash
# Load basic data
mysql -u root -p ecommerce_marketplace < seed_data.sql

# Generate and load complete dataset
cd ../scripts
node generateProductData.js
mysql -u root -p ecommerce_marketplace < ../database/complete_seed_data.sql
```

### 4. Configure Environment
```bash
# .env file
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=ecommerce_marketplace
DB_PORT=3306
```

## API Endpoints

The system provides RESTful APIs that automatically reflect database changes:

- `GET /api/products` - All products with merchant options
- `GET /api/products/categories` - All categories (auto-updates)
- `GET /api/products/category/:category` - Products by category
- `GET /api/products/merchant/:merchantId` - Products by merchant
- `GET /api/products/best-prices` - Best price for each product
- `GET /api/products/search?q=term` - Search across all products
- `POST /api/products/listings` - Add new product-merchant combination

## Adding New Data

### Add a New Merchant
```sql
INSERT INTO merchants (id, name, description, rating, location) 
VALUES ('merchant_express', 'Express Delivery Co', 'Ultra-fast delivery service', 4.6, 'Metro Area');

-- Their products will automatically appear when you add listings
```

### Add a New Product
```sql
INSERT INTO products (id, asin, name, description, category, brand, weight) 
VALUES ('prod_new_001', 'B001NEW001', 'New Product', 'Description', 'Pantry Staples', 'Brand', '1 lb');

-- Add it to merchants
INSERT INTO product_merchant_listings (id, product_id, merchant_id, price, stock_quantity, delivery_promise, delivery_days, merchant_sku) 
VALUES ('listing_new_001', 'prod_new_001', 'merchant_fresh_market', 9.99, 50, 'Today by 6pm', 0, 'FM-NEW-001');
```

### Bulk Add Products to New Merchant
```sql
-- Add all existing products to a new merchant
INSERT INTO product_merchant_listings (id, product_id, merchant_id, price, stock_quantity, delivery_promise, delivery_days, merchant_sku)
SELECT 
    CONCAT('listing_', p.id, '_new_merchant'),
    p.id,
    'merchant_new_store',
    8.99, -- base price
    50,   -- stock
    'Express delivery',
    0,    -- same day
    CONCAT('NS-', p.asin)
FROM products p;
```

## Performance Considerations

### Indexes
The schema includes optimized indexes for:
- Product lookups by ASIN and category
- Merchant lookups by name and rating
- Price and availability filtering
- Attribute searches

### Caching Strategy
Consider implementing:
- Redis cache for frequently accessed product listings
- Category cache (updates infrequently)
- Merchant cache with ratings

### Scaling
The design supports:
- Horizontal partitioning by category or merchant
- Read replicas for product catalog
- Separate write/read databases for listings

## Monitoring

Track these metrics:
- New product-merchant combinations added
- Price update frequency
- Stock level changes
- Category performance
- Merchant performance

This system is designed to grow with your marketplace while maintaining performance and data consistency.