const fs = require('fs');
const path = require('path');
const { SQLiteDatabase } = require('./database/sqlite_setup');

// Initialize database
const db = new SQLiteDatabase('./ecommerce.db');

async function updateImagesFromCSV() {
  try {
    console.log('🔄 Starting image URL update from CSV...');
    
    // Read the CSV file
    const csvPath = path.join(__dirname, 'products_with_images.csv');
    const csvContent = fs.readFileSync(csvPath, 'utf-8');
    const lines = csvContent.split('\n');
    
    // Skip header and parse CSV
    const productImageMap = new Map();
    
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;
      
      // Split by comma, but handle commas in product names
      const lastCommaIndex = line.lastIndexOf(',');
      if (lastCommaIndex === -1) continue;
      
      const productName = line.substring(0, lastCommaIndex).trim();
      const imageUrl = line.substring(lastCommaIndex + 1).trim();
      
      // Store the mapping
      productImageMap.set(productName, imageUrl || null);
    }
    
    console.log(`📊 Parsed ${productImageMap.size} products from CSV`);
    
    // Get all products from database
    const allProducts = await db.query('SELECT id, name, image_url FROM products');
    console.log(`📊 Found ${allProducts.length} products in database`);
    
    let updatedCount = 0;
    let removedCount = 0;
    let addedCount = 0;
    
    // Update each product
    for (const product of allProducts) {
      const csvImageUrl = productImageMap.get(product.name);
      
      if (csvImageUrl !== undefined) {
        // Product exists in CSV
        if (csvImageUrl && csvImageUrl.startsWith('http')) {
          // Has valid image URL in CSV
          if (product.image_url !== csvImageUrl) {
            await db.run(
              'UPDATE products SET image_url = ? WHERE id = ?',
              [csvImageUrl, product.id]
            );
            addedCount++;
            console.log(`✅ Updated image for: ${product.name}`);
          }
        } else {
          // No image URL in CSV, remove existing one
          if (product.image_url) {
            await db.run(
              'UPDATE products SET image_url = NULL WHERE id = ?',
              [product.id]
            );
            removedCount++;
            console.log(`❌ Removed image for: ${product.name}`);
          }
        }
        updatedCount++;
      } else {
        // Product not found in CSV, remove image URL if exists
        if (product.image_url) {
          await db.run(
            'UPDATE products SET image_url = NULL WHERE id = ?',
            [product.id]
          );
          removedCount++;
          console.log(`❌ Removed image for (not in CSV): ${product.name}`);
        }
      }
    }
    
    console.log('\n📈 Update Summary:');
    console.log(`   • Total products processed: ${allProducts.length}`);
    console.log(`   • Products updated: ${updatedCount}`);
    console.log(`   • Images added/updated: ${addedCount}`);
    console.log(`   • Images removed: ${removedCount}`);
    
    // Verify the results
    const productsWithImages = await db.query(
      'SELECT COUNT(*) as count FROM products WHERE image_url IS NOT NULL AND image_url != ""'
    );
    const productsWithoutImages = await db.query(
      'SELECT COUNT(*) as count FROM products WHERE image_url IS NULL OR image_url = ""'
    );
    
    console.log('\n📊 Final Statistics:');
    console.log(`   • Products with images: ${productsWithImages[0].count}`);
    console.log(`   • Products without images: ${productsWithoutImages[0].count}`);
    
    console.log('\n✅ Image URL update completed successfully!');
    
  } catch (error) {
    console.error('❌ Error updating images from CSV:', error);
    throw error;
  } finally {
    db.close();
  }
}

// Run the update
if (require.main === module) {
  updateImagesFromCSV()
    .then(() => {
      console.log('🎉 Script completed successfully!');
      process.exit(0);
    })
    .catch((error) => {
      console.error('💥 Script failed:', error);
      process.exit(1);
    });
}

module.exports = { updateImagesFromCSV };