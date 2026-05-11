import { v4 as uuidv4 } from 'uuid';
import { todoService } from '../utils/dynamodb';

interface Context {
  userId: string;
  email: string;
}

interface CreateTodoInput {
  title: string;
  description?: string;
}

interface UpdateTodoInput {
  title?: string;
  description?: string;
  completed?: boolean;
}

export const resolvers = {
  Query: {
    getTodos: async (_: any, __: any, context: Context) => {
      const { userId } = context;
      return await todoService.getTodosByUser(userId);
    },

    getTodo: async (_: any, { id }: { id: string }, context: Context) => {
      const { userId } = context;
      return await todoService.getTodoById(userId, id);
    },
  },

  Mutation: {
    createTodo: async (
      _: any,
      { input }: { input: CreateTodoInput },
      context: Context
    ) => {
      const { userId } = context;
      const now = Date.now();

      const todo = {
        id: uuidv4(),
        userId,
        title: input.title,
        description: input.description || '',
        completed: false,
        createdAt: now,
        updatedAt: now,
      };

      return await todoService.createTodo(todo);
    },

    updateTodo: async (
      _: any,
      { id, input }: { id: string; input: UpdateTodoInput },
      context: Context
    ) => {
      const { userId } = context;

      // Verify todo exists and belongs to user
      const existingTodo = await todoService.getTodoById(userId, id);
      if (!existingTodo) {
        throw new Error('Todo not found');
      }

      return await todoService.updateTodo(userId, id, input);
    },

    deleteTodo: async (_: any, { id }: { id: string }, context: Context) => {
      const { userId } = context;

      // Verify todo exists and belongs to user
      const existingTodo = await todoService.getTodoById(userId, id);
      if (!existingTodo) {
        throw new Error('Todo not found');
      }

      await todoService.deleteTodo(userId, id);

      return {
        success: true,
        message: 'Todo deleted successfully',
      };
    },

    toggleTodo: async (_: any, { id }: { id: string }, context: Context) => {
      const { userId } = context;
      return await todoService.toggleTodo(userId, id);
    },
  },

  Todo: {
    createdAt: (parent: any) => new Date(parent.createdAt).toISOString(),
    updatedAt: (parent: any) => new Date(parent.updatedAt).toISOString(),
  },
};
