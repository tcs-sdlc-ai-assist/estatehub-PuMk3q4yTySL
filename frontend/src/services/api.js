const BASE_URL = import.meta.env.VITE_API_URL || '';

/**
 * Makes an authenticated API request.
 * @param {string} path - API endpoint path (e.g. '/listings')
 * @param {object} options - Fetch options override
 * @returns {Promise<any>} Parsed JSON response
 */
async function apiRequest(path, options = {}) {
  const url = `${BASE_URL}/api/v1${path}`;

  const headers = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  const token = localStorage.getItem('estatehub_token');
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(url, {
    ...options,
    headers,
  });

  if (!response.ok) {
    let errorBody;
    try {
      errorBody = await response.json();
    } catch {
      errorBody = { message: response.statusText };
    }
    const error = new Error(errorBody.message || `Request failed with status ${response.status}`);
    error.status = response.status;
    error.body = errorBody;
    throw error;
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
}

/**
 * GET request.
 * @param {string} path - API endpoint path
 * @returns {Promise<any>}
 */
export function get(path) {
  return apiRequest(path, { method: 'GET' });
}

/**
 * POST request.
 * @param {string} path - API endpoint path
 * @param {object} body - Request body
 * @returns {Promise<any>}
 */
export function post(path, body) {
  return apiRequest(path, {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

/**
 * PATCH request.
 * @param {string} path - API endpoint path
 * @param {object} body - Request body
 * @returns {Promise<any>}
 */
export function patch(path, body) {
  return apiRequest(path, {
    method: 'PATCH',
    body: JSON.stringify(body),
  });
}

/**
 * DELETE request.
 * @param {string} path - API endpoint path
 * @returns {Promise<any>}
 */
export function del(path) {
  return apiRequest(path, { method: 'DELETE' });
}
