import { gql } from '@apollo/client';

export const GET_TODOS = gql`
  query GetTodos {
    getTodos {
      id
      userId
      title
      description
      completed
      createdAt
      updatedAt
    }
  }
`;

export const GET_TODO = gql`
  query GetTodo($id: ID!) {
    getTodo(id: $id) {
      id
      userId
      title
      description
      completed
      createdAt
      updatedAt
    }
  }
`;
