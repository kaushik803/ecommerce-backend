require('dotenv').config();
const path = require('path');
const fs = require('fs');
const S3ImageUploader = require('../utils/s3Upload');

async function testImageUpload() {
  try {
    console.log('🧪 Testing image upload with a few sample images...\n');

    const bucketName = process.env.S3_BUCKET_NAME;
    const uploader = new S3ImageUploader(bucketName);
    const sourceDir = path.join(__dirname, '../../Product details/Swagath');

    // Check if source directory exists
    if (!fs.existsSync(sourceDir)) {
      throw new Error(`Source directory not found: ${sourceDir}`);
    }

    // Get first 3 image files for testing
    const allFiles = fs.readdirSync(sourceDir);
    const imageFiles = allFiles.filter(file => {
      const ext = path.extname(file).toLowerCase();
      return ['.jpg', '.jpeg', '.png', '.gif', '.webp'].includes(ext);
    }).slice(0, 3); // Take only first 3 images

    console.log(`📁 Found ${allFiles.length} total files`);
    console.log(`🖼️  Testing with ${imageFiles.length} images:`);
    imageFiles.forEach((file, i) => console.log(`   ${i + 1}. ${file}`));
    console.log('');

    // Test upload each image
    const results = [];
    for (let i = 0; i < imageFiles.length; i++) {
      const file = imageFiles[i];
      const localPath = path.join(sourceDir, file);
      const s3Key = `test-uploads/${file}`;

      try {
        console.log(`📤 Uploading ${i + 1}/${imageFiles.length}: ${file}`);
        
        // Check file size
        const stats = fs.statSync(localPath);
        console.log(`   📏 Size: ${(stats.size / 1024).toFixed(1)} KB`);

        const url = await uploader.uploadImage(localPath, s3Key, {
          optimize: true,
          width: 800,
          height: 600,
          quality: 85
        });

        results.push({
          success: true,
          file,
          url,
          size: stats.size
        });

        console.log(`   ✅ Success: ${url}\n`);

      } catch (error) {
        console.log(`   ❌ Failed: ${error.message}\n`);
        results.push({
          success: false,
          file,
          error: error.message
        });
      }
    }

    // Summary
    const successful = results.filter(r => r.success);
    const failed = results.filter(r => !r.success);

    console.log('📊 TEST RESULTS:');
    console.log('================');
    console.log(`✅ Successful: ${successful.length}`);
    console.log(`❌ Failed: ${failed.length}`);

    if (successful.length > 0) {
      console.log('\n🎉 Successful uploads:');
      successful.forEach(r => {
        console.log(`   • ${r.file} → ${r.url}`);
      });
    }

    if (failed.length > 0) {
      console.log('\n💥 Failed uploads:');
      failed.forEach(r => {
        console.log(`   • ${r.file}: ${r.error}`);
      });
    }

    if (successful.length === imageFiles.length) {
      console.log('\n🚀 All test uploads successful! Ready for full migration.');
    } else if (successful.length > 0) {
      console.log('\n⚠️  Some uploads failed. Check errors above.');
    } else {
      console.log('\n🚨 All uploads failed. Check configuration and permissions.');
    }

  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

testImageUpload();