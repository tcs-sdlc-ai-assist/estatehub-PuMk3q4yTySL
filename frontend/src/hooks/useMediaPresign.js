import { useState, useCallback } from 'react';
import { post } from '../services/api';

/**
 * Provides a function to get a presigned URL for media upload.
 * @returns {{ getPresignedUrl: Function, loading: boolean, error: Error|null }}
 */
export function useMediaPresign() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const getPresignedUrl = useCallback(async (filename, contentType) => {
    setLoading(true);
    setError(null);

    try {
      const result = await post('/media/presign', { filename, contentType });
      return result;
    } catch (err) {
      setError(err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return { getPresignedUrl, loading, error };
}
