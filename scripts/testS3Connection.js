require('dotenv').config();
const S3ImageUploader = require('../utils/s3Upload');

async function testS3Connection() {
  try {
    console.log('🧪 Testing S3 connection...\n');

    // Check environment variables
    const required = ['AWS_ACCESS_KEY_ID', 'AWS_SECRET_ACCESS_KEY', 'S3_BUCKET_NAME'];
    const missing = required.filter(key => !process.env[key]);
    
    if (missing.length > 0) {
      console.error('❌ Missing environment variables:', missing.join(', '));
      console.log('\n💡 Make sure to:');
      console.log('1. Copy .env.example to .env');
      console.log('2. Fill in your AWS credentials');
      return;
    }

    console.log('✅ Environment variables found');
    console.log(`📦 Bucket: ${process.env.S3_BUCKET_NAME}`);
    console.log(`🌍 Region: ${process.env.AWS_REGION || 'us-east-1'}\n`);

    // Test S3 connection
    const uploader = new S3ImageUploader(process.env.S3_BUCKET_NAME);
    const hasAccess = await uploader.checkBucketAccess();

    if (hasAccess) {
      console.log('\n🎉 S3 connection successful!');
      console.log('You can now run the image migration.');
    } else {
      console.log('\n❌ S3 connection failed.');
      console.log('\n💡 Troubleshooting:');
      console.log('1. Check your AWS credentials');
      console.log('2. Verify bucket name and region');
      console.log('3. Ensure bucket exists and you have access');
    }

  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

testS3Connection();