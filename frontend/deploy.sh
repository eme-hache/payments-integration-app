#!/bin/bash

# Load environment variables from .env.production
if [ -f .env.production ]; then
  export $(grep -v '^#' .env.production | xargs)
else
  echo ".env.production file not found!"
  exit 1
fi

if [ -z "$S3_BUCKET_NAME" ]; then
  echo "Error: S3_BUCKET_NAME is not set in .env.production"
  exit 1
fi

if [ -z "$CLOUDFRONT_DISTRIBUTION_ID" ]; then
  echo "Error: CLOUDFRONT_DISTRIBUTION_ID is not set in .env.production"
  exit 1
fi

echo "Building frontend for production..."
npm run build

echo "Deploying to S3 bucket: $S3_BUCKET_NAME..."
aws s3 sync dist/ s3://$S3_BUCKET_NAME/

echo "Invalidating CloudFront cache..."
aws cloudfront create-invalidation --distribution-id $CLOUDFRONT_DISTRIBUTION_ID --paths "/*"

echo "Deployment complete! 🚀"
