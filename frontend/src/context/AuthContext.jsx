import { createContext, useContext, useState, useCallback } from 'react';
import PropTypes from 'prop-types';

const AuthContext = createContext(null);

const TOKEN_KEY = 'estatehub_token';

/**
 * Decodes a base64url-encoded JWT payload (no verification).
 * @param {string} token
 * @returns {object|null}
 */
function decodePayload(token) {
  try {
    const base64 = token.split('.')[1];
    const json = atob(base64.replace(/-/g, '+').replace(/_/g, '/'));
    return JSON.parse(json);
  } catch {
    return null;
  }
}

/**
 * Creates a mock JWT for MVP authentication.
 * @param {string} email
 * @returns {string}
 */
function createMockToken(email) {
  const header = btoa(JSON.stringify({ alg: 'none', typ: 'JWT' }));
  const payload = btoa(
    JSON.stringify({
      sub: email,
      email,
      name: email.split('@')[0],
      iat: Math.floor(Date.now() / 1000),
      exp: Math.floor(Date.now() / 1000) + 86400,
    })
  );
  return `${header}.${payload}.mock-signature`;
}

/**
 * Provides authentication state and actions to the component tree.
 */
export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY));
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem(TOKEN_KEY);
    return stored ? decodePayload(stored) : null;
  });

  const isAuthenticated = !!token && !!user;

  const login = useCallback(async (email, password) => {
    try {
      // MVP: accept any credentials and create a mock JWT
      void password;
      const mockToken = createMockToken(email);
      localStorage.setItem(TOKEN_KEY, mockToken);
      setToken(mockToken);
      setUser(decodePayload(mockToken));
    } catch (err) {
      localStorage.removeItem(TOKEN_KEY);
      setToken(null);
      setUser(null);
      throw err;
    }
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setUser(null);
  }, []);

  const value = {
    user,
    token,
    isAuthenticated,
    login,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

AuthProvider.propTypes = {
  children: PropTypes.node.isRequired,
};

/**
 * Custom hook to access authentication context.
 * @returns {{ user: object|null, token: string|null, isAuthenticated: boolean, login: Function, logout: Function }}
 */
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export default AuthContext;
