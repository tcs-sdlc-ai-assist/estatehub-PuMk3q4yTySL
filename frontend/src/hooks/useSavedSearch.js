import { useState, useCallback } from 'react';
import { post, del } from '../services/api';

/**
 * Provides functions to create and unsubscribe from saved searches.
 * @returns {{ createSavedSearch: Function, unsubscribe: Function, loading: boolean, error: Error|null }}
 */
export function useSavedSearch() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const createSavedSearch = useCallback(async (email, filters) => {
    setLoading(true);
    setError(null);

    try {
      const result = await post('/saved-searches', { email, filters });
      return result;
    } catch (err) {
      setError(err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const unsubscribe = useCallback(async (id) => {
    setLoading(true);
    setError(null);

    try {
      const result = await del(`/saved-searches/${id}`);
      return result;
    } catch (err) {
      setError(err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return { createSavedSearch, unsubscribe, loading, error };
}
