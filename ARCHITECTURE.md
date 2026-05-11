# Architecture Deep Dive

## System Architecture

### High-Level Overview

```
┌──────────────────────────────────────────────────────────────┐
│                         Client Browser                        │
│                                                               │
│  ┌─────────────────────────────────────────────────────┐    │
│  │              Next.js Application                     │    │
│  │                                                       │    │
│  │  ┌────────────┐  ┌──────────────┐  ┌────────────┐ │    │
│  │  │   React    │  │    Redux     │  │   Apollo   │ │    │
│  │  │ Components │◄─┤   Toolkit    │◄─┤   Client   │ │    │
│  │  └────────────┘  └──────────────┘  └─────┬──────┘ │    │
│  │                                            │        │    │
│  │  ┌────────────────────────────────────────┘        │    │
│  │  │          Cognito Auth Library                   │    │
│  │  └─────────────────────────────────────────────────┘    │
│  └───────────────────┬───────────────┬──────────────────────┘
│                      │               │                       │
└──────────────────────┼───────────────┼───────────────────────┘
                       │               │
                  GraphQL          Sign In/Up
                  Queries           Requests
                  Mutations            │
                       │               │
                       │               │
┌──────────────────────▼───────────────▼───────────────────────┐
│                      AWS Cloud                                │
│                                                               │
│  ┌──────────────────────────────────────────────────────┐   │
│  │              AWS API Gateway                          │   │
│  │                                                        │   │
│  │  ┌────────────────────────────────────────────────┐  │   │
│  │  │         Cognito Authorizer                     │  │   │
│  │  │  (Validates JWT tokens)                        │  │   │
│  │  └────────────────────────────────────────────────┘  │   │
│  │                                                        │   │
│  │  Routes:                                               │   │
│  │  POST /graphql  → Lambda                              │   │
│  │  GET  /graphql  → Lambda (GraphQL Playground)         │   │
│  └────────────────────────┬───────────────────────────────┘   │
│                           │                                   │
│                           │                                   │
│  ┌────────────────────────▼───────────────────────────────┐   │
│  │              AWS Lambda                                 │   │
│  │                                                         │   │
│  │  ┌──────────────────────────────────────────────────┐  │   │
│  │  │         Apollo GraphQL Server                    │  │   │
│  │  │                                                   │  │   │
│  │  │  ┌────────────┐         ┌──────────────┐        │  │   │
│  │  │  │   Schema   │         │  Resolvers   │        │  │   │
│  │  │  └────────────┘         └──────┬───────┘        │  │   │
│  │  │                                 │                │  │   │
│  │  │  ┌──────────────────────────────▼─────────────┐ │  │   │
│  │  │  │       DynamoDB Service Layer              │ │  │   │
│  │  │  └───────────────────────────────────────────┘ │  │   │
│  │  └──────────────────────────┬──────────────────────┘  │   │
│  └─────────────────────────────┼─────────────────────────┘   │
│                                │                             │
│                                │                             │
│  ┌─────────────────────────────▼─────────────────────────┐   │
│  │              AWS DynamoDB                              │   │
│  │                                                         │   │
│  │  Table: todos                                           │   │
│  │  ┌──────────────────────────────────────────────────┐  │   │
│  │  │ PK: userId   SK: id                              │  │   │
│  │  │                                                   │  │   │
│  │  │ Item: {                                           │  │   │
│  │  │   userId: "user-123"                              │  │   │
│  │  │   id: "todo-456"                                  │  │   │
│  │  │   title: "Learn GraphQL"                          │  │   │
│  │  │   completed: false                                │  │   │
│  │  │   createdAt: 1234567890                           │  │   │
│  │  │ }                                                  │  │   │
│  │  └──────────────────────────────────────────────────┘  │   │
│  │                                                         │   │
│  │  GSI: createdAtIndex                                   │  │   │
│  │  PK: userId   SK: createdAt                            │  │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                               │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │              AWS Cognito User Pool                      │   │
│  │                                                         │   │
│  │  - User registration                                    │   │
│  │  - Email verification                                   │   │
│  │  - Authentication                                       │   │
│  │  - JWT token generation                                 │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                               │
└───────────────────────────────────────────────────────────────┘
```

