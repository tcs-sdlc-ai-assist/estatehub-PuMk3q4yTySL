import { Link } from 'react-router-dom';
import Icon from '../components/common/Icon';
import styles from './NotFoundPage.module.css';

export default function NotFoundPage() {
  return (
    <div className={styles.container}>
      <div className={styles.iconWrapper}>
        <Icon name="alertCircle" size={64} />
      </div>
      <h1 className={styles.heading}>Page Not Found</h1>
      <p className={styles.message}>
        The page you&apos;re looking for doesn&apos;t exist or has been moved.
      </p>
      <Link to="/" className={styles.homeLink}>
        <Icon name="home" size={18} />
        Back to Home
      </Link>
    </div>
  );
}
