'use client';

import { useRef, useEffect } from 'react';
import { Provider } from 'react-redux';
import { ApolloProvider } from '@apollo/client';
import { makeStore, AppStore } from '@/store/store';
import { apolloClient } from '@/lib/apolloClient';
import { setUser, clearUser, setLoading } from '@/store/slices/authSlice';
import { cognitoAuth } from '@/lib/cognito';

export function Providers({ children }: { children: React.ReactNode }) {
  const storeRef = useRef<AppStore>();

  if (!storeRef.current) {
    storeRef.current = makeStore();
  }

  useEffect(() => {
    // Check for existing session on mount
    const checkSession = async () => {
      try {
        const session = await cognitoAuth.getCurrentUser();
        if (session) {
          const idToken = session.getIdToken();
          const payload = idToken.payload;

          storeRef.current?.dispatch(
            setUser({
              user: {
                id: payload.sub,
                email: payload.email,
                username: payload['cognito:username'] || payload.email,
              },
              idToken: idToken.getJwtToken(),
            })
          );
        } else {
          storeRef.current?.dispatch(clearUser());
        }
      } catch (error) {
        console.error('Session check failed:', error);
        storeRef.current?.dispatch(clearUser());
      } finally {
        storeRef.current?.dispatch(setLoading(false));
      }
    };

    checkSession();
  }, []);

  return (
    <Provider store={storeRef.current}>
      <ApolloProvider client={apolloClient}>{children}</ApolloProvider>
    </Provider>
  );
}
