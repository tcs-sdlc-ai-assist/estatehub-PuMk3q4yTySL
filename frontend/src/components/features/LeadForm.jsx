import { useState, useCallback } from 'react';
import PropTypes from 'prop-types';
import styles from './LeadForm.module.css';
import FormField from '../common/FormField';
import Button from '../common/Button';
import Alert from '../common/Alert';

const INITIAL_STATE = {
  name: '',
  email: '',
  phone: '',
  message: '',
  honeypot: '',
};

export default function LeadForm({ listingId, onSubmit }) {
  const [form, setForm] = useState(INITIAL_STATE);
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleChange = useCallback((e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  }, []);

  const validate = useCallback(() => {
    const errs = {};
    if (!form.name.trim()) {
      errs.name = 'Name is required.';
    }
    if (!form.email.trim()) {
      errs.email = 'Email is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      errs.email = 'Enter a valid email address.';
    }
    if (!form.message.trim()) {
      errs.message = 'Message is required.';
    }
    return errs;
  }, [form.name, form.email, form.message]);

  const handleSubmit = useCallback(
    async (e) => {
      e.preventDefault();

      if (form.honeypot) return;

      const errs = validate();
      if (Object.keys(errs).length > 0) {
        setErrors(errs);
        return;
      }

      setLoading(true);
      try {
        const { honeypot, ...payload } = form;
        await onSubmit({ ...payload, listingId });
        setSubmitted(true);
        setForm(INITIAL_STATE);
      } catch (err) {
        setErrors({ form: err.message || 'Something went wrong. Please try again.' });
      } finally {
        setLoading(false);
      }
    },
    [form, validate, onSubmit, listingId]
  );

  if (submitted) {
    return (
      <Alert variant="success">
        Thank you for your inquiry! We will get back to you shortly.
      </Alert>
    );
  }

  return (
    <form className={styles.container} onSubmit={handleSubmit} noValidate>
      {errors.form && <Alert variant="error">{errors.form}</Alert>}

      <FormField
        label="Name"
        name="name"
        value={form.name}
        onChange={handleChange}
        error={errors.name}
        required
        placeholder="Your full name"
      />

      <FormField
        label="Email"
        name="email"
        type="email"
        value={form.email}
        onChange={handleChange}
        error={errors.email}
        required
        placeholder="you@example.com"
      />

      <FormField
        label="Phone"
        name="phone"
        type="tel"
        value={form.phone}
        onChange={handleChange}
        placeholder="(555) 123-4567"
      />

      <FormField label="Message" name="message" required error={errors.message}>
        <textarea
          id="field-message"
          name="message"
          value={form.message}
          onChange={handleChange}
          placeholder="I'm interested in this property..."
          rows={4}
          aria-required="true"
          aria-invalid={errors.message ? 'true' : undefined}
          aria-describedby={errors.message ? 'field-message-error' : undefined}
        />
      </FormField>

      {/* Honeypot field — hidden from real users */}
      <div className={styles.honeypot} aria-hidden="true">
        <label htmlFor="field-company">Company</label>
        <input
          id="field-company"
          name="honeypot"
          type="text"
          value={form.honeypot}
          onChange={handleChange}
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

      <div className={styles.actions}>
        <Button type="submit" variant="primary" loading={loading} disabled={loading}>
          Send Inquiry
        </Button>
      </div>
    </form>
  );
}

LeadForm.propTypes = {
  listingId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  onSubmit: PropTypes.func.isRequired,
};
