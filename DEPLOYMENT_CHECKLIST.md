# Deployment Checklist

Use this checklist when deploying the Todo App to ensure nothing is missed.

## Pre-Deployment

### Local Environment Setup

- [ ] Node.js 18+ installed (`node --version`)
- [ ] npm installed and updated (`npm --version`)
- [ ] AWS CLI installed (`aws --version`)
- [ ] AWS credentials configured (`aws configure`)
- [ ] Serverless Framework installed globally (`serverless --version`)

### AWS Account Preparation

- [ ] AWS account created and active
- [ ] IAM user created with programmatic access
- [ ] IAM user has required permissions:
  - [ ] Lambda (create, update, delete functions)
  - [ ] API Gateway (create, manage APIs)
  - [ ] DynamoDB (create, manage tables)
  - [ ] Cognito (create, manage user pools)
  - [ ] CloudFormation (create, update, delete stacks)
  - [ ] IAM (create roles and policies)
  - [ ] CloudWatch Logs (create log groups)
  - [ ] S3 (for Serverless deployment artifacts)

### Code Review

- [ ] All TypeScript files compile without errors
- [ ] No console.log statements in production code (or proper logging setup)
- [ ] Environment variables are not hardcoded
- [ ] Secrets are not committed to git
- [ ] .gitignore includes .env files

## Backend Deployment

### Step 1: Install Dependencies

```bash
cd backend
npm install
```

- [ ] All dependencies installed successfully
- [ ] No security vulnerabilities (`npm audit`)

### Step 2: Review Configuration

Edit `serverless.yml`:

- [ ] Service name is unique
- [ ] AWS region is correct
- [ ] Stage names are appropriate (dev, staging, prod)
- [ ] DynamoDB billing mode is set (PAY_PER_REQUEST or PROVISIONED)
- [ ] Lambda memory and timeout are configured
- [ ] CORS settings are appropriate

### Step 3: Deploy to Development

```bash
npm run deploy:dev
```

- [ ] Deployment successful
- [ ] CloudFormation stack created
- [ ] All resources visible in AWS Console

### Step 4: Capture Output Values

From deployment output, copy:

- [ ] **API Endpoint**: `https://xxxxxx.execute-api.region.amazonaws.com/dev`
- [ ] **UserPoolId**: `region_XXXXXXXXX`
- [ ] **UserPoolClientId**: `xxxxxxxxxxxxxxxxxxxxxxxxxx`

### Step 5: Verify Backend Resources

In AWS Console:

**Lambda:**
- [ ] Function `todo-app-api-dev-graphql` exists
- [ ] Function has correct IAM role
- [ ] Function has correct environment variables

**DynamoDB:**
- [ ] Table `todo-app-api-todos-dev` exists
- [ ] Table has correct key schema (userId, id)
- [ ] GSI `createdAtIndex` exists
- [ ] Billing mode is PAY_PER_REQUEST

**API Gateway:**
- [ ] REST API exists
- [ ] `/graphql` endpoint configured
- [ ] Cognito authorizer configured
- [ ] CORS enabled

**Cognito:**
- [ ] User Pool exists
- [ ] Email verification enabled
- [ ] Password policy configured
- [ ] App Client exists (no secret)

### Step 6: Test Backend

```bash
# Test GraphQL endpoint (should return 401 without auth)
curl -X POST https://your-api.../dev/graphql \
  -H "Content-Type: application/json" \
  -d '{"query": "{ __typename }"}'
```

- [ ] Endpoint responds (even with 401)
- [ ] CORS headers present

## Frontend Deployment

### Step 1: Install Dependencies

```bash
cd frontend
npm install
```

- [ ] All dependencies installed successfully
- [ ] No security vulnerabilities

### Step 2: Configure Environment

Create `.env.local` from `.env.example`:

```bash
cp .env.example .env.local
```

Edit `.env.local`:

- [ ] `NEXT_PUBLIC_AWS_REGION` matches backend region
- [ ] `NEXT_PUBLIC_USER_POOL_ID` from backend output
- [ ] `NEXT_PUBLIC_USER_POOL_CLIENT_ID` from backend output
- [ ] `NEXT_PUBLIC_GRAPHQL_ENDPOINT` from backend output (add `/graphql`)

### Step 3: Test Locally

```bash
npm run dev
```

- [ ] App starts without errors
- [ ] Navigate to http://localhost:3000
- [ ] Sign up page loads
- [ ] No console errors

### Step 4: Create Test User

- [ ] Create account with valid email
- [ ] Check email for verification code
- [ ] Verify user in Cognito Console if needed
- [ ] Sign in successfully
- [ ] Create a test todo
- [ ] Toggle todo completion
- [ ] Delete todo

### Step 5: Production Build

```bash
npm run build
```

- [ ] Build completes successfully
- [ ] No TypeScript errors
- [ ] No linting errors
- [ ] Build output shows optimized pages

## Post-Deployment Verification

### Backend Health Check

- [ ] CloudWatch logs show successful invocations
- [ ] No error patterns in logs
- [ ] Lambda execution duration is acceptable (< 1000ms)
- [ ] DynamoDB queries are fast (< 50ms)

