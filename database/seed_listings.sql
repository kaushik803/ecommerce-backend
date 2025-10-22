-- Generate Product-Merchant Listings
-- This creates the extensible ASIN-Merchant combinations
-- Each product will be available from all 5 merchants with different prices and delivery promises

-- Function to generate listings for all product-merchant combinations
-- In a real implementation, this would be done programmatically

-- Pantry Staples × All Merchants
INSERT INTO product_merchant_listings (id, product_id, merchant_id, price, stock_quantity, delivery_promise, delivery_days, merchant_sku, discount_percentage, original_price, shipping_cost) VALUES
-- Rice listings across all merchants
('listing_rice_001_fm', 'prod_rice_001', 'merchant_fresh_market', 8.99, 50, 'Today by 6pm', 0, 'FM-RICE-001', 0, 8.99, 0.00),
('listing_rice_001_qg', 'prod_rice_001', 'merchant_quick_grocery', 7.49, 75, 'Same day delivery', 0, 'QG-RICE-001', 15, 8.99, 2.99),
('listing_rice_001_op', 'prod_rice_001', 'merchant_organic_plus', 12.99, 30, 'Tomorrow by 2pm', 1, 'OP-RICE-001', 0, 12.99, 0.00),
('listing_rice_001_bm', 'prod_rice_001', 'merchant_budget_mart', 6.99, 100, '2-3 business days', 3, 'BM-RICE-001', 20, 8.99, 1.99),
('listing_rice_001_gf', 'prod_rice_001', 'merchant_gourmet_foods', 15.99, 25, 'Next day delivery', 1, 'GF-RICE-001', 0, 15.99, 4.99),

-- Pasta listings across all merchants
('listing_pasta_001_fm', 'prod_pasta_001', 'merchant_fresh_market', 3.99, 80, 'Today by 6pm', 0, 'FM-PASTA-001', 0, 3.99, 0.00),
('listing_pasta_001_qg', 'prod_pasta_001', 'merchant_quick_grocery', 2.99, 120, 'Same day delivery', 0, 'QG-PASTA-001', 25, 3.99, 2.99),
('listing_pasta_001_op', 'prod_pasta_001', 'merchant_organic_plus', 5.99, 40, 'Tomorrow by 2pm', 1, 'OP-PASTA-001', 0, 5.99, 0.00),
('listing_pasta_001_bm', 'prod_pasta_001', 'merchant_budget_mart', 2.49, 150, '2-3 business days', 3, 'BM-PASTA-001', 30, 3.99, 1.99),
('listing_pasta_001_gf', 'prod_pasta_001', 'merchant_gourmet_foods', 8.99, 20, 'Next day delivery', 1, 'GF-PASTA-001', 0, 8.99, 4.99),

-- Olive Oil listings across all merchants
('listing_oil_001_fm', 'prod_oil_001', 'merchant_fresh_market', 12.99, 35, 'Today by 6pm', 0, 'FM-OIL-001', 0, 12.99, 0.00),
('listing_oil_001_qg', 'prod_oil_001', 'merchant_quick_grocery', 10.99, 45, 'Same day delivery', 0, 'QG-OIL-001', 15, 12.99, 2.99),
('listing_oil_001_op', 'prod_oil_001', 'merchant_organic_plus', 18.99, 25, 'Tomorrow by 2pm', 1, 'OP-OIL-001', 0, 18.99, 0.00),
('listing_oil_001_bm', 'prod_oil_001', 'merchant_budget_mart', 9.99, 60, '2-3 business days', 3, 'BM-OIL-001', 20, 12.99, 1.99),
('listing_oil_001_gf', 'prod_oil_001', 'merchant_gourmet_foods', 24.99, 15, 'Next day delivery', 1, 'GF-OIL-001', 0, 24.99, 4.99),

-- Flour listings across all merchants
('listing_flour_001_fm', 'prod_flour_001', 'merchant_fresh_market', 4.99, 70, 'Today by 6pm', 0, 'FM-FLOUR-001', 0, 4.99, 0.00),
('listing_flour_001_qg', 'prod_flour_001', 'merchant_quick_grocery', 3.99, 90, 'Same day delivery', 0, 'QG-FLOUR-001', 20, 4.99, 2.99),
('listing_flour_001_op', 'prod_flour_001', 'merchant_organic_plus', 7.99, 30, 'Tomorrow by 2pm', 1, 'OP-FLOUR-001', 0, 7.99, 0.00),
('listing_flour_001_bm', 'prod_flour_001', 'merchant_budget_mart', 3.49, 120, '2-3 business days', 3, 'BM-FLOUR-001', 25, 4.99, 1.99),
('listing_flour_001_gf', 'prod_flour_001', 'merchant_gourmet_foods', 9.99, 20, 'Next day delivery', 1, 'GF-FLOUR-001', 0, 9.99, 4.99),

