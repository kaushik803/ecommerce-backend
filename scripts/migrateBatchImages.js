require('dotenv').config();
const path = require('path');
const fs = require('fs');
const S3ImageUploader = require('../utils/s3Upload');
const { SQLiteDatabase } = require('../database/sqlite_setup');

class BatchImageMigration {
  constructor(batchSize = 10) {
    this.bucketName = process.env.S3_BUCKET_NAME;
    this.s3Uploader = new S3ImageUploader(this.bucketName);
    this.db = new SQLiteDatabase('./ecommerce.db');
    this.sourceDir = path.join(__dirname, '../../Product details/Swagath');
    this.batchSize = batchSize;
  }

  async migrateBatch() {
    try {
      console.log(`🚀 Starting batch migration (${this.batchSize} images)...\n`);

      // Get products from database
      const products = await this.getProductsWithImages();
      console.log(`📊 Found ${products.length} products with images in database`);

      // Limit to batch size
      const batchProducts = products.slice(0, this.batchSize);
      console.log(`📦 Processing batch of ${batchProducts.length} products\n`);

      // Upload images
      const results = await this.uploadProductImages(batchProducts);

      // Update database
      await this.updateDatabaseUrls(results);

      // Generate report
      this.generateReport(results);

      console.log('\n✅ Batch migration completed!');

    } catch (error) {
      console.error('\n❌ Batch migration failed:', error.message);
    }
  }

  async getProductsWithImages() {
    const query = `
      SELECT id, name, image_url, category
      FROM products 
      WHERE image_url IS NOT NULL 
      AND image_url != ''
      AND image_url NOT LIKE 'https://%'
      ORDER BY category, name
      LIMIT 50
    `;
    
    return await this.db.query(query);
  }

  async uploadProductImages(products) {
    const results = [];
    const imageFiles = fs.readdirSync(this.sourceDir);
    
    console.log('📤 Starting image uploads...\n');

    for (let i = 0; i < products.length; i++) {
      const product = products[i];
      
      try {
        console.log(`📤 Processing ${i + 1}/${products.length}: ${product.name}`);
        
        // Find matching image file
        const imageFile = this.findImageFile(product, imageFiles);
        
        if (!imageFile) {
          console.log(`   ⚠️  No image file found`);
          results.push({
            productId: product.id,
            productName: product.name,
            category: product.category,
            success: false,
            error: 'Image file not found',
            oldUrl: product.image_url
          });
          continue;
        }

        console.log(`   📁 Found image: ${imageFile}`);

        // Generate S3 key
        const s3Key = this.generateS3Key(product, imageFile);
        const localPath = path.join(this.sourceDir, imageFile);

        // Check file size
        const stats = fs.statSync(localPath);
        console.log(`   📏 Size: ${(stats.size / 1024).toFixed(1)} KB`);

        // Upload to S3
        const s3Url = await this.s3Uploader.uploadImage(localPath, s3Key, {
          optimize: true,
          width: 800,
          height: 600,
          quality: 85
        });

        console.log(`   ✅ Uploaded: ${s3Url}\n`);

        results.push({
          productId: product.id,
          productName: product.name,
          category: product.category,
          success: true,
          oldUrl: product.image_url,
          newUrl: s3Url,
          s3Key,
          imageFile
        });

      } catch (error) {
        console.log(`   ❌ Failed: ${error.message}\n`);
        results.push({
          productId: product.id,
          productName: product.name,
          category: product.category,
          success: false,
          error: error.message,
          oldUrl: product.image_url
        });
      }
    }

    return results;
  }

  findImageFile(product, imageFiles) {
    // Try exact match with product name
    const productNameClean = product.name.toLowerCase().replace(/[^a-z0-9]/gi, '_');
    let match = imageFiles.find(file => 
      file.toLowerCase().includes(productNameClean)
    );
    
    if (match) return match;

    // Try matching by image_url filename
    if (product.image_url) {
      const urlParts = product.image_url.split('/');
      const filename = urlParts[urlParts.length - 1];
      match = imageFiles.find(file => file === filename);
      if (match) return match;
    }

    // Try fuzzy matching with product words
    const productWords = product.name.toLowerCase().split(/\s+/);
    const matches = imageFiles.filter(file => {
      const fileName = file.toLowerCase();
      return productWords.some(word => 
        word.length > 3 && fileName.includes(word)
      );
    });

    return matches.length > 0 ? matches[0] : null;
  }

  generateS3Key(product, imageFile) {
    const category = product.category.replace(/[^a-z0-9]/gi, '_').toLowerCase();
    const ext = path.extname(imageFile);
    const baseName = path.basename(imageFile, ext);
    
    return `products/${category}/${baseName}${ext}`;
  }

  async updateDatabaseUrls(results) {
    console.log('📝 Updating database with S3 URLs...');
    
    const successful = results.filter(r => r.success);
    let updated = 0;

    for (const result of successful) {
      try {
        await this.db.run(
          'UPDATE products SET image_url = ? WHERE id = ?',
          [result.newUrl, result.productId]
        );
        updated++;
      } catch (error) {
        console.error(`Failed to update product ${result.productId}:`, error.message);
      }
    }

    console.log(`✅ Updated ${updated} product records in database`);
  }

  generateReport(results) {
    const successful = results.filter(r => r.success);
    const failed = results.filter(r => !r.success);

    console.log('\n📊 BATCH MIGRATION REPORT');
    console.log('=========================');
    console.log(`Total products processed: ${results.length}`);
    console.log(`Successfully migrated: ${successful.length}`);
    console.log(`Failed migrations: ${failed.length}`);

    if (successful.length > 0) {
      console.log('\n✅ Successful migrations:');
      successful.forEach(item => {
        console.log(`  • ${item.productName} → ${item.newUrl}`);
      });
    }

    if (failed.length > 0) {
      console.log('\n❌ Failed migrations:');
      failed.forEach(item => {
        console.log(`  • ${item.productName}: ${item.error}`);
      });
    }

    // Save report
    const reportPath = path.join(__dirname, '../reports/batch-migration-report.json');
    const reportDir = path.dirname(reportPath);
    
    if (!fs.existsSync(reportDir)) {
      fs.mkdirSync(reportDir, { recursive: true });
    }

    fs.writeFileSync(reportPath, JSON.stringify({
      timestamp: new Date().toISOString(),
      batchSize: this.batchSize,
      summary: {
        total: results.length,
        successful: successful.length,
        failed: failed.length
      },
      results
    }, null, 2));

    console.log(`\n📄 Detailed report saved to: ${reportPath}`);
  }
}

// Run batch migration
const batchSize = process.argv[2] ? parseInt(process.argv[2]) : 10;
const migration = new BatchImageMigration(batchSize);
migration.migrateBatch().catch(console.error);