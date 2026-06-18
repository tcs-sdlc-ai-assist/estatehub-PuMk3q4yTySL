import { useState, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import FormField from '../components/common/FormField';
import Button from '../components/common/Button';
import Alert from '../components/common/Alert';
import styles from './LoginPage.module.css';

export default function LoginPage() {
  const { isAuthenticated, login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const handleSubmit = useCallback(
    async (e) => {
      e.preventDefault();
      setError('');

      if (!email.trim()) {
        setError('Email is required.');
        return;
      }

      if (!password) {
        setError('Password is required.');
        return;
      }

      setLoading(true);
      try {
        await login(email.trim(), password);
        navigate('/dashboard', { replace: true });
      } catch (err) {
        setError(err.message || 'Login failed. Please check your credentials and try again.');
      } finally {
        setLoading(false);
      }
    },
    [email, password, login, navigate]
  );

  if (isAuthenticated) {
    return null;
  }

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <h1 className={styles.heading}>Sign In to EstateHub</h1>

        {error && <Alert variant="error">{error}</Alert>}

        <form className={styles.form} onSubmit={handleSubmit} noValidate>
          <FormField
            label="Email"
            name="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            placeholder="you@example.com"
          />

          <FormField
            label="Password"
            name="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            placeholder="Enter your password"
          />

          <div className={styles.actions}>
            <Button type="submit" variant="primary" loading={loading} disabled={loading}>
              Sign In
            </Button>
          </div>
        </form>

        <p className={styles.demoHint}>
          Demo: Enter any email and password to log in
        </p>
      </div>
    </div>
  );
}
