const sqlite3 = require('sqlite3').verbose();

// Database connection
const db = new sqlite3.Database('./ecommerce.db');

console.log('🔍 Checking for products with potentially mismatched images...');

// Get products where the image filename doesn't match the product name
db.all(`
  SELECT name, image_url 
  FROM products 
  WHERE image_url IS NOT NULL 
  AND image_url != ''
  AND image_url LIKE '%http://localhost:3002/images/Swagath/%'
`, (err, rows) => {
  if (err) {
    console.error('❌ Error querying database:', err);
    return;
  }
  
  console.log(`📊 Found ${rows.length} products with image URLs`);
  
  let mismatchCount = 0;
  let checkedCount = 0;
  
  rows.forEach((row, index) => {
    checkedCount++;
    
    // Extract filename from URL
    const filename = row.image_url.split('/images/Swagath/')[1];
    if (!filename) return;
    
    // Clean product name for comparison
    const cleanProductName = row.name
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
    
    // Clean filename for comparison (remove category prefix and extension)
    const cleanFilename = filename
      .replace(/^[^_]*_[^_]*_/, '') // Remove category prefix like "Beverages_1465_"
      .replace(/\.[^.]*$/, '') // Remove file extension
      .replace(/_/g, ' ')
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
    
    // Check if product name and filename are related
    const productWords = cleanProductName.split(' ').filter(word => word.length > 2);
    const filenameWords = cleanFilename.split(' ').filter(word => word.length > 2);
    
    // Count matching words
    let matchingWords = 0;
    productWords.forEach(word => {
      if (filenameWords.some(fWord => fWord.includes(word) || word.includes(fWord))) {
        matchingWords++;
      }
    });
    
    // If less than 30% of words match, it's likely a mismatch
    const matchPercentage = productWords.length > 0 ? (matchingWords / productWords.length) : 0;
    
    if (matchPercentage < 0.3 && productWords.length > 1) {
      console.log(`❌ Potential mismatch: "${row.name}"`);
      console.log(`   Image: ${filename}`);
      console.log(`   Match: ${Math.round(matchPercentage * 100)}%`);
      
      mismatchCount++;
      
      // Remove the mismatched image URL
      db.run("UPDATE products SET image_url = NULL WHERE name = ?", [row.name], (updateErr) => {
        if (updateErr) {
          console.error(`❌ Error updating ${row.name}:`, updateErr);
        } else {
          console.log(`✅ Removed mismatched image for: ${row.name}`);
        }
      });
    }
    
    // Check if this is the last item
    if (index === rows.length - 1) {
      setTimeout(() => {
        console.log('\n📈 Summary:');
        console.log(`   Products checked: ${checkedCount}`);
        console.log(`   Mismatched images found: ${mismatchCount}`);
        console.log('✅ Mismatch cleanup completed!');
        db.close();
      }, 2000);
    }
  });
});