import { useState, useEffect, useCallback } from 'react';
import { get } from '../services/api';

/**
 * Fetches a paginated list of leads, optionally filtered by stage.
 * @param {{ page?: number, pageSize?: number, stage?: string }} params
 * @returns {{ leads: Array, totalCount: number, loading: boolean, error: Error|null, refetch: Function }}
 */
export function useLeads({ page = 1, pageSize = 20, stage } = {}) {
  const [leads, setLeads] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const refetch = useCallback(() => {
    setRefreshKey((k) => k + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function fetchLeads() {
      setLoading(true);
      setError(null);

      try {
        const params = new URLSearchParams();
        params.set('page', String(page));
        params.set('pageSize', String(pageSize));

        if (stage) {
          params.set('stage', stage);
        }

        const data = await get(`/leads?${params.toString()}`);

        if (!cancelled) {
          setLeads(data.items || data.leads || []);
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

    fetchLeads();

    return () => {
      cancelled = true;
    };
  }, [page, pageSize, stage, refreshKey]);

  return { leads, totalCount, loading, error, refetch };
}
