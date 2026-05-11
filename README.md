# Todo App - Full Stack Serverless Application

A production-ready todo application demonstrating modern full-stack development with Next.js, TypeScript, Redux, GraphQL, and AWS Serverless technologies.

## Tech Stack

### Frontend
- **Next.js 14** - React framework with App Router
- **TypeScript** - Type-safe development
- **Redux Toolkit** - State management with optimistic updates
- **Apollo Client** - GraphQL client
- **Tailwind CSS** - Utility-first styling
- **AWS Cognito** - User authentication

### Backend
- **AWS Lambda** - Serverless compute
- **AWS API Gateway** - REST API management
- **GraphQL (Apollo Server)** - Query language and runtime
- **DynamoDB** - NoSQL database
- **AWS Cognito** - User pool management
- **Serverless Framework** - Infrastructure as Code

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                         Frontend                             │
│  Next.js + Redux + Apollo Client + Tailwind CSS             │
│                                                              │
│  - Optimistic UI updates                                     │
│  - Server-side rendering                                     │
│  - Client-side state management                              │
└────────────────────┬────────────────────────────────────────┘
                     │
                     │ HTTPS + JWT
                     │
┌────────────────────▼────────────────────────────────────────┐
│                    AWS API Gateway                           │
│                  (Cognito Authorizer)                        │
└────────────────────┬────────────────────────────────────────┘
                     │
                     │
┌────────────────────▼────────────────────────────────────────┐
│                    AWS Lambda                                │
│            Apollo GraphQL Server                             │
│                                                              │
│  - Query resolvers                                           │
│  - Mutation resolvers                                        │
│  - Business logic                                            │
└────────────────────┬────────────────────────────────────────┘
                     │
                     │
┌────────────────────▼────────────────────────────────────────┐
│                    AWS DynamoDB                              │
│                                                              │
│  - User-based partitioning                                   │
│  - Global secondary indexes                                  │
│  - Auto-scaling                                              │
└─────────────────────────────────────────────────────────────┘
```

## Project Structure

```
.
├── backend/                    # Backend service
│   ├── src/
│   │   ├── handler.ts         # Lambda handler with Apollo Server
│   │   ├── resolvers/         # GraphQL resolvers
│   │   ├── schema/            # GraphQL schema
│   │   ├── utils/             # DynamoDB utilities
│   │   └── websocket.ts       # WebSocket handlers (future)
│   ├── serverless.yml         # AWS infrastructure config
│   ├── package.json
│   └── tsconfig.json
│
└── frontend/                   # Frontend application
    ├── src/
    │   ├── app/               # Next.js App Router
    │   │   ├── layout.tsx
    │   │   ├── page.tsx
    │   │   ├── providers.tsx
    │   │   └── globals.css
    │   ├── components/        # React components
    │   │   ├── TodoList.tsx
    │   │   ├── TodoItem.tsx
    │   │   ├── AddTodoForm.tsx
    │   │   └── AuthForm.tsx
    │   ├── store/             # Redux store
    │   │   ├── store.ts
    │   │   ├── hooks.ts
    │   │   └── slices/
    │   │       ├── todoSlice.ts
    │   │       └── authSlice.ts
    │   ├── lib/               # Utilities
    │   │   ├── apolloClient.ts
    │   │   └── cognito.ts
    │   └── graphql/           # GraphQL queries/mutations
    │       ├── queries.ts
    │       └── mutations.ts
    ├── package.json
    └── tsconfig.json
```

## Prerequisites

- Node.js 18+ and npm
- AWS Account with CLI configured
- AWS CLI installed and configured (`aws configure`)
- Serverless Framework installed globally

```bash
npm install -g serverless
```

## Installation & Deployment

### 1. Backend Deployment

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Deploy to AWS (this will create all resources)
npm run deploy:dev

# For production
npm run deploy:prod
```

