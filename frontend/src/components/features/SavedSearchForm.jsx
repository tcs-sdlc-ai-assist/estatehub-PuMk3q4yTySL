import { useState, useCallback } from 'react';
import PropTypes from 'prop-types';
import styles from './SavedSearchForm.module.css';
import FormField from '../common/FormField';
import Button from '../common/Button';
import Alert from '../common/Alert';

const PROPERTY_TYPES = ['House', 'Apartment', 'Condo', 'Townhouse', 'Land', 'Commercial'];
const BED_OPTIONS = ['Any', '1', '2', '3', '4', '5+'];

const INITIAL_STATE = {
  email: '',
  type: '',
  minPrice: '',
  maxPrice: '',
  beds: '',
  area: '',
  honeypot: '',
};

export default function SavedSearchForm({ onSubmit }) {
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
    if (!form.email.trim()) {
      errs.email = 'Email is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      errs.email = 'Enter a valid email address.';
    }
    return errs;
  }, [form.email]);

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
        const { honeypot, email, ...filters } = form;
        await onSubmit({ email: email.trim(), filters });
        setSubmitted(true);
        setForm(INITIAL_STATE);
      } catch (err) {
        setErrors({ form: err.message || 'Something went wrong. Please try again.' });
      } finally {
        setLoading(false);
      }
    },
    [form, validate, onSubmit]
  );

  if (submitted) {
    return (
      <Alert variant="success">
        Your saved search has been created! You will receive email alerts when new listings match your criteria.
      </Alert>
    );
  }

  return (
    <form className={styles.container} onSubmit={handleSubmit} noValidate>
      {errors.form && <Alert variant="error">{errors.form}</Alert>}

      <FormField
        label="Email Address"
        name="email"
        type="email"
        value={form.email}
        onChange={handleChange}
        error={errors.email}
        required
        placeholder="you@example.com"
      />

      <div className={styles.filtersGrid}>
        <FormField label="Property Type" name="type">
          <select
            id="field-type"
            name="type"
            value={form.type}
            onChange={handleChange}
          >
            <option value="">All Types</option>
            {PROPERTY_TYPES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </FormField>

        <div className={styles.priceRange}>
          <FormField
            label="Min Price"
            name="minPrice"
            type="number"
            value={form.minPrice}
            onChange={handleChange}
            placeholder="$0"
          />
          <span className={styles.priceSeparator}>–</span>
          <FormField
            label="Max Price"
            name="maxPrice"
            type="number"
            value={form.maxPrice}
            onChange={handleChange}
            placeholder="Any"
          />
        </div>

        <FormField label="Beds" name="beds">
          <select
            id="field-beds"
            name="beds"
            value={form.beds}
            onChange={handleChange}
          >
            {BED_OPTIONS.map((b) => (
              <option key={b} value={b === 'Any' ? '' : b}>
                {b === 'Any' ? 'Any' : `${b} Bed${b === '1' ? '' : 's'}`}
              </option>
            ))}
          </select>
        </FormField>

        <FormField
          label="Min Area (sqft)"
          name="area"
          type="number"
          value={form.area}
          onChange={handleChange}
          placeholder="Any"
        />
      </div>

      {/* Honeypot field — hidden from real users */}
      <div className={styles.honeypot} aria-hidden="true">
        <label htmlFor="field-website">Website</label>
        <input
          id="field-website"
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
          Save Search
        </Button>
      </div>
    </form>
  );
}

SavedSearchForm.propTypes = {
  onSubmit: PropTypes.func.isRequired,
};
