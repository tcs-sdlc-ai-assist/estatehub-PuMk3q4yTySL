import { useState, useMemo, useCallback } from 'react';
import PropTypes from 'prop-types';
import styles from './CalendarView.module.css';
import Icon from '../common/Icon';
import StatusBadge from '../common/StatusBadge';

const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const STATUS_VARIANT_MAP = {
  proposed: 'warning',
  confirmed: 'success',
  cancelled: 'error',
  completed: 'info',
};

const DOT_CLASS_MAP = {
  proposed: styles.dotProposed,
  confirmed: styles.dotConfirmed,
  cancelled: styles.dotCancelled,
};

/**
 * Returns an array of Date objects representing the calendar grid for a month.
 * Includes leading/trailing days from adjacent months to fill the grid.
 * @param {number} year
 * @param {number} month - 0-indexed
 * @returns {Date[]}
 */
function getCalendarDays(year, month) {
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const startOffset = firstDay.getDay();
  const days = [];

  for (let i = startOffset - 1; i >= 0; i--) {
    days.push(new Date(year, month, -i));
  }

  for (let d = 1; d <= lastDay.getDate(); d++) {
    days.push(new Date(year, month, d));
  }

  const remaining = 7 - (days.length % 7);
  if (remaining < 7) {
    for (let i = 1; i <= remaining; i++) {
      days.push(new Date(year, month + 1, i));
    }
  }

  return days;
}

/**
 * Formats a date key as YYYY-MM-DD for grouping.
 * @param {Date} date
 * @returns {string}
 */
function dateKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Formats a time string for display.
 * @param {string} isoString
 * @returns {string}
 */
function formatTime(isoString) {
  if (!isoString) return '';
  try {
    return new Date(isoString).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
    });
  } catch {
    return isoString;
  }
}

function formatMonthYear(date) {
  return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

function isSameDay(a, b) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export default function CalendarView({
  entries = [],
  currentMonth = new Date(),
  onMonthChange,
}) {
  const [selectedDate, setSelectedDate] = useState(null);

  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();
  const today = new Date();

  const calendarDays = useMemo(() => getCalendarDays(year, month), [year, month]);

  const entriesByDate = useMemo(() => {
    const map = {};
    entries.forEach((entry) => {
      const time = entry.proposedTime || entry.confirmedTime;
      if (!time) return;
      const d = new Date(time);
      const key = dateKey(d);
      if (!map[key]) map[key] = [];
      map[key].push(entry);
    });
    return map;
  }, [entries]);

  const handlePrevMonth = useCallback(() => {
    if (onMonthChange) {
      onMonthChange(new Date(year, month - 1, 1));
    }
  }, [onMonthChange, year, month]);

  const handleNextMonth = useCallback(() => {
    if (onMonthChange) {
      onMonthChange(new Date(year, month + 1, 1));
    }
  }, [onMonthChange, year, month]);

  const handleDayClick = useCallback(
    (day) => {
      if (day.getMonth() !== month) return;
      setSelectedDate((prev) => (prev && isSameDay(prev, day) ? null : day));
    },
    [month]
  );

  const selectedEntries = useMemo(() => {
    if (!selectedDate) return [];
    const key = dateKey(selectedDate);
    return entriesByDate[key] || [];
  }, [selectedDate, entriesByDate]);

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <button
          type="button"
          className={styles.navButton}
          onClick={handlePrevMonth}
          aria-label="Previous month"
        >
          <Icon name="chevronLeft" size={20} />
        </button>
        <span className={styles.monthTitle}>{formatMonthYear(currentMonth)}</span>
        <button
          type="button"
          className={styles.navButton}
          onClick={handleNextMonth}
          aria-label="Next month"
        >
          <Icon name="chevronRight" size={20} />
        </button>
      </div>

      <div className={styles.grid} role="grid" aria-label="Calendar">
        {DAY_NAMES.map((name) => (
          <div key={name} className={styles.dayHeader} role="columnheader">
            {name}
          </div>
        ))}

        {calendarDays.map((day, idx) => {
          const isCurrentMonth = day.getMonth() === month;
          const isToday = isSameDay(day, today);
          const isSelected = selectedDate && isSameDay(day, selectedDate);
          const key = dateKey(day);
          const dayEntries = entriesByDate[key] || [];

          let cellClass = styles.dayCell;
          if (!isCurrentMonth) cellClass += ` ${styles.dayCellOutside}`;
          if (isSelected) cellClass += ` ${styles.dayCellSelected}`;

          return (
            <div
              key={idx}
              className={cellClass}
              onClick={() => handleDayClick(day)}
              role="gridcell"
              aria-selected={isSelected || undefined}
              tabIndex={isCurrentMonth ? 0 : -1}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleDayClick(day);
                }
              }}
            >
              <span className={isToday ? styles.dayToday : styles.dayNumber}>
                {day.getDate()}
              </span>

              {dayEntries.length > 0 && (
                <div className={styles.dots}>
                  {dayEntries.map((entry) => {
                    const status = (entry.status || 'proposed').toLowerCase();
                    const dotCls = DOT_CLASS_MAP[status] || styles.dotDefault;
                    return (
                      <span
                        key={entry.viewingId}
                        className={`${styles.dot} ${dotCls}`}
                        title={`${entry.leadName} - ${entry.listingTitle}`}
                      />
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {selectedDate && (
        <div className={styles.details}>
          <span className={styles.detailsTitle}>
            Viewings for{' '}
            {selectedDate.toLocaleDateString('en-US', {
              weekday: 'long',
              month: 'long',
              day: 'numeric',
            })}
          </span>

          {selectedEntries.length === 0 ? (
            <div className={styles.emptyDetails}>No viewings scheduled for this day.</div>
          ) : (
            selectedEntries.map((entry) => {
              const status = (entry.status || 'proposed').toLowerCase();
              const variant = STATUS_VARIANT_MAP[status] || 'neutral';
              const displayTime = entry.confirmedTime || entry.proposedTime;

              return (
                <div key={entry.viewingId} className={styles.viewingItem}>
                  <div className={styles.viewingInfo}>
                    <span className={styles.viewingLead}>{entry.leadName}</span>
                    <span className={styles.viewingListing}>{entry.listingTitle}</span>
                    <span className={styles.viewingTime}>{formatTime(displayTime)}</span>
                  </div>
                  <StatusBadge
                    status={status.charAt(0).toUpperCase() + status.slice(1)}
                    variant={variant}
                  />
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}

CalendarView.propTypes = {
  entries: PropTypes.arrayOf(
    PropTypes.shape({
      viewingId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
      leadName: PropTypes.string,
      listingTitle: PropTypes.string,
      proposedTime: PropTypes.string,
      confirmedTime: PropTypes.string,
      status: PropTypes.string,
    })
  ),
  currentMonth: PropTypes.instanceOf(Date),
  onMonthChange: PropTypes.func,
};
