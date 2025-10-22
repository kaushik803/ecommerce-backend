const fs = require('fs');
const path = require('path');
const { SQLiteDatabase } = require('./database/sqlite_setup');

// Initialize database
const db = new SQLiteDatabase('./ecommerce.db');

async function findMissingProducts() {
  try {
    console.log('🔍 Finding products with images that are not in CSV...');
    
    // Read the CSV file
    const csvPath = path.join(__dirname, 'products_with_images.csv');
    const csvContent = fs.readFileSync(csvPath, 'utf-8');
    const lines = csvContent.split('\n');
    
    // Parse CSV and create a set of product names
    const csvProductNames = new Set();
    
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;
      
      const lastCommaIndex = line.lastIndexOf(',');
      if (lastCommaIndex === -1) continue;
      
      const productName = line.substring(0, lastCommaIndex).trim();
      csvProductNames.add(productName);
    }
    
    console.log(`📊 Found ${csvProductNames.size} products in CSV`);
    
    // Get all products from database that have image URLs
    const productsWithImages = await db.query(
      'SELECT id, name, image_url FROM products WHERE image_url IS NOT NULL AND image_url != ""'
    );
    
    console.log(`📊 Found ${productsWithImages.length} products with images in database`);
    
    // Find products that have images but are not in CSV
    const missingProducts = [];
    
    for (const product of productsWithImages) {
      if (!csvProductNames.has(product.name)) {
        missingProducts.push(product);
      }
    }
    
    console.log(`\n❌ Found ${missingProducts.length} products with images that are NOT in CSV:`);
    
    for (const product of missingProducts) {
      console.log(`   • ${product.name}`);
      
      // Remove the image URL
      await db.run('UPDATE products SET image_url = NULL WHERE id = ?', [product.id]);
    }
    
    if (missingProducts.length > 0) {
      console.log(`\n✅ Removed image URLs from ${missingProducts.length} products`);
    } else {
      console.log('\n✅ No products found with incorrect image URLs');
    }
    
  } catch (error) {
    console.error('❌ Error finding missing products:', error);
    throw error;
  } finally {
    db.close();
  }
}

// Run the check
if (require.main === module) {
  findMissingProducts()
    .then(() => {
      console.log('🎉 Check completed successfully!');
      process.exit(0);
    })
    .catch((error) => {
      console.error('💥 Check failed:', error);
      process.exit(1);
    });
}

module.exports = { findMissingProducts };