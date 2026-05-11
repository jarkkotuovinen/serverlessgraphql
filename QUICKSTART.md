# Quick Start Guide

Get the Todo App running in 10 minutes!

## Step 1: Install Dependencies

```bash
# Install Serverless Framework globally
npm install -g serverless

# Configure AWS credentials (if not already done)
aws configure
# Enter: AWS Access Key ID, Secret Access Key, Region (us-east-1), Output format (json)
```

## Step 2: Deploy Backend

```bash
cd backend
npm install
npm run deploy:dev
```

**⚠️ IMPORTANT**: Copy the output values:
```
UserPoolId: us-east-1_XXXXXXX
UserPoolClientId: xxxxxxxxxxxxxxxxxxxxx
ApiEndpoint: https://xxxxxx.execute-api.us-east-1.amazonaws.com/dev
```

## Step 3: Configure Frontend

```bash
cd ../frontend
npm install

# Create .env.local file
cat > .env.local << EOF
NEXT_PUBLIC_AWS_REGION=us-east-1
NEXT_PUBLIC_USER_POOL_ID=us-east-1_XXXXXXX
NEXT_PUBLIC_USER_POOL_CLIENT_ID=xxxxxxxxxxxxxxxxxxxxx
NEXT_PUBLIC_GRAPHQL_ENDPOINT=https://xxxxxx.execute-api.us-east-1.amazonaws.com/dev/graphql
EOF
```

**Replace the X's with your actual values from Step 2!**

## Step 4: Run the App

```bash
npm run dev
```

Open http://localhost:3000

## Step 5: Test It Out

1. Click "Sign up" to create an account
2. Use your email and a password (min 8 chars, uppercase, lowercase, number)
3. Check your email for verification code (or AWS Console → Cognito → Users)
4. After verification, sign in
5. Create some todos!

## Common Issues

### "Unauthorized" error
- Make sure your `.env.local` has the correct values
- Restart the Next.js dev server after changing `.env.local`

### Backend deployment fails
- Check AWS credentials: `aws sts get-caller-identity`
- Ensure you have permissions to create Lambda, API Gateway, DynamoDB, Cognito

### Can't sign in after sign up
- Check email for verification link
- Or go to AWS Console → Cognito → Users → Your email → Confirm user

## Cleanup (Delete Everything)

```bash
cd backend
npm run remove
```

This will delete all AWS resources created by the app.

## Next Steps

- Review the `README.md` for detailed architecture information
- Check out the code to understand the patterns used
- Try adding new features (search, filtering, priorities, etc.)
- Deploy to production with `npm run deploy:prod`

## Getting Help

If you run into issues:
1. Check CloudWatch Logs in AWS Console
2. Review browser console for frontend errors
3. Verify environment variables are set correctly
4. Ensure AWS credentials have proper permissions
