import { useState, useCallback } from 'react';
import { patch } from '../services/api';

/**
 * Provides a function to update an existing listing.
 * @returns {{ updateListing: Function, loading: boolean, error: Error|null }}
 */
export function useUpdateListing() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const updateListing = useCallback(async (id, data) => {
    setLoading(true);
    setError(null);

    try {
      const result = await patch(`/listings/${id}`, data);
      return result;
    } catch (err) {
      setError(err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return { updateListing, loading, error };
}
