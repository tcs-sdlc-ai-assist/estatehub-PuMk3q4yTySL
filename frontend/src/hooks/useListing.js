import { useState, useEffect, useCallback } from 'react';
import { get } from '../services/api';

/**
 * Fetches a single listing by ID.
 * @param {string|number} id - Listing ID
 * @returns {{ listing: object|null, loading: boolean, error: Error|null, refetch: Function }}
 */
export function useListing(id) {
  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const refetch = useCallback(() => {
    setRefreshKey((k) => k + 1);
  }, []);

  useEffect(() => {
    if (!id) {
      setListing(null);
      setLoading(false);
      return;
    }

    let cancelled = false;

    async function fetchListing() {
      setLoading(true);
      setError(null);

      try {
        const data = await get(`/listings/${id}`);

        if (!cancelled) {
          setListing(data);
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

    fetchListing();

    return () => {
      cancelled = true;
    };
  }, [id, refreshKey]);

  return { listing, loading, error, refetch };
}
