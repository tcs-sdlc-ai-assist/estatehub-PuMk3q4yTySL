import { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCalendar } from '../hooks/useCalendar';
import CalendarView from '../components/features/CalendarView';
import LoadingSpinner from '../components/common/LoadingSpinner';
import Alert from '../components/common/Alert';
import styles from './CalendarPage.module.css';

/**
 * Formats a Date as YYYY-MM-DD.
 * @param {Date} date
 * @returns {string}
 */
function toDateString(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export default function CalendarPage() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [currentMonth, setCurrentMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const startDate = useMemo(
    () => toDateString(currentMonth),
    [currentMonth]
  );

  const endDate = useMemo(() => {
    const last = new Date(
      currentMonth.getFullYear(),
      currentMonth.getMonth() + 1,
      0
    );
    return toDateString(last);
  }, [currentMonth]);

  const { entries, loading, error, refetch } = useCalendar({ startDate, endDate });

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1 className={styles.title}>Calendar</h1>
      </div>

      {error && (
        <Alert variant="error" closable onClose={refetch}>
          {error.message || 'Failed to load calendar entries. Please try again.'}
        </Alert>
      )}

      {loading ? (
        <div className={styles.loadingWrapper}>
          <LoadingSpinner size="lg" />
        </div>
      ) : (
        <div className={styles.calendarWrapper}>
          <CalendarView
            entries={entries}
            currentMonth={currentMonth}
            onMonthChange={setCurrentMonth}
          />
        </div>
      )}
    </div>
  );
}
