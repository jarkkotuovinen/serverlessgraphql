'use client';

import { useState } from 'react';
import { Todo } from '@/store/slices/todoSlice';

interface TodoItemProps {
  todo: Todo;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
}

export default function TodoItem({ todo, onToggle, onDelete }: TodoItemProps) {
  const [showConfirm, setShowConfirm] = useState(false);

  const handleDelete = () => {
    if (showConfirm) {
      onDelete(todo.id);
      setShowConfirm(false);
    } else {
      setShowConfirm(true);
      setTimeout(() => setShowConfirm(false), 3000);
    }
  };

  return (
    <div
      className={`todo-item ${todo.completed ? 'todo-item-completed' : ''} animate-slide-up`}
    >
      <div className="flex items-center flex-1">
        <input
          type="checkbox"
          checked={todo.completed}
          onChange={() => onToggle(todo.id)}
          className="h-5 w-5 text-primary-600 focus:ring-primary-500 border-gray-300 rounded cursor-pointer"
        />
        <div className="ml-4 flex-1">
          <h3
            className={`font-medium ${
              todo.completed ? 'line-through text-gray-500' : 'text-gray-900'
            }`}
          >
            {todo.title}
          </h3>
          {todo.description && (
            <p
              className={`text-sm mt-1 ${
                todo.completed ? 'text-gray-400' : 'text-gray-600'
              }`}
            >
              {todo.description}
            </p>
          )}
          <p className="text-xs text-gray-400 mt-1">
            {new Date(todo.createdAt).toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
              year: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            })}
          </p>
        </div>
      </div>

      <button
        onClick={handleDelete}
        className={`ml-4 px-3 py-1 text-sm font-medium rounded transition-colors ${
          showConfirm
            ? 'bg-red-600 text-white hover:bg-red-700'
            : 'text-red-600 hover:bg-red-50'
        }`}
        title={showConfirm ? 'Click again to confirm' : 'Delete todo'}
      >
        {showConfirm ? 'Confirm?' : 'Delete'}
      </button>
    </div>
  );
}
