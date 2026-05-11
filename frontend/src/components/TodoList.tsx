'use client';

import { useEffect, useState } from 'react';
import { useMutation } from '@apollo/client';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
  setTodos,
  toggleTodoOptimistic,
  confirmTodoUpdated,
  deleteTodoOptimistic,
  confirmTodoDeleted,
  rollbackOptimisticUpdate,
  setError,
} from '@/store/slices/todoSlice';
import { GET_TODOS } from '@/graphql/queries';
import { TOGGLE_TODO, DELETE_TODO } from '@/graphql/mutations';
import { apolloClient } from '@/lib/apolloClient';
import TodoItem from './TodoItem';
import AddTodoForm from './AddTodoForm';

export default function TodoList() {
  const dispatch = useAppDispatch();
  const { todos, loading, error } = useAppSelector((state) => state.todos);
  const [isLoadingTodos, setIsLoadingTodos] = useState(true);

  const [toggleTodoMutation] = useMutation(TOGGLE_TODO);
  const [deleteTodoMutation] = useMutation(DELETE_TODO);

  useEffect(() => {
    loadTodos();
  }, []);

  const loadTodos = async () => {
    try {
      setIsLoadingTodos(true);
      const { data } = await apolloClient.query({
        query: GET_TODOS,
        fetchPolicy: 'network-only',
      });
      dispatch(setTodos(data.getTodos));
    } catch (error: any) {
      dispatch(setError(error.message));
    } finally {
      setIsLoadingTodos(false);
    }
  };

  const handleToggle = async (id: string) => {
    // Optimistic update
    dispatch(toggleTodoOptimistic(id));

    try {
      const { data } = await toggleTodoMutation({ variables: { id } });
      dispatch(confirmTodoUpdated(data.toggleTodo));
    } catch (error: any) {
      // Rollback on error
      dispatch(rollbackOptimisticUpdate(id));
      dispatch(setError(error.message));
    }
  };

  const handleDelete = async (id: string) => {
    // Optimistic update
    dispatch(deleteTodoOptimistic(id));

    try {
      await deleteTodoMutation({ variables: { id } });
      dispatch(confirmTodoDeleted(id));
    } catch (error: any) {
      // Rollback on error
      dispatch(rollbackOptimisticUpdate(id));
      dispatch(setError(error.message));
    }
  };

  if (isLoadingTodos) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading todos...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">My Todos</h1>
        <button
          onClick={loadTodos}
          className="btn-secondary text-sm"
          title="Refresh todos"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-5 w-5 inline-block mr-1"
            viewBox="0 0 20 20"
            fill="currentColor"
          >
            <path
              fillRule="evenodd"
              d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 010 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm.008 9.057a1 1 0 011.276.61A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0v-2.101a7.002 7.002 0 01-11.601-2.566 1 1 0 01.61-1.276z"
              clipRule="evenodd"
            />
          </svg>
          Refresh
        </button>
      </div>

      <AddTodoForm />

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg">
          {error}
        </div>
      )}

      <div className="space-y-3">
        {todos.length === 0 ? (
          <div className="card text-center py-12">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-16 w-16 mx-auto text-gray-400 mb-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
              />
            </svg>
            <h3 className="text-xl font-semibold text-gray-700 mb-2">No todos yet</h3>
            <p className="text-gray-500">Create your first todo to get started!</p>
          </div>
        ) : (
          todos.map((todo) => (
            <TodoItem
              key={todo.id}
              todo={todo}
              onToggle={handleToggle}
              onDelete={handleDelete}
            />
          ))
        )}
      </div>

      {todos.length > 0 && (
        <div className="text-center text-sm text-gray-500">
          {todos.filter((t) => !t.completed).length} of {todos.length} tasks remaining
        </div>
      )}
    </div>
  );
}
