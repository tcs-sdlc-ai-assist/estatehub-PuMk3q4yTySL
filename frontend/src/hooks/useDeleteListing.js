import { useState, useCallback } from 'react';
import { del } from '../services/api';

/**
 * Provides a function to delete a listing by ID.
 * @returns {{ deleteListing: Function, loading: boolean, error: Error|null }}
 */
export function useDeleteListing() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const deleteListing = useCallback(async (id) => {
    setLoading(true);
    setError(null);

    try {
      const result = await del(`/listings/${id}`);
      return result;
    } catch (err) {
      setError(err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return { deleteListing, loading, error };
}
