import { useState, useEffect, useCallback } from 'react';
import { get } from '../services/api';

/**
 * Fetches a paginated list of viewings.
 * @param {{ page?: number, pageSize?: number }} params
 * @returns {{ viewings: Array, totalCount: number, loading: boolean, error: Error|null, refetch: Function }}
 */
export function useViewings({ page = 1, pageSize = 20 } = {}) {
  const [viewings, setViewings] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const refetch = useCallback(() => {
    setRefreshKey((k) => k + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function fetchViewings() {
      setLoading(true);
      setError(null);

      try {
        const params = new URLSearchParams();
        params.set('page', String(page));
        params.set('pageSize', String(pageSize));

        const data = await get(`/viewings?${params.toString()}`);

        if (!cancelled) {
          setViewings(data.items || data.viewings || []);
          setTotalCount(data.totalCount ?? data.total ?? 0);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchViewings();

    return () => {
      cancelled = true;
    };
  }, [page, pageSize, refreshKey]);

  return { viewings, totalCount, loading, error, refetch };
}