After deployment, you'll see output with:
- **API Endpoint** - Your GraphQL endpoint
- **UserPoolId** - Cognito User Pool ID
- **UserPoolClientId** - Cognito Client ID

**Copy these values - you'll need them for the frontend!**

### 2. Frontend Setup

```bash
# Navigate to frontend directory
cd ../frontend

# Install dependencies
npm install

# Create environment file
cp .env.example .env.local

# Edit .env.local with values from backend deployment
# NEXT_PUBLIC_USER_POOL_ID=us-east-1_XXXXXXX
# NEXT_PUBLIC_USER_POOL_CLIENT_ID=xxxxxxxxxxxxxxxxxxxxx
# NEXT_PUBLIC_GRAPHQL_ENDPOINT=https://xxxxxx.execute-api.us-east-1.amazonaws.com/dev/graphql
```

### 3. Run Frontend

```bash
# Development mode
npm run dev

# Production build
npm run build
npm start
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Key Features Demonstrated

### 1. **Authentication with AWS Cognito**
- User registration with email verification
- Secure sign-in with JWT tokens
- Session management
- Protected API routes

### 2. **GraphQL API with Apollo Server**
- Type-safe queries and mutations
- Efficient data fetching
- Single endpoint for all operations
- Error handling

### 3. **Optimistic UI Updates**
- Instant feedback on user actions
- Automatic rollback on errors
- Redux-based state management
- Seamless user experience

### 4. **Serverless Architecture**
- Auto-scaling Lambda functions
- Pay-per-request pricing
- Infrastructure as Code with Serverless Framework
- DynamoDB for high-performance storage

### 5. **Modern Frontend**
- Server-side rendering with Next.js 14
- Type-safe with TypeScript
- Responsive design with Tailwind CSS
- Redux Toolkit for state management

## GraphQL API Schema

### Queries
```graphql
type Query {
  getTodos: [Todo!]!
  getTodo(id: ID!): Todo
}
```

### Mutations
```graphql
type Mutation {
  createTodo(input: CreateTodoInput!): Todo!
  updateTodo(id: ID!, input: UpdateTodoInput!): Todo!
  deleteTodo(id: ID!): DeleteTodoResponse!
  toggleTodo(id: ID!): Todo!
}
```

### Types
```graphql
type Todo {
  id: ID!
  userId: String!
  title: String!
  description: String
  completed: Boolean!
  createdAt: String!
  updatedAt: String!
}
```

## Testing the Application

### Manual Testing Flow

1. **Sign Up**
   - Create a new account with email and password
   - Check your email for verification code (in development, check AWS Console → Cognito)

2. **Sign In**
   - Sign in with your credentials
   - JWT token is automatically managed

3. **Create Todos**
   - Add new todos with title and optional description
   - See optimistic updates (instant feedback)

4. **Manage Todos**
   - Toggle completion status
   - Delete todos with confirmation
   - All updates are optimistic with automatic rollback on errors

### Testing GraphQL API Directly

You can test the API using the GraphQL Playground or curl:

```bash
# Get ID Token from Cognito (after signing in)
TOKEN="your-jwt-token-here"

# Query todos
curl -X POST \
  https://your-api.execute-api.us-east-1.amazonaws.com/dev/graphql \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"query": "{ getTodos { id title completed } }"}'

# Create todo
curl -X POST \
  https://your-api.execute-api.us-east-1.amazonaws.com/dev/graphql \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"query": "mutation { createTodo(input: { title: \"Test Todo\" }) { id title } }"}'
