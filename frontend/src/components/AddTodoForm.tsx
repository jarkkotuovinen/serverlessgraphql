'use client';

import { useState } from 'react';
import { useMutation } from '@apollo/client';
import { useAppDispatch } from '@/store/hooks';
import {
  addTodoOptimistic,
  confirmTodoAdded,
  rollbackOptimisticUpdate,
  setError,
} from '@/store/slices/todoSlice';
import { CREATE_TODO } from '@/graphql/mutations';
import { v4 as uuidv4 } from 'uuid';

export default function AddTodoForm() {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [showDescription, setShowDescription] = useState(false);
  const dispatch = useAppDispatch();

  const [createTodoMutation, { loading }] = useMutation(CREATE_TODO);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim()) return;

    // Generate optimistic ID
    const optimisticId = uuidv4();
    const optimisticTodo = {
      id: optimisticId,
      userId: 'current-user', // This will be replaced by server
      title: title.trim(),
      description: description.trim(),
      completed: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    // Optimistic update
    dispatch(addTodoOptimistic(optimisticTodo));

    // Clear form
    setTitle('');
    setDescription('');
    setShowDescription(false);

    try {
      const { data } = await createTodoMutation({
        variables: {
          input: {
            title: optimisticTodo.title,
            description: optimisticTodo.description || undefined,
          },
        },
      });

      // Update with real data from server
      dispatch(confirmTodoAdded(data.createTodo));
    } catch (error: any) {
      // Rollback optimistic update on error
      dispatch(rollbackOptimisticUpdate(optimisticId));
      dispatch(setError(error.message));
    }
  };

  return (
    <div className="card">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">
            What needs to be done?
          </label>
          <input
            id="title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Enter a new todo..."
            className="input-field"
            disabled={loading}
          />
        </div>

        {showDescription && (
          <div className="animate-slide-up">
            <label
              htmlFor="description"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Description (optional)
            </label>
            <textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add more details..."
              rows={3}
              className="input-field resize-none"
              disabled={loading}
            />
          </div>
        )}

        <div className="flex gap-2">
          <button
            type="submit"
            disabled={loading || !title.trim()}
            className="btn-primary flex-1"
          >
            {loading ? 'Adding...' : 'Add Todo'}
          </button>

          {!showDescription ? (
            <button
              type="button"
              onClick={() => setShowDescription(true)}
              className="btn-secondary"
              disabled={loading}
            >
              + Details
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setShowDescription(false);
                setDescription('');
              }}
              className="btn-secondary"
              disabled={loading}
            >
              - Details
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
