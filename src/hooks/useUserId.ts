import { getAuth } from 'firebase/auth';

/**
 * Returns the current user's ID from Firebase auth, or null if not logged in
 */
export function useUserId(): string | null {
  try {
    const auth = getAuth();
    return auth?.currentUser?.uid ?? null;
  } catch (e) {
    console.trace('Error in useUserId', e);
    return null;
  }
}
