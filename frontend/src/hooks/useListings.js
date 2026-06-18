import { useState, useEffect, useCallback } from 'react';
import { get } from '../services/api';

/**
 * Fetches a paginated, filterable list of listings.
 * @param {{ page?: number, pageSize?: number, filters?: object, bbox?: string, sort?: string }} params
 * @returns {{ listings: Array, totalCount: number, loading: boolean, error: Error|null, refetch: Function }}
 */
export function useListings({ page = 1, pageSize = 12, filters = {}, bbox, sort } = {}) {
  const [listings, setListings] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const refetch = useCallback(() => {
    setRefreshKey((k) => k + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function fetchListings() {
      setLoading(true);
      setError(null);

      try {
        const params = new URLSearchParams();
        params.set('page', String(page));
        params.set('pageSize', String(pageSize));

        if (sort) {
          params.set('sort', sort);
        }

        if (bbox) {
          params.set('bbox', bbox);
        }

        if (filters && typeof filters === 'object') {
          Object.entries(filters).forEach(([key, value]) => {
            if (value !== undefined && value !== null && value !== '') {
              params.set(key, String(value));
            }
          });
        }

        const data = await get(`/listings?${params.toString()}`);

        if (!cancelled) {
          setListings(data.items || data.listings || []);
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

    fetchListings();

    return () => {
      cancelled = true;
    };
  }, [page, pageSize, JSON.stringify(filters), bbox, sort, refreshKey]);

  return { listings, totalCount, loading, error, refetch };
}
