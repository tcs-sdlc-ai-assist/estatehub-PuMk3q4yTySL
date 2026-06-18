import { useState, useEffect, useCallback } from 'react';
import { get } from '../services/api';

/**
 * Fetches calendar entries for a date range.
 * @param {{ startDate?: string, endDate?: string }} params
 * @returns {{ entries: Array, loading: boolean, error: Error|null, refetch: Function }}
 */
export function useCalendar({ startDate, endDate } = {}) {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const refetch = useCallback(() => {
    setRefreshKey((k) => k + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function fetchCalendar() {
      setLoading(true);
      setError(null);

      try {
        const params = new URLSearchParams();

        if (startDate) {
          params.set('startDate', startDate);
        }

        if (endDate) {
          params.set('endDate', endDate);
        }

        const queryString = params.toString();
        const path = queryString ? `/calendar?${queryString}` : '/calendar';
        const data = await get(path);

        if (!cancelled) {
          setEntries(data.items || data.entries || []);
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

    fetchCalendar();

    return () => {
      cancelled = true;
    };
  }, [startDate, endDate, refreshKey]);

  return { entries, loading, error, refetch };
}
