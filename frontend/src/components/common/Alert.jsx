import PropTypes from 'prop-types';
import styles from './Alert.module.css';
import Icon from './Icon';

const variantMap = {
  success: { className: styles.success, icon: 'check' },
  warning: { className: styles.warning, icon: 'alertCircle' },
  error: { className: styles.error, icon: 'alertCircle' },
  info: { className: styles.info, icon: 'info' },
};

export default function Alert({ variant = 'info', children, onClose, closable = false }) {
  const config = variantMap[variant] || variantMap.info;
  const role = variant === 'error' ? 'alert' : 'status';

  return (
    <div className={`${styles.alert} ${config.className}`} role={role}>
      <span className={styles.icon}>
        <Icon name={config.icon} size={18} />
      </span>
      <div className={styles.content}>{children}</div>
      {closable && onClose && (
        <button
          type="button"
          className={styles.closeButton}
          onClick={onClose}
          aria-label="Close alert"
        >
          <Icon name="x" size={16} />
        </button>
      )}
    </div>
  );
}

Alert.propTypes = {
  variant: PropTypes.oneOf(['success', 'warning', 'error', 'info']),
  children: PropTypes.node.isRequired,
  onClose: PropTypes.func,
  closable: PropTypes.bool,
};
