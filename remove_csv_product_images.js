const fs = require('fs');
const path = require('path');
const { SQLiteDatabase } = require('./database/sqlite_setup');

// Initialize database
const db = new SQLiteDatabase('./ecommerce.db');

async function removeCsvProductImages() {
  try {
    console.log('🔄 Removing image URLs for all products in CSV file...');
    
    // Read the CSV file
    const csvPath = path.join(__dirname, 'products_with_images.csv');
    const csvContent = fs.readFileSync(csvPath, 'utf-8');
    const lines = csvContent.split('\n');
    
    // Parse CSV and collect product names
    const csvProductNames = [];
    
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;
      
      // Split by comma, but handle commas in product names
      const lastCommaIndex = line.lastIndexOf(',');
      if (lastCommaIndex === -1) continue;
      
      const productName = line.substring(0, lastCommaIndex).trim();
      if (productName) {
        csvProductNames.push(productName);
      }
    }
    
    console.log(`📊 Found ${csvProductNames.length} products in CSV file`);
    
    // Get current count of products with images
    const beforeCount = await db.query(
      'SELECT COUNT(*) as count FROM products WHERE image_url IS NOT NULL AND image_url != ""'
    );
    console.log(`📊 Products with images before: ${beforeCount[0].count}`);
    
    let removedCount = 0;
    let notFoundCount = 0;
    
    // Remove image URLs for each product in the CSV
    for (const productName of csvProductNames) {
      const result = await db.run(
        'UPDATE products SET image_url = NULL WHERE name = ?',
        [productName]
      );
      
      if (result.changes > 0) {
        removedCount++;
        console.log(`❌ Removed image for: ${productName}`);
      } else {
        notFoundCount++;
        console.log(`⚠️  Product not found in database: ${productName}`);
      }
    }
    
    // Get final count of products with images
    const afterCount = await db.query(
      'SELECT COUNT(*) as count FROM products WHERE image_url IS NOT NULL AND image_url != ""'
    );
    
    console.log('\n📈 Removal Summary:');
    console.log(`   • Products in CSV: ${csvProductNames.length}`);
    console.log(`   • Images removed: ${removedCount}`);
    console.log(`   • Products not found: ${notFoundCount}`);
    console.log(`   • Products with images before: ${beforeCount[0].count}`);
    console.log(`   • Products with images after: ${afterCount[0].count}`);
    console.log(`   • Total images removed: ${beforeCount[0].count - afterCount[0].count}`);
    
    console.log('\n✅ Image URL removal completed successfully!');
    
  } catch (error) {
    console.error('❌ Error removing images:', error);
    throw error;
  } finally {
    db.close();
  }
}

// Run the removal
if (require.main === module) {
  removeCsvProductImages()
    .then(() => {
      console.log('🎉 Script completed successfully!');
      process.exit(0);
    })
    .catch((error) => {
      console.error('💥 Script failed:', error);
      process.exit(1);
    });
}

module.exports = { removeCsvProductImages };