### Frontend Health Check

- [ ] App loads in production mode
- [ ] Authentication works
- [ ] CRUD operations work
- [ ] Optimistic updates function correctly
- [ ] Error handling works (disconnect network, try operation)

### Security Verification

- [ ] API requires authentication (test without token → 401)
- [ ] Users can only access their own data
- [ ] SQL injection attempts fail (N/A for NoSQL, but test malformed inputs)
- [ ] XSS attempts are sanitized
- [ ] CORS is properly configured (only allow your domain)

### Performance Testing

- [ ] Initial page load < 3 seconds
- [ ] GraphQL queries < 500ms
- [ ] Optimistic updates feel instant
- [ ] No memory leaks (check browser DevTools)

## Production Deployment

### Additional Considerations

- [ ] Use environment-specific stages (prod vs dev)
- [ ] Set up CloudWatch alarms:
  - [ ] Lambda errors > threshold
  - [ ] API Gateway 5xx errors
  - [ ] DynamoDB throttling
- [ ] Configure custom domain (optional)
- [ ] Set up CloudFront CDN (optional)
- [ ] Enable API Gateway caching (optional)
- [ ] Configure Lambda provisioned concurrency (optional)

### Deploy to Production

```bash
cd backend
npm run deploy:prod

cd ../frontend
# Update .env.production with prod values
npm run build
```

- [ ] Production backend deployed
- [ ] Production frontend built
- [ ] All tests pass in production
- [ ] Monitoring configured

## Monitoring Setup

### CloudWatch Dashboards

Create dashboard with:

- [ ] Lambda invocations
- [ ] Lambda errors
- [ ] Lambda duration
- [ ] DynamoDB read/write capacity
- [ ] API Gateway requests
- [ ] API Gateway latency

### CloudWatch Alarms

Set up alarms for:

- [ ] Lambda error rate > 5%
- [ ] API Gateway 5xx errors > 10 in 5 minutes
- [ ] Lambda throttles > 0
- [ ] DynamoDB read throttles > 0
- [ ] Lambda concurrent executions > 80% of limit

### Log Insights Queries

Saved queries:

- [ ] Recent errors
- [ ] Slow queries (> 1000ms)
- [ ] Most active users
- [ ] Failed authentication attempts

## Rollback Plan

If something goes wrong:

### Backend Rollback

```bash
cd backend
serverless rollback --timestamp <timestamp>
```

- [ ] Know how to find previous deployment timestamp
- [ ] Test rollback in dev environment first

### Frontend Rollback

```bash
cd frontend
git revert HEAD
npm run build
```

- [ ] Keep previous build artifacts
- [ ] Document rollback procedure

## Documentation

- [ ] Update README with actual deployment URLs
- [ ] Document any configuration changes
- [ ] Update .env.example if new variables added
- [ ] Screenshot working app for portfolio
- [ ] Record demo video (optional)

## Clean Up (When Done Testing)

To avoid AWS charges:

```bash
cd backend
npm run remove
```

This will delete:
- [ ] Lambda functions
- [ ] API Gateway
- [ ] DynamoDB tables
- [ ] Cognito User Pool
- [ ] CloudWatch log groups
- [ ] IAM roles

**Warning**: This is irreversible! Export any data you want to keep first.

## Troubleshooting

### Common Issues

**Issue**: Deployment fails with "Access Denied"
- [ ] Check AWS credentials: `aws sts get-caller-identity`
- [ ] Verify IAM permissions
- [ ] Check for typos in region

**Issue**: Lambda timeout
- [ ] Increase timeout in serverless.yml
- [ ] Check DynamoDB table exists and is accessible
- [ ] Review CloudWatch logs for specific errors

**Issue**: CORS errors in browser
- [ ] Verify CORS configuration in serverless.yml
- [ ] Check API Gateway CORS settings
- [ ] Ensure OPTIONS method is enabled

**Issue**: "Unauthorized" from API
- [ ] Verify Cognito User Pool ID is correct
- [ ] Check JWT token is being sent in headers
- [ ] Verify API Gateway authorizer is configured
- [ ] Check user is confirmed in Cognito

**Issue**: Frontend can't connect
- [ ] Verify GraphQL endpoint URL is correct
- [ ] Check environment variables are loaded
- [ ] Restart Next.js dev server after changing .env
- [ ] Check browser console for network errors

## Success Criteria

Deployment is successful when:

- [ ] Users can sign up and verify email
- [ ] Users can sign in and get authenticated
- [ ] Users can create, read, update, delete todos
- [ ] Optimistic updates work correctly
- [ ] No console errors
- [ ] No CloudWatch errors
- [ ] Performance is acceptable
- [ ] Security is verified
- [ ] Monitoring is in place

## Next Steps After Deployment

- [ ] Share demo link with team/recruiter
- [ ] Prepare presentation of architecture
- [ ] Document learnings and challenges
- [ ] Consider additional features (search, tags, priorities)
- [ ] Implement CI/CD pipeline
- [ ] Add comprehensive testing
- [ ] Performance optimization

---

**Remember**: Always test in development before deploying to production!
