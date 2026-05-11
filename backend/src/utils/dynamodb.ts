import { DynamoDB } from 'aws-sdk';

const dynamoDb = new DynamoDB.DocumentClient();
const TODOS_TABLE = process.env.TODOS_TABLE!;

export interface Todo {
  id: string;
  userId: string;
  title: string;
  description?: string;
  completed: boolean;
  createdAt: number;
  updatedAt: number;
}

export const todoService = {
  async getTodosByUser(userId: string): Promise<Todo[]> {
    const params = {
      TableName: TODOS_TABLE,
      KeyConditionExpression: 'userId = :userId',
      ExpressionAttributeValues: {
        ':userId': userId,
      },
      ScanIndexForward: false, // Sort by createdAt descending
    };

    const result = await dynamoDb.query(params).promise();
    return (result.Items || []) as Todo[];
  },

  async getTodoById(userId: string, id: string): Promise<Todo | null> {
    const params = {
      TableName: TODOS_TABLE,
      Key: { userId, id },
    };

    const result = await dynamoDb.get(params).promise();
    return result.Item as Todo || null;
  },

  async createTodo(todo: Todo): Promise<Todo> {
    const params = {
      TableName: TODOS_TABLE,
      Item: todo,
    };

    await dynamoDb.put(params).promise();
    return todo;
  },

  async updateTodo(
    userId: string,
    id: string,
    updates: Partial<Omit<Todo, 'id' | 'userId'>>
  ): Promise<Todo> {
    const updateExpressions: string[] = [];
    const expressionAttributeNames: Record<string, string> = {};
    const expressionAttributeValues: Record<string, any> = {};

    Object.entries(updates).forEach(([key, value]) => {
      updateExpressions.push(`#${key} = :${key}`);
      expressionAttributeNames[`#${key}`] = key;
      expressionAttributeValues[`:${key}`] = value;
    });

    // Always update the updatedAt timestamp
    updateExpressions.push('#updatedAt = :updatedAt');
    expressionAttributeNames['#updatedAt'] = 'updatedAt';
    expressionAttributeValues[':updatedAt'] = Date.now();

    const params = {
      TableName: TODOS_TABLE,
      Key: { userId, id },
      UpdateExpression: `SET ${updateExpressions.join(', ')}`,
      ExpressionAttributeNames: expressionAttributeNames,
      ExpressionAttributeValues: expressionAttributeValues,
      ReturnValues: 'ALL_NEW',
    };

    const result = await dynamoDb.update(params).promise();
    return result.Attributes as Todo;
  },

  async deleteTodo(userId: string, id: string): Promise<void> {
    const params = {
      TableName: TODOS_TABLE,
      Key: { userId, id },
    };

    await dynamoDb.delete(params).promise();
  },

  async toggleTodo(userId: string, id: string): Promise<Todo> {
    const todo = await this.getTodoById(userId, id);
    if (!todo) {
      throw new Error('Todo not found');
    }

    return this.updateTodo(userId, id, { completed: !todo.completed });
  },
};