-- Sugar listings across all merchants
('listing_sugar_001_fm', 'prod_sugar_001', 'merchant_fresh_market', 3.99, 85, 'Today by 6pm', 0, 'FM-SUGAR-001', 0, 3.99, 0.00),
('listing_sugar_001_qg', 'prod_sugar_001', 'merchant_quick_grocery', 2.99, 110, 'Same day delivery', 0, 'QG-SUGAR-001', 25, 3.99, 2.99),
('listing_sugar_001_op', 'prod_sugar_001', 'merchant_organic_plus', 6.99, 35, 'Tomorrow by 2pm', 1, 'OP-SUGAR-001', 0, 6.99, 0.00),
('listing_sugar_001_bm', 'prod_sugar_001', 'merchant_budget_mart', 2.49, 140, '2-3 business days', 3, 'BM-SUGAR-001', 30, 3.99, 1.99),
('listing_sugar_001_gf', 'prod_sugar_001', 'merchant_gourmet_foods', 7.99, 25, 'Next day delivery', 1, 'GF-SUGAR-001', 0, 7.99, 4.99),

-- Dairy Products × All Merchants
-- Milk listings across all merchants
('listing_milk_001_fm', 'prod_milk_001', 'merchant_fresh_market', 4.99, 40, 'Today by 6pm', 0, 'FM-MILK-001', 0, 4.99, 0.00),
('listing_milk_001_qg', 'prod_milk_001', 'merchant_quick_grocery', 3.99, 60, 'Same day delivery', 0, 'QG-MILK-001', 20, 4.99, 2.99),
('listing_milk_001_op', 'prod_milk_001', 'merchant_organic_plus', 7.99, 25, 'Tomorrow by 2pm', 1, 'OP-MILK-001', 0, 7.99, 0.00),
('listing_milk_001_bm', 'prod_milk_001', 'merchant_budget_mart', 3.49, 80, '2-3 business days', 3, 'BM-MILK-001', 25, 4.99, 1.99),
('listing_milk_001_gf', 'prod_milk_001', 'merchant_gourmet_foods', 8.99, 15, 'Next day delivery', 1, 'GF-MILK-001', 0, 8.99, 4.99),

-- Cheese listings across all merchants
('listing_cheese_001_fm', 'prod_cheese_001', 'merchant_fresh_market', 8.99, 30, 'Today by 6pm', 0, 'FM-CHEESE-001', 0, 8.99, 0.00),
('listing_cheese_001_qg', 'prod_cheese_001', 'merchant_quick_grocery', 6.99, 45, 'Same day delivery', 0, 'QG-CHEESE-001', 20, 8.99, 2.99),
('listing_cheese_001_op', 'prod_cheese_001', 'merchant_organic_plus', 12.99, 20, 'Tomorrow by 2pm', 1, 'OP-CHEESE-001', 0, 12.99, 0.00),
('listing_cheese_001_bm', 'prod_cheese_001', 'merchant_budget_mart', 5.99, 50, '2-3 business days', 3, 'BM-CHEESE-001', 25, 8.99, 1.99),
('listing_cheese_001_gf', 'prod_cheese_001', 'merchant_gourmet_foods', 15.99, 12, 'Next day delivery', 1, 'GF-CHEESE-001', 0, 15.99, 4.99),

-- Eggs × All Merchants
-- Regular eggs listings across all merchants
('listing_eggs_001_fm', 'prod_eggs_001', 'merchant_fresh_market', 3.99, 60, 'Today by 6pm', 0, 'FM-EGGS-001', 0, 3.99, 0.00),
('listing_eggs_001_qg', 'prod_eggs_001', 'merchant_quick_grocery', 2.99, 80, 'Same day delivery', 0, 'QG-EGGS-001', 25, 3.99, 2.99),
('listing_eggs_001_op', 'prod_eggs_001', 'merchant_organic_plus', 5.99, 35, 'Tomorrow by 2pm', 1, 'OP-EGGS-001', 0, 5.99, 0.00),
('listing_eggs_001_bm', 'prod_eggs_001', 'merchant_budget_mart', 2.49, 100, '2-3 business days', 3, 'BM-EGGS-001', 30, 3.99, 1.99),
('listing_eggs_001_gf', 'prod_eggs_001', 'merchant_gourmet_foods', 6.99, 20, 'Next day delivery', 1, 'GF-EGGS-001', 0, 6.99, 4.99),

-- Organic eggs listings across all merchants
('listing_organic_eggs_001_fm', 'prod_organic_eggs_001', 'merchant_fresh_market', 6.99, 40, 'Today by 6pm', 0, 'FM-ORGEGGS-001', 0, 6.99, 0.00),
('listing_organic_eggs_001_qg', 'prod_organic_eggs_001', 'merchant_quick_grocery', 5.99, 50, 'Same day delivery', 0, 'QG-ORGEGGS-001', 15, 6.99, 2.99),
('listing_organic_eggs_001_op', 'prod_organic_eggs_001', 'merchant_organic_plus', 8.99, 30, 'Tomorrow by 2pm', 1, 'OP-ORGEGGS-001', 0, 8.99, 0.00),
('listing_organic_eggs_001_bm', 'prod_organic_eggs_001', 'merchant_budget_mart', 4.99, 60, '2-3 business days', 3, 'BM-ORGEGGS-001', 25, 6.99, 1.99),
('listing_organic_eggs_001_gf', 'prod_organic_eggs_001', 'merchant_gourmet_foods', 9.99, 15, 'Next day delivery', 1, 'GF-ORGEGGS-001', 0, 9.99, 4.99);

-- Note: In a real implementation, you would generate all 1000 combinations (200 products × 5 merchants)
-- This can be done programmatically with a script that creates listings for every product-merchant pair
-- with varying prices, stock levels, and delivery promises based on merchant characteristics