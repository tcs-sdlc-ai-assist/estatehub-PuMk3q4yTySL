import PropTypes from 'prop-types';
import styles from './LoadingSpinner.module.css';

const sizeMap = {
  sm: styles.sm,
  md: styles.md,
  lg: styles.lg,
};

export default function LoadingSpinner({ size = 'md' }) {
  return (
    <span
      className={`${styles.spinner} ${sizeMap[size] || sizeMap.md}`}
      role="status"
      aria-label="Loading"
    />
  );
}

LoadingSpinner.propTypes = {
  size: PropTypes.oneOf(['sm', 'md', 'lg']),
};
