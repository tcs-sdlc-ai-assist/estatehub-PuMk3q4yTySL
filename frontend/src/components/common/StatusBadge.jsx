import PropTypes from 'prop-types';
import styles from './StatusBadge.module.css';

const variantMap = {
  success: styles.success,
  warning: styles.warning,
  error: styles.error,
  info: styles.info,
  neutral: styles.neutral,
};

export default function StatusBadge({ status, variant = 'neutral' }) {
  return (
    <span
      className={`${styles.badge} ${variantMap[variant] || variantMap.neutral}`}
      role="status"
    >
      {status}
    </span>
  );
}

StatusBadge.propTypes = {
  status: PropTypes.string.isRequired,
  variant: PropTypes.oneOf(['success', 'warning', 'error', 'info', 'neutral']),
};
