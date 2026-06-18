import { useState, useCallback } from 'react';
import PropTypes from 'prop-types';
import styles from './ViewingScheduler.module.css';
import FormField from '../common/FormField';
import Button from '../common/Button';
import Alert from '../common/Alert';

export default function ViewingScheduler({ leadId, listingId, onSchedule }) {
  const [dateTime, setDateTime] = useState('');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const validate = useCallback(() => {
    const errs = {};
    if (!dateTime) {
      errs.dateTime = 'Please select a date and time.';
    } else {
      const selected = new Date(dateTime);
      if (isNaN(selected.getTime())) {
        errs.dateTime = 'Invalid date and time.';
      } else if (selected <= new Date()) {
        errs.dateTime = 'Date must be in the future.';
      }
    }
    return errs;
  }, [dateTime]);

  const handleSubmit = useCallback(
    async (e) => {
      e.preventDefault();

      const errs = validate();
      if (Object.keys(errs).length > 0) {
        setErrors(errs);
        return;
      }

      setLoading(true);
      try {
        await onSchedule({
          leadId,
          listingId,
          proposedTime: dateTime,
          notes: notes.trim(),
        });
        setSubmitted(true);
        setDateTime('');
        setNotes('');
      } catch (err) {
        setErrors({ form: err.message || 'Failed to schedule viewing. Please try again.' });
      } finally {
        setLoading(false);
      }
    },
    [dateTime, notes, validate, onSchedule, leadId, listingId]
  );

  if (submitted) {
    return (
      <Alert variant="success">
        Viewing has been scheduled successfully! The lead will be notified.
      </Alert>
    );
  }

  return (
    <form className={styles.container} onSubmit={handleSubmit} noValidate>
      {errors.form && <Alert variant="error">{errors.form}</Alert>}

      <FormField
        label="Date & Time"
        name="dateTime"
        type="datetime-local"
        value={dateTime}
        onChange={(e) => {
          setDateTime(e.target.value);
          setErrors((prev) => ({ ...prev, dateTime: undefined }));
        }}
        error={errors.dateTime}
        required
      />

      <FormField label="Notes" name="notes">
        <textarea
          id="field-notes"
          name="notes"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Any special instructions or notes..."
          rows={3}
        />
      </FormField>

      <div className={styles.actions}>
        <Button type="submit" variant="primary" loading={loading} disabled={loading}>
          Schedule Viewing
        </Button>
      </div>
    </form>
  );
}

ViewingScheduler.propTypes = {
  leadId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  listingId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  onSchedule: PropTypes.func.isRequired,
};
