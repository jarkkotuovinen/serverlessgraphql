'use client';

import { useEffect, useState } from 'react';
import { useAppSelector, useAppDispatch } from '@/store/hooks';
import { clearUser } from '@/store/slices/authSlice';
import { cognitoAuth } from '@/lib/cognito';
import { AuthForm, TodoList } from '@/components';

export default function Home() {
  const { isAuthenticated, isLoading, user } = useAppSelector((state) => state.auth);
  const [showSignUp, setShowSignUp] = useState(false);
  const dispatch = useAppDispatch();

  const handleSignOut = () => {
    cognitoAuth.signOut();
    dispatch(clearUser());
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-50 to-blue-100 p-4">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-gray-900 mb-2">Todo App</h1>
            <p className="text-gray-600">
              Built with Next.js, TypeScript, Redux, GraphQL & AWS Serverless
            </p>
          </div>

          <AuthForm
            mode={showSignUp ? 'signup' : 'signin'}
            onSuccess={() => {
              // Already handled by Redux
            }}
          />

          <div className="mt-4 text-center">
            <button
              onClick={() => setShowSignUp(!showSignUp)}
              className="text-primary-600 hover:text-primary-700 font-medium"
            >
              {showSignUp
                ? 'Already have an account? Sign in'
                : "Don't have an account? Sign up"}
            </button>
          </div>

          <div className="mt-8 text-center text-sm text-gray-500">
            <p>Tech Stack:</p>
            <div className="flex flex-wrap justify-center gap-2 mt-2">
              {['Next.js 14', 'TypeScript', 'Redux Toolkit', 'GraphQL', 'Apollo Client', 'Tailwind CSS', 'AWS Lambda', 'DynamoDB', 'Cognito'].map(
                (tech) => (
                  <span
                    key={tech}
                    className="px-2 py-1 bg-white rounded text-xs font-medium text-gray-700"
                  >
                    {tech}
                  </span>
                )
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Todo App</h1>
              <p className="text-sm text-gray-600">
                Welcome back, {user?.email}
              </p>
            </div>
            <button onClick={handleSignOut} className="btn-secondary">
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <TodoList />
      </main>

      <footer className="mt-16 py-6 text-center text-sm text-gray-500 border-t border-gray-200">
        <p>
          Built with Next.js 14 • TypeScript • Redux Toolkit • GraphQL • Apollo Client •
          Tailwind CSS • AWS Lambda • DynamoDB • Cognito
        </p>
      </footer>
    </div>
  );
}
