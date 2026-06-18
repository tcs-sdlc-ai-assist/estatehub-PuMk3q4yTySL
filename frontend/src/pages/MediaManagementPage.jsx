import { useState, useEffect, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import Layout from '../components/layout/Layout';
import LoadingSpinner from '../components/common/LoadingSpinner';
import Alert from '../components/common/Alert';
import Button from '../components/common/Button';
import Icon from '../components/common/Icon';
import MediaReorder from '../components/features/MediaReorder';
import { useAuth } from '../context/AuthContext';
import { useListing } from '../hooks/useListing';
import { patch } from '../services/api';
import styles from './MediaManagementPage.module.css';

export default function MediaManagementPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { listing, loading, error, refetch } = useListing(id);

  const [media, setMedia] = useState([]);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(null);
  const [saveSuccess, setSaveSuccess] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    if (listing && Array.isArray(listing.media)) {
      setMedia(listing.media);
    }
  }, [listing]);

  const handleReorder = useCallback((reordered) => {
    setMedia(reordered);
    setSaveSuccess(false);
  }, []);

  const handleSetCover = useCallback((index) => {
    setMedia((prev) =>
      prev.map((item, i) => ({
        ...item,
        isCover: i === index,
      }))
    );
    setSaveSuccess(false);
  }, []);

  const handleSave = useCallback(async () => {
    setSaving(true);
    setSaveError(null);
    setSaveSuccess(false);

    try {
      await patch(`/listings/${id}`, { media });
      setSaveSuccess(true);
      refetch();
    } catch (err) {
      setSaveError(err.message || 'Failed to save media order.');
    } finally {
      setSaving(false);
    }
  }, [id, media, refetch]);

  if (!isAuthenticated) {
    return null;
  }

  if (loading) {
    return (
      <Layout>
        <div className={styles.loadingWrapper}>
          <LoadingSpinner size="lg" />
        </div>
      </Layout>
    );
  }

  if (error) {
    return (
      <Layout>
        <Alert variant="error">
          {error.message || 'Failed to load listing media.'}
        </Alert>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className={styles.container}>
        <Link to={`/listings/${id}`} className={styles.backLink}>
          <Icon name="chevronLeft" size={16} />
          Back to Listing
        </Link>

        <div className={styles.header}>
          <h1 className={styles.title}>Manage Media — {listing?.title || 'Listing'}</h1>
          <div className={styles.actions}>
            <Button
              variant="primary"
              onClick={handleSave}
              loading={saving}
              disabled={saving}
            >
              Save Changes
            </Button>
          </div>
        </div>

        {saveError && <Alert variant="error">{saveError}</Alert>}
        {saveSuccess && <Alert variant="success">Media order saved successfully!</Alert>}

        <MediaReorder
          media={media}
          onReorder={handleReorder}
          onSetCover={handleSetCover}
        />
      </div>
    </Layout>
  );
}
