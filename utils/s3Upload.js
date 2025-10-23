const AWS = require('aws-sdk');
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

// Configure AWS
AWS.config.update({
  accessKeyId: process.env.AWS_ACCESS_KEY_ID,
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  region: process.env.AWS_REGION || 'us-east-1'
});

const s3 = new AWS.S3();

class S3ImageUploader {
  constructor(bucketName) {
    this.bucketName = bucketName;
  }

  /**
   * Upload a single image to S3
   * @param {string} localFilePath - Path to local image file
   * @param {string} s3Key - S3 object key (path in bucket)
   * @param {Object} options - Upload options
   * @returns {Promise<string>} - S3 URL of uploaded image
   */
  async uploadImage(localFilePath, s3Key, options = {}) {
    try {
      // Check if file exists
      if (!fs.existsSync(localFilePath)) {
        throw new Error(`File not found: ${localFilePath}`);
      }

      // Optimize image if needed
      let imageBuffer;
      if (options.optimize) {
        imageBuffer = await this.optimizeImage(localFilePath, options);
      } else {
        imageBuffer = fs.readFileSync(localFilePath);
      }

      // Determine content type
      const ext = path.extname(localFilePath).toLowerCase();
      const contentType = this.getContentType(ext);

      // Upload parameters
      const uploadParams = {
        Bucket: this.bucketName,
        Key: s3Key,
        Body: imageBuffer,
        ContentType: contentType,
        CacheControl: 'max-age=31536000', // Cache for 1 year
        ...options.uploadParams
      };

      // Upload to S3
      const result = await s3.upload(uploadParams).promise();
      
      console.log(`✅ Uploaded: ${localFilePath} -> ${result.Location}`);
      return result.Location;

    } catch (error) {
      console.error(`❌ Failed to upload ${localFilePath}:`, error.message);
      throw error;
    }
  }

  /**
   * Optimize image using Sharp
   * @param {string} filePath - Path to image file
   * @param {Object} options - Optimization options
   * @returns {Promise<Buffer>} - Optimized image buffer
   */
  async optimizeImage(filePath, options = {}) {
    const {
      width = 800,
      height = 600,
      quality = 80,
      format = 'jpeg'
    } = options;

    return await sharp(filePath)
      .resize(width, height, { 
        fit: 'inside',
        withoutEnlargement: true 
      })
      .jpeg({ quality })
      .toBuffer();
  }

  /**
   * Get content type based on file extension
   * @param {string} ext - File extension
   * @returns {string} - MIME type
   */
  getContentType(ext) {
    const types = {
      '.jpg': 'image/jpeg',
      '.jpeg': 'image/jpeg',
      '.png': 'image/png',
      '.gif': 'image/gif',
      '.webp': 'image/webp'
    };
    return types[ext] || 'image/jpeg';
  }

  /**
   * Upload multiple images from a directory
   * @param {string} sourceDir - Source directory path
   * @param {string} s3Prefix - S3 prefix for uploaded files
   * @param {Object} options - Upload options
   * @returns {Promise<Array>} - Array of upload results
   */
  async uploadDirectory(sourceDir, s3Prefix = '', options = {}) {
    const results = [];
    const files = fs.readdirSync(sourceDir);
    
    // Filter image files
    const imageFiles = files.filter(file => {
      const ext = path.extname(file).toLowerCase();
      return ['.jpg', '.jpeg', '.png', '.gif', '.webp'].includes(ext);
    });

    console.log(`📁 Found ${imageFiles.length} images in ${sourceDir}`);

    // Upload with concurrency control
    const concurrency = options.concurrency || 5;
    const batches = [];
    
    for (let i = 0; i < imageFiles.length; i += concurrency) {
      batches.push(imageFiles.slice(i, i + concurrency));
    }

    for (const batch of batches) {
      const batchPromises = batch.map(async (file) => {
        const localPath = path.join(sourceDir, file);
        const s3Key = s3Prefix ? `${s3Prefix}/${file}` : file;
        
        try {
          const url = await this.uploadImage(localPath, s3Key, options);
          return {
            success: true,
            localPath,
            s3Key,
            url,
            filename: file
          };
        } catch (error) {
          return {
            success: false,
            localPath,
            s3Key,
            error: error.message,
            filename: file
          };
        }
      });

      const batchResults = await Promise.all(batchPromises);
      results.push(...batchResults);
      
      // Small delay between batches to avoid rate limiting
      if (batches.indexOf(batch) < batches.length - 1) {
        await new Promise(resolve => setTimeout(resolve, 100));
      }
    }

    return results;
  }

  /**
   * Check if S3 bucket exists and is accessible
   * @returns {Promise<boolean>}
   */
  async checkBucketAccess() {
    try {
      await s3.headBucket({ Bucket: this.bucketName }).promise();
      console.log(`✅ S3 bucket '${this.bucketName}' is accessible`);
      return true;
    } catch (error) {
      console.error(`❌ Cannot access S3 bucket '${this.bucketName}':`, error.message);
      return false;
    }
  }
}

module.exports = S3ImageUploader;