```

## AWS Resources Created

The Serverless Framework will create the following AWS resources:

- **Lambda Functions**
  - `todo-app-api-dev-graphql` - Main GraphQL handler
  - `todo-app-api-dev-connectionHandler` - WebSocket connections (future)

- **DynamoDB Tables**
  - `todo-app-api-todos-dev` - Todos table with GSI
  - `todo-app-api-connections-dev` - WebSocket connections (future)

- **Cognito**
  - User Pool for authentication
  - User Pool Client for application

- **API Gateway**
  - REST API with Cognito authorizer
  - WebSocket API (future)

- **IAM Roles**
  - Lambda execution role with DynamoDB permissions

## Cost Estimation

With AWS Free Tier:
- **Lambda**: 1M free requests/month
- **DynamoDB**: 25GB storage, 25 read/write units
- **API Gateway**: 1M API calls free for 12 months
- **Cognito**: 50,000 MAUs free

**Expected cost for low-traffic app: $0-5/month**

## Deployment Commands

```bash
# Backend
cd backend

# Deploy to dev
npm run deploy:dev

# Deploy to production
npm run deploy:prod

# View logs
npm run logs

# Remove stack (cleanup)
npm run remove

# Frontend
cd frontend

# Local development
npm run dev

# Production build
npm run build

# Start production server
npm start
```

## Interview Talking Points

### Architecture Decisions

1. **Why Serverless?**
   - Auto-scaling without infrastructure management
   - Pay-per-request pricing model
   - Built-in high availability
   - Focus on business logic, not DevOps

2. **Why GraphQL over REST?**
   - Single endpoint, reducing API complexity
   - Type-safe schema
   - Efficient data fetching (no over/under-fetching)
   - Better developer experience with tools

3. **Why Redux with Apollo Client?**
   - Redux for UI state and optimistic updates
   - Apollo cache for server data
   - Clear separation of concerns
   - Predictable state management

4. **Why DynamoDB?**
   - Single-digit millisecond latency
   - Seamless scaling
   - Pay-per-request pricing
   - NoSQL flexibility for user-partitioned data

5. **Optimistic Updates Pattern**
   - Immediate UI feedback
   - Better perceived performance
   - Automatic rollback on errors
   - Redux makes this straightforward

### Advanced Features You Could Add

1. **Real-time Updates** - WebSocket API + DynamoDB Streams
2. **Offline Support** - Service Workers + IndexedDB
3. **File Uploads** - S3 pre-signed URLs
4. **Search** - DynamoDB GSI or OpenSearch
5. **Analytics** - CloudWatch + X-Ray tracing
6. **CI/CD** - GitHub Actions + automated deployments
7. **Testing** - Jest, React Testing Library, Cypress
8. **Monitoring** - CloudWatch alarms, Datadog/Sentry

## Troubleshooting

### Backend Issues

**Problem**: Deployment fails
```bash
# Check AWS credentials
aws sts get-caller-identity

# Ensure Serverless Framework is installed
serverless --version
```

**Problem**: Lambda timeout
- Increase timeout in `serverless.yml`
- Check DynamoDB performance
- Review CloudWatch logs

### Frontend Issues

**Problem**: Authentication fails
- Verify Cognito credentials in `.env.local`
- Check browser console for errors
- Verify API Gateway authorizer configuration

**Problem**: GraphQL errors
- Check authorization token is being sent
- Verify endpoint URL is correct
- Check CloudWatch logs for Lambda errors

## Production Considerations

### Security
- [ ] Enable HTTPS only
- [ ] Set up WAF rules
- [ ] Configure CORS properly
- [ ] Enable CloudTrail logging
- [ ] Use secrets manager for sensitive data
- [ ] Set up VPC for Lambda (if needed)

### Performance
- [ ] Enable DynamoDB auto-scaling
- [ ] Configure Lambda reserved concurrency
- [ ] Set up CloudFront CDN for frontend
- [ ] Enable compression
- [ ] Implement caching strategies

### Monitoring
- [ ] Set up CloudWatch alarms
- [ ] Enable X-Ray tracing
- [ ] Configure error tracking (Sentry)
- [ ] Set up log aggregation
- [ ] Create dashboards

## License

MIT

## Author

Built as a technical demonstration for software engineering interviews.
