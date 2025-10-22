-- Database Schema for Product-Merchant Marketplace
-- Extensible design for ASIN-Merchant combinations

-- Products table (ASIN catalog)
CREATE TABLE products (
    id VARCHAR(50) PRIMARY KEY,
    asin VARCHAR(20) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    category VARCHAR(100) NOT NULL,
    brand VARCHAR(100),
    weight VARCHAR(50),
    dimensions VARCHAR(100),
    image_url TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_category (category),
    INDEX idx_brand (brand),
    INDEX idx_asin (asin)
);

-- Merchants table
CREATE TABLE merchants (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    logo_url TEXT,
    rating DECIMAL(3,2) DEFAULT 0.00,
    total_reviews INT DEFAULT 0,
    location VARCHAR(255),
    contact_email VARCHAR(255),
    contact_phone VARCHAR(20),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_name (name),
    INDEX idx_rating (rating),
    INDEX idx_active (is_active)
);

-- Product-Merchant relationships (extensible for new combinations)
CREATE TABLE product_merchant_listings (
    id VARCHAR(50) PRIMARY KEY,
    product_id VARCHAR(50) NOT NULL,
    merchant_id VARCHAR(50) NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    stock_quantity INT DEFAULT 0,
    delivery_promise VARCHAR(100),
    delivery_days INT DEFAULT 1,
    merchant_sku VARCHAR(100),
    is_available BOOLEAN DEFAULT TRUE,
    discount_percentage DECIMAL(5,2) DEFAULT 0.00,
    original_price DECIMAL(10,2),
    shipping_cost DECIMAL(8,2) DEFAULT 0.00,
    min_order_quantity INT DEFAULT 1,
    max_order_quantity INT DEFAULT 999,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
    FOREIGN KEY (merchant_id) REFERENCES merchants(id) ON DELETE CASCADE,
    UNIQUE KEY unique_product_merchant (product_id, merchant_id),
    INDEX idx_price (price),
    INDEX idx_availability (is_available),
    INDEX idx_delivery (delivery_days),
    INDEX idx_stock (stock_quantity)
);

-- Product categories for better organization
CREATE TABLE product_categories (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    parent_category_id VARCHAR(50),
    icon VARCHAR(100),
    sort_order INT DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (parent_category_id) REFERENCES product_categories(id),
    INDEX idx_parent (parent_category_id),
    INDEX idx_sort (sort_order)
);

-- Product attributes for extensible metadata
CREATE TABLE product_attributes (
    id VARCHAR(50) PRIMARY KEY,
    product_id VARCHAR(50) NOT NULL,
    attribute_name VARCHAR(100) NOT NULL,
    attribute_value TEXT,
    attribute_type ENUM('string', 'number', 'boolean', 'date', 'json') DEFAULT 'string',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
    INDEX idx_product_attr (product_id, attribute_name),
    INDEX idx_attr_name (attribute_name)
);

-- Merchant attributes for extensible merchant metadata
CREATE TABLE merchant_attributes (
    id VARCHAR(50) PRIMARY KEY,
    merchant_id VARCHAR(50) NOT NULL,
    attribute_name VARCHAR(100) NOT NULL,
    attribute_value TEXT,
    attribute_type ENUM('string', 'number', 'boolean', 'date', 'json') DEFAULT 'string',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (merchant_id) REFERENCES merchants(id) ON DELETE CASCADE,
    INDEX idx_merchant_attr (merchant_id, attribute_name),
    INDEX idx_attr_name (attribute_name)
);

-- Views for easy querying
CREATE VIEW product_listings_view AS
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
    pml.merchant_sku,
    pml.updated_at as price_updated_at
FROM products p
JOIN product_merchant_listings pml ON p.id = pml.product_id
JOIN merchants m ON pml.merchant_id = m.id
WHERE pml.is_available = TRUE AND m.is_active = TRUE;