## Data Flow

### 1. User Authentication Flow

```
User Sign Up:
Browser → Cognito.signUp() → Cognito User Pool → Verification Email
User Confirms → Cognito.confirmSignUp() → User Status: CONFIRMED

User Sign In:
Browser → Cognito.signIn(email, password) → Cognito User Pool
Cognito → Returns JWT (ID Token, Access Token, Refresh Token)
Browser → Stores tokens → Uses ID Token in Authorization header
```

### 2. GraphQL Query Flow (Example: Get Todos)

```
1. User Action: Component mounts
   └─→ useEffect() triggers

2. Apollo Client
   └─→ apolloClient.query(GET_TODOS)
   └─→ Auth Link adds JWT token
   └─→ HTTP Link sends request

3. API Gateway
   └─→ Receives POST /graphql
   └─→ Cognito Authorizer validates JWT
   └─→ Extracts user context (userId, email)
   └─→ Forwards to Lambda

4. Lambda (Apollo Server)
   └─→ Parses GraphQL query
   └─→ Calls getTodos resolver
   └─→ Resolver extracts userId from context

5. DynamoDB Service Layer
   └─→ Queries: WHERE userId = :userId
   └─→ Returns array of todo items

6. Response Flow
   Lambda → API Gateway → Apollo Client → Redux Store → React Component
   └─→ setTodos(data.getTodos)
   └─→ Component re-renders with data
```

### 3. Mutation Flow with Optimistic Updates (Example: Create Todo)

```
1. User Action: Submits form
   └─→ handleSubmit() triggered

2. Optimistic Update
   └─→ Generate temporary ID
   └─→ dispatch(addTodoOptimistic(tempTodo))
   └─→ Redux updates state immediately
   └─→ UI shows new todo instantly

3. GraphQL Mutation
   └─→ apolloClient.mutate(CREATE_TODO)
   └─→ Auth Link adds JWT token
   └─→ Sends to API Gateway

4. Lambda Processing
   └─→ createTodo resolver
   └─→ Generate real UUID
   └─→ Add userId, timestamps
   └─→ DynamoDB.putItem()

5. Response Handling
   ┌─→ Success:
   │   └─→ dispatch(confirmTodoAdded(serverTodo))
   │   └─→ Replace temp ID with server ID
   │   └─→ Update with server timestamps
   │
   └─→ Error:
       └─→ dispatch(rollbackOptimisticUpdate(tempId))
       └─→ Remove from Redux state
       └─→ Show error message
```

## Component Architecture

### Frontend Structure

```
src/
├── app/
│   ├── layout.tsx           # Root layout with providers
│   ├── page.tsx            # Main page (auth + todo list)
│   ├── providers.tsx       # Redux + Apollo providers
│   └── globals.css         # Global styles + Tailwind
│
├── components/
│   ├── AuthForm.tsx        # Sign in/up component
│   ├── TodoList.tsx        # Main todo list container
│   ├── TodoItem.tsx        # Individual todo item
│   └── AddTodoForm.tsx     # Create todo form
│
├── store/
│   ├── store.ts            # Redux store configuration
│   ├── hooks.ts            # Typed Redux hooks
│   └── slices/
│       ├── todoSlice.ts    # Todo state + optimistic updates
│       └── authSlice.ts    # Auth state
│
├── lib/
│   ├── apolloClient.ts     # Apollo Client setup
│   └── cognito.ts          # Cognito auth utilities
│
└── graphql/
    ├── queries.ts          # GraphQL queries
    └── mutations.ts        # GraphQL mutations
```

