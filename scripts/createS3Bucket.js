require('dotenv').config();
const AWS = require('aws-sdk');

// Configure AWS
AWS.config.update({
  accessKeyId: process.env.AWS_ACCESS_KEY_ID,
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  region: process.env.AWS_REGION || 'us-east-1'
});

const s3 = new AWS.S3();

async function createBucketIfNeeded() {
  const bucketName = process.env.S3_BUCKET_NAME;
  
  try {
    console.log(`🔍 Checking if bucket '${bucketName}' exists...`);
    
    // Try to check if bucket exists
    try {
      await s3.headBucket({ Bucket: bucketName }).promise();
      console.log(`✅ Bucket '${bucketName}' exists and is accessible!`);
      return true;
    } catch (error) {
      if (error.statusCode === 404) {
        console.log(`📦 Bucket '${bucketName}' doesn't exist. Creating it...`);
        
        // Create bucket
        await s3.createBucket({ 
          Bucket: bucketName,
          CreateBucketConfiguration: {
            LocationConstraint: process.env.AWS_REGION === 'us-east-1' ? undefined : process.env.AWS_REGION
          }
        }).promise();
        
        console.log(`✅ Bucket '${bucketName}' created successfully!`);
        
        // Set bucket policy for public read access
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
        
        console.log(`✅ Bucket policy set for public read access`);
        return true;
        
      } else {
        throw error;
      }
    }
    
  } catch (error) {
    console.error(`❌ Error with bucket '${bucketName}':`, error.message);
    
    if (error.code === 'BucketAlreadyExists') {
      console.log(`💡 Bucket name '${bucketName}' is already taken by someone else.`);
      console.log(`💡 Try a different name like: ${bucketName}-${Date.now()}`);
    } else if (error.code === 'InvalidAccessKeyId') {
      console.log(`💡 Invalid AWS Access Key ID. Please check your credentials.`);
    } else if (error.code === 'SignatureDoesNotMatch') {
      console.log(`💡 Invalid AWS Secret Access Key. Please check your credentials.`);
    }
    
    return false;
  }
}

createBucketIfNeeded();