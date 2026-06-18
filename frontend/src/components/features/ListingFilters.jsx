import { useState, useCallback } from 'react';
import PropTypes from 'prop-types';
import styles from './ListingFilters.module.css';
import FormField from '../common/FormField';
import Button from '../common/Button';
import Icon from '../common/Icon';

const PROPERTY_TYPES = ['House', 'Apartment', 'Condo', 'Townhouse', 'Land', 'Commercial'];
const BED_OPTIONS = ['Any', '1', '2', '3', '4', '5+'];

const DEFAULT_FILTERS = {
  type: '',
  minPrice: '',
  maxPrice: '',
  beds: '',
  area: '',
};

export default function ListingFilters({ filters = DEFAULT_FILTERS, onChange }) {
  const [expanded, setExpanded] = useState(false);

  const handleChange = useCallback(
    (e) => {
      const { name, value } = e.target;
      onChange({ ...filters, [name]: value });
    },
    [filters, onChange]
  );

  const handleApply = useCallback(
    (e) => {
      e.preventDefault();
      onChange(filters);
    },
    [filters, onChange]
  );

  const handleClear = useCallback(() => {
    onChange({ ...DEFAULT_FILTERS });
  }, [onChange]);

  const toggleExpanded = useCallback(() => {
    setExpanded((prev) => !prev);
  }, []);

  return (
    <form className={styles.container} onSubmit={handleApply}>
      <button
        type="button"
        className={styles.toggleButton}
        onClick={toggleExpanded}
        aria-expanded={expanded}
      >
        <Icon name="filter" size={18} />
        {expanded ? 'Hide Filters' : 'Show Filters'}
      </button>

      <div className={`${styles.filtersGrid} ${expanded ? '' : styles.collapsed}`}>
        <FormField label="Property Type" name="type">
          <select
            id="field-type"
            name="type"
            value={filters.type || ''}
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
            value={filters.minPrice || ''}
            onChange={handleChange}
            placeholder="$0"
          />
          <span className={styles.priceSeparator}>–</span>
          <FormField
            label="Max Price"
            name="maxPrice"
            type="number"
            value={filters.maxPrice || ''}
            onChange={handleChange}
            placeholder="Any"
          />
        </div>

        <FormField label="Beds" name="beds">
          <select
            id="field-beds"
            name="beds"
            value={filters.beds || ''}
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
          value={filters.area || ''}
          onChange={handleChange}
          placeholder="Any"
        />
      </div>

      <div className={`${styles.actions} ${expanded ? '' : styles.collapsed}`}>
        <Button type="submit" variant="primary">
          Apply Filters
        </Button>
        <Button type="button" variant="secondary" onClick={handleClear}>
          Clear
        </Button>
      </div>
    </form>
  );
}

ListingFilters.propTypes = {
  filters: PropTypes.shape({
    type: PropTypes.string,
    minPrice: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    maxPrice: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    beds: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    area: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  }),
  onChange: PropTypes.func.isRequired,
};
