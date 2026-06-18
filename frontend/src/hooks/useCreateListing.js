import { useState, useCallback } from 'react';
import { post } from '../services/api';

/**
 * Provides a function to create a new listing.
 * @returns {{ createListing: Function, loading: boolean, error: Error|null }}
 */
export function useCreateListing() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const createListing = useCallback(async (data) => {
    setLoading(true);
    setError(null);

    try {
      const result = await post('/listings', data);
      return result;
    } catch (err) {
      setError(err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return { createListing, loading, error };
}
