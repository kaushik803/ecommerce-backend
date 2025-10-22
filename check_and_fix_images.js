const fs = require('fs');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();

// Database connection
const db = new sqlite3.Database('./ecommerce.db');

// Path to images directory
const imagesPath = path.join(__dirname, '..', 'Product details', 'Swagath');

console.log('🔍 Checking image URLs in database...');
console.log('📁 Images directory:', imagesPath);

// Function to check if image file exists
function imageExists(imageUrl) {
  if (!imageUrl || !imageUrl.includes('/images/Swagath/')) {
    return false;
  }
  
  // Extract filename from URL
  const filename = imageUrl.split('/images/Swagath/')[1];
  if (!filename) return false;
  
  const fullPath = path.join(imagesPath, filename);
  return fs.existsSync(fullPath);
}

// Get all products with image URLs
db.all("SELECT id, name, image_url FROM products WHERE image_url IS NOT NULL AND image_url != ''", (err, rows) => {
  if (err) {
    console.error('❌ Error querying database:', err);
    return;
  }
  
  console.log(`📊 Found ${rows.length} products with image URLs`);
  
  let checkedCount = 0;
  let removedCount = 0;
  let validCount = 0;
  
  rows.forEach((row, index) => {
    const exists = imageExists(row.image_url);
    checkedCount++;
    
    if (!exists) {
      console.log(`❌ Missing image for "${row.name}": ${row.image_url}`);
      
      // Remove the image URL from database
      db.run("UPDATE products SET image_url = NULL WHERE id = ?", [row.id], (updateErr) => {
        if (updateErr) {
          console.error(`❌ Error updating product ${row.id}:`, updateErr);
        } else {
          removedCount++;
          console.log(`✅ Removed image URL for: ${row.name}`);
        }
        
        // Check if this is the last item
        if (index === rows.length - 1) {
          setTimeout(() => {
            console.log('\n📈 Summary:');
            console.log(`   Total products checked: ${checkedCount}`);
            console.log(`   Valid images: ${validCount}`);
            console.log(`   Invalid images removed: ${removedCount}`);
            console.log('✅ Image cleanup completed!');
            db.close();
          }, 1000);
        }
      });
    } else {
      validCount++;
      console.log(`✅ Valid image for "${row.name}"`);
      
      // Check if this is the last item
      if (index === rows.length - 1) {
        setTimeout(() => {
          console.log('\n📈 Summary:');
          console.log(`   Total products checked: ${checkedCount}`);
          console.log(`   Valid images: ${validCount}`);
          console.log(`   Invalid images removed: ${removedCount}`);
          console.log('✅ Image cleanup completed!');
          db.close();
        }, 1000);
      }
    }
  });
});