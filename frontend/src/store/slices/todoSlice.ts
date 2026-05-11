import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface Todo {
  id: string;
  userId: string;
  title: string;
  description?: string;
  completed: boolean;
  createdAt: string;
  updatedAt: string;
}

interface TodoState {
  todos: Todo[];
  loading: boolean;
  error: string | null;
  optimisticUpdates: {
    [key: string]: Todo;
  };
}

const initialState: TodoState = {
  todos: [],
  loading: false,
  error: null,
  optimisticUpdates: {},
};

const todoSlice = createSlice({
  name: 'todos',
  initialState,
  reducers: {
    setTodos: (state, action: PayloadAction<Todo[]>) => {
      state.todos = action.payload;
      state.loading = false;
      state.error = null;
    },

    addTodoOptimistic: (state, action: PayloadAction<Todo>) => {
      // Add optimistic todo immediately
      state.optimisticUpdates[action.payload.id] = action.payload;
      state.todos.unshift(action.payload);
    },

    confirmTodoAdded: (state, action: PayloadAction<Todo>) => {
      // Remove from optimistic updates and update with server response
      delete state.optimisticUpdates[action.payload.id];
      const index = state.todos.findIndex(t => t.id === action.payload.id);
      if (index !== -1) {
        state.todos[index] = action.payload;
      }
    },

    updateTodoOptimistic: (state, action: PayloadAction<Todo>) => {
      const index = state.todos.findIndex(t => t.id === action.payload.id);
      if (index !== -1) {
        state.optimisticUpdates[action.payload.id] = state.todos[index];
        state.todos[index] = action.payload;
      }
    },

    confirmTodoUpdated: (state, action: PayloadAction<Todo>) => {
      delete state.optimisticUpdates[action.payload.id];
      const index = state.todos.findIndex(t => t.id === action.payload.id);
      if (index !== -1) {
        state.todos[index] = action.payload;
      }
    },

    deleteTodoOptimistic: (state, action: PayloadAction<string>) => {
      const todo = state.todos.find(t => t.id === action.payload);
      if (todo) {
        state.optimisticUpdates[action.payload] = todo;
        state.todos = state.todos.filter(t => t.id !== action.payload);
      }
    },

    confirmTodoDeleted: (state, action: PayloadAction<string>) => {
      delete state.optimisticUpdates[action.payload];
      state.todos = state.todos.filter(t => t.id !== action.payload);
    },

    rollbackOptimisticUpdate: (state, action: PayloadAction<string>) => {
      const originalTodo = state.optimisticUpdates[action.payload];
      if (originalTodo) {
        // Restore the original todo
        const index = state.todos.findIndex(t => t.id === action.payload);
        if (index !== -1) {
          state.todos[index] = originalTodo;
        } else {
          state.todos.push(originalTodo);
        }
        delete state.optimisticUpdates[action.payload];
      }
    },

    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },

    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
      state.loading = false;
    },

    toggleTodoOptimistic: (state, action: PayloadAction<string>) => {
      const index = state.todos.findIndex(t => t.id === action.payload);
      if (index !== -1) {
        state.optimisticUpdates[action.payload] = { ...state.todos[index] };
        state.todos[index].completed = !state.todos[index].completed;
      }
    },
  },
});

export const {
  setTodos,
  addTodoOptimistic,
  confirmTodoAdded,
  updateTodoOptimistic,
  confirmTodoUpdated,
  deleteTodoOptimistic,
  confirmTodoDeleted,
  rollbackOptimisticUpdate,
  setLoading,
  setError,
  toggleTodoOptimistic,
} = todoSlice.actions;

export default todoSlice.reducer;
