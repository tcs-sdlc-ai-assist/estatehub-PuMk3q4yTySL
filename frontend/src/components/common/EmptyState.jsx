import PropTypes from 'prop-types';
import styles from './EmptyState.module.css';
import Icon from './Icon';
import Button from './Button';

export default function EmptyState({ icon, title, message, action }) {
  return (
    <div className={styles.container}>
      {icon && (
        <div className={styles.icon}>
          <Icon name={icon} size={48} />
        </div>
      )}
      {title && <h3 className={styles.title}>{title}</h3>}
      {message && <p className={styles.message}>{message}</p>}
      {action && (
        <Button
          variant={action.variant || 'primary'}
          size={action.size || 'md'}
          onClick={action.onClick}
        >
          {action.label}
        </Button>
      )}
    </div>
  );
}

EmptyState.propTypes = {
  icon: PropTypes.string,
  title: PropTypes.string,
  message: PropTypes.string,
  action: PropTypes.shape({
    label: PropTypes.string.isRequired,
    onClick: PropTypes.func.isRequired,
    variant: PropTypes.string,
    size: PropTypes.string,
  }),
};
