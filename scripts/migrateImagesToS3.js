const path = require('path');
const fs = require('fs');
require('dotenv').config();
const S3ImageUploader = require('../utils/s3Upload');
const { SQLiteDatabase } = require('../database/sqlite_setup');

class ImageMigrationService {
  constructor() {
    this.bucketName = process.env.S3_BUCKET_NAME;
    this.s3Uploader = new S3ImageUploader(this.bucketName);
    this.db = new SQLiteDatabase('./ecommerce.db');
    this.sourceDir = path.join(__dirname, '../../Product details/Swagath');
  }

  /**
   * Main migration function
   */
  async migrate() {
    try {
      console.log('🚀 Starting image migration to S3...\n');

      // Validate environment
      await this.validateEnvironment();

      // Check S3 access
      const hasAccess = await this.s3Uploader.checkBucketAccess();
      if (!hasAccess) {
        throw new Error('Cannot access S3 bucket. Please check your AWS credentials and bucket name.');
      }

      // Get current products from database
      const products = await this.getProductsWithImages();
      console.log(`📊 Found ${products.length} products with images in database\n`);

      // Upload images to S3
      const uploadResults = await this.uploadProductImages(products);

      // Update database with S3 URLs
      await this.updateDatabaseUrls(uploadResults);

      // Generate migration report
      this.generateReport(uploadResults);

      console.log('\n✅ Image migration completed successfully!');

    } catch (error) {
      console.error('\n❌ Migration failed:', error.message);
      process.exit(1);
    }
  }

  /**
   * Validate environment variables
   */
  async validateEnvironment() {
    const required = [
      'AWS_ACCESS_KEY_ID',
      'AWS_SECRET_ACCESS_KEY',
      'S3_BUCKET_NAME'
    ];

    const missing = required.filter(key => !process.env[key]);
    
    if (missing.length > 0) {
      throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
    }

    if (!fs.existsSync(this.sourceDir)) {
      throw new Error(`Source directory not found: ${this.sourceDir}`);
    }

    console.log('✅ Environment validation passed');
  }

  /**
   * Get products that have local image references
   */
  async getProductsWithImages() {
    const query = `
      SELECT id, name, image_url, category
      FROM products 
      WHERE image_url IS NOT NULL 
      AND image_url != ''
      AND image_url NOT LIKE 'https://%'
      ORDER BY category, name
    `;
    
    return await this.db.query(query);
  }

  /**
   * Upload product images to S3
   */
  async uploadProductImages(products) {
    const results = [];
    const imageFiles = fs.readdirSync(this.sourceDir);
    
    console.log('📤 Starting image uploads...\n');

    for (const product of products) {
      try {
        // Find matching image file
        const imageFile = this.findImageFile(product, imageFiles);
        
        if (!imageFile) {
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

        // Generate S3 key
        const s3Key = this.generateS3Key(product, imageFile);
        const localPath = path.join(this.sourceDir, imageFile);

        // Upload to S3
        const s3Url = await this.s3Uploader.uploadImage(localPath, s3Key, {
          optimize: true,
          width: 800,
          height: 600,
          quality: 85
        });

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

  /**
   * Find matching image file for a product
   */
  findImageFile(product, imageFiles) {
    // Try exact match first
    let exactMatch = imageFiles.find(file => 
      file.toLowerCase().includes(product.name.toLowerCase().replace(/[^a-z0-9]/gi, '_'))
    );
    
    if (exactMatch) return exactMatch;

    // Try matching by image_url if it contains filename
    if (product.image_url) {
      const urlParts = product.image_url.split('/');
      const filename = urlParts[urlParts.length - 1];
      exactMatch = imageFiles.find(file => file === filename);
      if (exactMatch) return exactMatch;
    }

    // Try fuzzy matching
    const productWords = product.name.toLowerCase().split(/\s+/);
    const matches = imageFiles.filter(file => {
      const fileName = file.toLowerCase();
      return productWords.some(word => 
        word.length > 3 && fileName.includes(word)
      );
    });

    return matches.length > 0 ? matches[0] : null;
  }

  /**
   * Generate S3 key for product image
   */
  generateS3Key(product, imageFile) {
    const category = product.category.replace(/[^a-z0-9]/gi, '_').toLowerCase();
    const ext = path.extname(imageFile);
    const baseName = path.basename(imageFile, ext);
    
    return `products/${category}/${baseName}${ext}`;
  }

  /**
   * Update database with new S3 URLs
   */
  async updateDatabaseUrls(results) {
    console.log('\n📝 Updating database with S3 URLs...');
    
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

  /**
   * Generate migration report
   */
  generateReport(results) {
    const successful = results.filter(r => r.success);
    const failed = results.filter(r => !r.success);

    console.log('\n📊 MIGRATION REPORT');
    console.log('==================');
    console.log(`Total products processed: ${results.length}`);
    console.log(`Successfully migrated: ${successful.length}`);
    console.log(`Failed migrations: ${failed.length}`);

    if (failed.length > 0) {
      console.log('\n❌ Failed migrations:');
      failed.forEach(item => {
        console.log(`  - ${item.productName}: ${item.error}`);
      });
    }

    // Save detailed report to file
    const reportPath = path.join(__dirname, '../reports/migration-report.json');
    const reportDir = path.dirname(reportPath);
    
    if (!fs.existsSync(reportDir)) {
      fs.mkdirSync(reportDir, { recursive: true });
    }

    fs.writeFileSync(reportPath, JSON.stringify({
      timestamp: new Date().toISOString(),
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

// Run migration if called directly
if (require.main === module) {
  const migration = new ImageMigrationService();
  migration.migrate().catch(console.error);
}

module.exports = ImageMigrationService;