### Backend Structure

```
src/
├── handler.ts              # Lambda entry point + Apollo Server
├── schema/
│   └── typeDefs.ts        # GraphQL schema definition
├── resolvers/
│   └── index.ts           # Query & Mutation resolvers
├── utils/
│   └── dynamodb.ts        # DynamoDB service layer
└── websocket.ts           # WebSocket handlers (future)
```

## State Management

### Redux Store Structure

```javascript
{
  todos: {
    todos: [
      {
        id: "uuid-123",
        userId: "user-456",
        title: "Learn GraphQL",
        description: "Study Apollo Server",
        completed: false,
        createdAt: "2024-01-15T10:00:00Z",
        updatedAt: "2024-01-15T10:00:00Z"
      }
    ],
    loading: false,
    error: null,
    optimisticUpdates: {
      // Temporary storage for rollback
      "temp-id-789": { /* original todo */ }
    }
  },
  auth: {
    user: {
      id: "user-456",
      email: "user@example.com",
      username: "user@example.com"
    },
    isAuthenticated: true,
    isLoading: false,
    error: null,
    idToken: "eyJhbGc..." // JWT token
  }
}
```

### Apollo Cache

Apollo Client maintains its own cache for GraphQL data:

```javascript
{
  ROOT_QUERY: {
    getTodos: [
      { __ref: "Todo:uuid-123" }
    ]
  },
  "Todo:uuid-123": {
    __typename: "Todo",
    id: "uuid-123",
    title: "Learn GraphQL",
    completed: false,
    // ... other fields
  }
}
```

## Database Schema

### DynamoDB Table: todos

**Primary Key:**
- Partition Key: `userId` (String)
- Sort Key: `id` (String)

**Attributes:**
```javascript
{
  userId: "user-456",        // Partition key
  id: "uuid-123",            // Sort key
  title: "Learn GraphQL",    // Required
  description: "...",        // Optional
  completed: false,          // Boolean
  createdAt: 1705315200000,  // Unix timestamp (number)
  updatedAt: 1705315200000   // Unix timestamp (number)
}
```

**Global Secondary Index: createdAtIndex**
- Partition Key: `userId`
- Sort Key: `createdAt`
- Purpose: Query todos by user, sorted by creation time

**Access Patterns:**
1. Get all todos for user: `Query(userId)`
2. Get single todo: `GetItem(userId, id)`
3. Get todos sorted by date: `Query(GSI, userId, sortBy=createdAt)`
4. Create todo: `PutItem()`
5. Update todo: `UpdateItem(userId, id)`
6. Delete todo: `DeleteItem(userId, id)`

## Security Architecture

### Authentication Flow

```
1. User signs in with email/password
   └─→ Cognito validates credentials

2. Cognito returns JWT tokens:
   ┌─→ ID Token (contains user claims)
   ├─→ Access Token (for AWS API calls)
   └─→ Refresh Token (to get new tokens)

3. Frontend stores ID Token
   └─→ Included in every API request

4. API Gateway validates token:
   ┌─→ Checks signature
   ├─→ Verifies issuer (Cognito)
   ├─→ Checks expiration
   └─→ Extracts user claims

5. Lambda receives user context
   └─→ userId from token claims
   └─→ Used for data isolation
```

### Data Isolation

Every resolver enforces user isolation:

```typescript
// Resolver example
getTodos: async (_, __, context) => {
  const { userId } = context;  // From JWT claims
  return todoService.getTodosByUser(userId);
}

// User can ONLY access their own todos
// No way to query other users' data
```

### IAM Permissions

Lambda execution role has minimal permissions:

```yaml
- Effect: Allow
  Action:
    - dynamodb:Query
    - dynamodb:GetItem
    - dynamodb:PutItem
    - dynamodb:UpdateItem
    - dynamodb:DeleteItem
  Resource:
    - arn:aws:dynamodb:region:account:table/todos
    - arn:aws:dynamodb:region:account:table/todos/index/*
```

