import { useEffect, useState } from 'react';
import { auth } from '../firebaseApp';
import { signInAnonymously, onAuthStateChanged } from 'firebase/auth';

/**
 * Hook to handle Firebase authentication
 * Automatically signs in users anonymously if not already signed in
 */
export const useAuth = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Listen to auth state changes
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        // User is signed in
        setIsAuthenticated(true);
        setIsLoading(false);
      } else {
        // No user is signed in, sign in anonymously
        try {
          await signInAnonymously(auth);
          setIsAuthenticated(true);
        } catch (err) {
          console.error('Error signing in anonymously:', err);
          setError(err instanceof Error ? err.message : 'Authentication failed');
        } finally {
          setIsLoading(false);
        }
      }
    });

    // Cleanup subscription on unmount
    return () => unsubscribe();
  }, []);

  return { isAuthenticated, isLoading, error };
};
