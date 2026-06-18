import { useCallback } from 'react';
import { useSavedSearch } from '../hooks/useSavedSearch';
import SavedSearchForm from '../components/features/SavedSearchForm';
import styles from './SavedSearchPage.module.css';

export default function SavedSearchPage() {
  const { createSavedSearch } = useSavedSearch();

  const handleSubmit = useCallback(
    async ({ email, filters }) => {
      await createSavedSearch(email, filters);
    },
    [createSavedSearch]
  );

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <h1 className={styles.heading}>Save Your Search</h1>
        <p className={styles.description}>
          Set up your search criteria below and we will send you email alerts
          whenever new listings match your preferences. Stay ahead of the market
          without lifting a finger.
        </p>
        <SavedSearchForm onSubmit={handleSubmit} />
      </div>
    </div>
  );
}
