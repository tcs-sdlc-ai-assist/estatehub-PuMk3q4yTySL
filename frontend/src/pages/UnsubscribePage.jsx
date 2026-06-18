import { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useSavedSearch } from '../hooks/useSavedSearch';
import Icon from '../components/common/Icon';
import LoadingSpinner from '../components/common/LoadingSpinner';
import styles from './UnsubscribePage.module.css';

export default function UnsubscribePage() {
  const { id } = useParams();
  const { unsubscribe } = useSavedSearch();
  const [status, setStatus] = useState('loading');
  const [errorMessage, setErrorMessage] = useState('');
  const calledRef = useRef(false);

  useEffect(() => {
    if (calledRef.current) return;
    calledRef.current = true;

    async function doUnsubscribe() {
      try {
        await unsubscribe(id);
        setStatus('success');
      } catch (err) {
        setErrorMessage(err.message || 'Failed to unsubscribe. Please try again later.');
        setStatus('error');
      }
    }

    doUnsubscribe();
  }, [id, unsubscribe]);

  if (status === 'loading') {
    return (
      <div className={styles.container}>
        <div className={styles.card}>
          <LoadingSpinner size="lg" />
          <p className={styles.message}>Processing your request…</p>
        </div>
      </div>
    );
  }

  if (status === 'error') {
    return (
      <div className={styles.container}>
        <div className={styles.card}>
          <div className={styles.iconError}>
            <Icon name="alertCircle" size={48} />
          </div>
          <h1 className={styles.heading}>Unsubscribe Failed</h1>
          <p className={styles.message} role="alert">{errorMessage}</p>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <div className={styles.iconSuccess}>
          <Icon name="check" size={48} />
        </div>
        <h1 className={styles.heading}>Unsubscribed</h1>
        <p className={styles.message} role="status">
          You have been unsubscribed from email alerts.
        </p>
      </div>
    </div>
  );
}
