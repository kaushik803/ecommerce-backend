require('dotenv').config();
const AWS = require('aws-sdk');

// Configure AWS
AWS.config.update({
  accessKeyId: process.env.AWS_ACCESS_KEY_ID,
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  region: process.env.AWS_REGION || 'us-east-1'
});

const s3 = new AWS.S3();

async function fixBucketAccess() {
  const bucketName = process.env.S3_BUCKET_NAME;
  
  try {
    console.log(`🔧 Fixing bucket access for '${bucketName}'...`);
    
    // First, disable block public access
    console.log('📝 Disabling block public access...');
    await s3.putPublicAccessBlock({
      Bucket: bucketName,
      PublicAccessBlockConfiguration: {
        BlockPublicAcls: false,
        IgnorePublicAcls: false,
        BlockPublicPolicy: false,
        RestrictPublicBuckets: false
      }
    }).promise();
    
    console.log('✅ Block public access disabled');
    
    // Wait a moment for the setting to propagate
    console.log('⏳ Waiting for settings to propagate...');
    await new Promise(resolve => setTimeout(resolve, 3000));
    
    // Now set the bucket policy
    console.log('📋 Setting bucket policy for public read access...');
    const bucketPolicy = {
      Version: "2012-10-17",
      Statement: [
        {
          Sid: "PublicReadGetObject",
          Effect: "Allow",
          Principal: "*",
          Action: "s3:GetObject",
          Resource: `arn:aws:s3:::${bucketName}/*`
        }
      ]
    };
    
    await s3.putBucketPolicy({
      Bucket: bucketName,
      Policy: JSON.stringify(bucketPolicy)
    }).promise();
    
    console.log('✅ Bucket policy set successfully!');
    console.log('🎉 Bucket is now ready for public image hosting!');
    
    // Test access
    console.log('🧪 Testing bucket access...');
    await s3.headBucket({ Bucket: bucketName }).promise();
    console.log('✅ Bucket access test passed!');
    
  } catch (error) {
    console.error('❌ Error fixing bucket access:', error.message);
    
    if (error.code === 'AccessDenied') {
      console.log('\n💡 The IAM user needs additional permissions:');
      console.log('   - s3:PutPublicAccessBlock');
      console.log('   - s3:PutBucketPolicy');
      console.log('\n🔧 Quick fix: Attach "AmazonS3FullAccess" policy to your IAM user');
    }
  }
}

fixBucketAccess();