## Performance Optimization

### Frontend Optimizations

1. **Optimistic Updates**
   - Instant UI feedback
   - No waiting for server
   - Automatic rollback on error

2. **Code Splitting**
   - Next.js automatic code splitting
   - Component-level lazy loading
   - Smaller initial bundle

3. **Caching**
   - Apollo Client cache
   - Next.js static generation
   - Service worker (future)

### Backend Optimizations

1. **Lambda Performance**
   - Keep functions small
   - Minimize cold starts
   - Connection reuse

2. **DynamoDB Performance**
   - Single-table design
   - Efficient key structure
   - GSI for common queries

3. **API Gateway**
   - Caching responses (configurable)
   - Request validation
   - Rate limiting

## Scalability

### Horizontal Scaling

```
Load increases → AWS auto-scales:

┌────────────────────────────────────┐
│ API Gateway: 10,000 RPS default    │
│ (Can request increase)              │
└──────────────┬─────────────────────┘
               │
         Distributes to
               │
┌──────────────▼─────────────────────┐
│ Lambda: Up to 1000 concurrent      │
│ executions (can increase)           │
│                                     │
│ [Lambda] [Lambda] [Lambda] ...     │
└──────────────┬─────────────────────┘
               │
         All access
               │
┌──────────────▼─────────────────────┐
│ DynamoDB: Auto-scales              │
│ Millions of requests/second        │
└────────────────────────────────────┘
```

### Vertical Scaling

- Lambda: Can increase memory (128MB - 10GB)
- DynamoDB: Provisioned capacity or on-demand
- API Gateway: No configuration needed

## Monitoring & Observability

### CloudWatch Metrics

**Lambda:**
- Invocations
- Duration
- Errors
- Throttles
- Concurrent executions

**DynamoDB:**
- Read/Write capacity units
- Throttled requests
- Latency
- Item count

**API Gateway:**
- Request count
- 4xx/5xx errors
- Latency
- Cache hits/misses

### Logging Strategy

```
Frontend Logs:
Browser Console → (Future: CloudWatch RUM)

Backend Logs:
Lambda → CloudWatch Logs → (Future: Log aggregation)

Format:
{
  timestamp: "2024-01-15T10:00:00Z",
  level: "INFO",
  userId: "user-456",
  action: "createTodo",
  duration: 45,
  status: "success"
}
```

## Future Enhancements

### Real-time Collaboration

```
DynamoDB Streams → Lambda → WebSocket API
                              ↓
                    All connected clients get updates
```

### Offline Support

```
Service Worker → IndexedDB → Sync when online
```

### Multi-region Deployment

```
CloudFront → Route 53 → API Gateway (us-east-1)
                      └→ API Gateway (eu-west-1)
                      └→ API Gateway (ap-southeast-1)

DynamoDB Global Tables for multi-region data
```

### Enhanced Search

```
DynamoDB Streams → Lambda → OpenSearch
                             ↓
                    Full-text search capability
```

## Cost Analysis

### Monthly Cost Estimate (Low Traffic)

```
Cognito:      $0 (50k MAU free tier)
Lambda:       $0 (1M requests free tier)
API Gateway:  $0 (1M requests free tier, first 12 months)
DynamoDB:     $0 (25GB + 25 WCU/RCU free tier)
CloudWatch:   ~$1 (log storage)

Total: ~$1/month for < 1M requests
```

### At Scale (1M requests/month)

```
Cognito:      $0 (still under free tier)
Lambda:       $0.20 (compute time)
API Gateway:  $3.50 (after free tier)
DynamoDB:     ~$10 (on-demand pricing)
CloudWatch:   ~$5 (logs + metrics)

Total: ~$20/month for 1M requests
```

This architecture provides a solid foundation for a production-ready, scalable application while demonstrating modern cloud-native development practices.
