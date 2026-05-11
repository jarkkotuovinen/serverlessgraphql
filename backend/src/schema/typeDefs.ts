export const typeDefs = `#graphql
  type Todo {
    id: ID!
    userId: String!
    title: String!
    description: String
    completed: Boolean!
    createdAt: String!
    updatedAt: String!
  }

  type Query {
    getTodos: [Todo!]!
    getTodo(id: ID!): Todo
  }

  type Mutation {
    createTodo(input: CreateTodoInput!): Todo!
    updateTodo(id: ID!, input: UpdateTodoInput!): Todo!
    deleteTodo(id: ID!): DeleteTodoResponse!
    toggleTodo(id: ID!): Todo!
  }

  input CreateTodoInput {
    title: String!
    description: String
  }

  input UpdateTodoInput {
    title: String
    description: String
    completed: Boolean
  }

  type DeleteTodoResponse {
    success: Boolean!
    message: String
  }

  type Subscription {
    todoAdded(userId: String!): Todo!
    todoUpdated(userId: String!): Todo!
    todoDeleted(userId: String!): ID!
  }
`;
