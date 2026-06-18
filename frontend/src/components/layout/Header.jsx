import PropTypes from 'prop-types';
import { Link } from 'react-router-dom';
import Icon from '../common/Icon';
import styles from './Header.module.css';

export default function Header({ onToggleSidebar, isSidebarOpen }) {
  return (
    <header className={styles.header}>
      <div className={styles.leftSection}>
        <button
          className={styles.hamburger}
          onClick={onToggleSidebar}
          aria-label={isSidebarOpen ? 'Close sidebar' : 'Open sidebar'}
          aria-expanded={isSidebarOpen}
        >
          <Icon name="menu" size={24} />
        </button>
        <Link to="/" className={styles.brand}>
          EstateHub
        </Link>
      </div>

      <div className={styles.rightSection}>
        <div className={styles.userInfo}>
          <div className={styles.avatar} aria-hidden="true">
            U
          </div>
          <span>User</span>
        </div>
      </div>
    </header>
  );
}

Header.propTypes = {
  onToggleSidebar: PropTypes.func.isRequired,
  isSidebarOpen: PropTypes.bool.isRequired,
};
