const readline = require('readline');
const fs = require('fs');
const path = require('path');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function question(query) {
  return new Promise(resolve => rl.question(query, resolve));
}

async function setupAWS() {
  console.log('🚀 AWS S3 Setup Helper\n');
  
  try {
    console.log('Please provide your AWS credentials:');
    console.log('(You can get these from AWS IAM Console)\n');
    
    const accessKey = await question('AWS Access Key ID: ');
    const secretKey = await question('AWS Secret Access Key: ');
    const region = await question('AWS Region (default: us-east-1): ') || 'us-east-1';
    const bucketName = await question('S3 Bucket Name: ');
    
    // Read current .env file
    const envPath = path.join(__dirname, '../.env');
    let envContent = fs.readFileSync(envPath, 'utf8');
    
    // Update AWS configuration
    const awsConfig = `
# AWS S3 Configuration
AWS_ACCESS_KEY_ID=${accessKey}
AWS_SECRET_ACCESS_KEY=${secretKey}
AWS_REGION=${region}
S3_BUCKET_NAME=${bucketName}`;
    
    // Replace existing AWS config or add new one
    if (envContent.includes('AWS_ACCESS_KEY_ID')) {
      envContent = envContent.replace(
        /# AWS S3 Configuration[\s\S]*?S3_BUCKET_NAME=.*$/m,
        awsConfig.trim()
      );
    } else {
      envContent += awsConfig;
    }
    
    // Write back to .env
    fs.writeFileSync(envPath, envContent);
    
    console.log('\n✅ AWS credentials saved to .env file');
    console.log('\nNext steps:');
    console.log('1. Test connection: node scripts/testS3Connection.js');
    console.log('2. Run migration: npm run migrate-images');
    
  } catch (error) {
    console.error('❌ Setup failed:', error.message);
  } finally {
    rl.close();
  }
}

setupAWS();