import { useEffect, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import Layout from '../components/layout/Layout';
import LoadingSpinner from '../components/common/LoadingSpinner';
import Alert from '../components/common/Alert';
import StatusBadge from '../components/common/StatusBadge';
import Icon from '../components/common/Icon';
import MapView from '../components/features/MapView';
import LeadForm from '../components/features/LeadForm';
import { useListing } from '../hooks/useListing';
import { post } from '../services/api';
import styles from './ListingDetailPage.module.css';

/**
 * Formats a number as USD currency with commas.
 * @param {number} value
 * @returns {string}
 */
function formatPrice(value) {
  if (value == null) return '$0';
  return `$${Number(value).toLocaleString('en-US')}`;
}

export default function ListingDetailPage() {
  const { id } = useParams();
  const { listing, loading, error } = useListing(id);

  useEffect(() => {
    if (listing && listing.title) {
      document.title = `${listing.title} | EstateHub`;
    }
    return () => {
      document.title = 'EstateHub';
    };
  }, [listing]);

  const handleLeadSubmit = useCallback(async (data) => {
    await post('/leads', data);
  }, []);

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
          {error.message || 'Failed to load listing details. Please try again.'}
        </Alert>
      </Layout>
    );
  }

  if (!listing) {
    return (
      <Layout>
        <Alert variant="warning">Listing not found.</Alert>
      </Layout>
    );
  }

  const {
    title,
    type,
    price,
    beds,
    baths,
    area,
    description,
    amenities,
    media,
    latitude,
    longitude,
    lat,
    lng,
  } = listing;

  const mediaList = Array.isArray(media) ? media : [];
  const listingLat = latitude ?? lat;
  const listingLng = longitude ?? lng;
  const hasCoords = listingLat != null && listingLng != null;

  const amenitiesList = Array.isArray(amenities)
    ? amenities
    : typeof amenities === 'string'
      ? amenities.split(',').map((a) => a.trim()).filter(Boolean)
      : [];

  return (
    <Layout>
      <div className={styles.container}>
        {mediaList.length > 0 ? (
          <div className={styles.gallery}>
            <img
              src={typeof mediaList[0] === 'string' ? mediaList[0] : mediaList[0].url}
              alt={title || 'Listing photo'}
              className={styles.mainImage}
            />
            {mediaList.length > 1 && (
              <div className={styles.thumbnailColumn}>
                {mediaList.slice(1, 4).map((item, idx) => {
                  const url = typeof item === 'string' ? item : item.url;
                  return (
                    <img
                      key={idx}
                      src={url}
                      alt={`${title || 'Listing'} photo ${idx + 2}`}
                      className={styles.thumbnail}
                    />
                  );
                })}
              </div>
            )}
          </div>
        ) : (
          <div className={styles.noImage}>
            <Icon name="home" size={64} />
          </div>
        )}

        <div className={styles.header}>
          <div className={styles.titleGroup}>
            <h1 className={styles.title}>{title}</h1>
            {type && <StatusBadge status={type} variant="info" />}
          </div>
          <span className={styles.price}>{formatPrice(price)}</span>
        </div>

        <div className={styles.stats}>
          {beds != null && (
            <div className={styles.stat}>
              <span className={styles.statValue}>{beds}</span>
              <span className={styles.statLabel}>Beds</span>
            </div>
          )}
          {baths != null && (
            <div className={styles.stat}>
              <span className={styles.statValue}>{baths}</span>
              <span className={styles.statLabel}>Baths</span>
            </div>
          )}
          {area != null && (
            <div className={styles.stat}>
              <span className={styles.statValue}>{area.toLocaleString()}</span>
              <span className={styles.statLabel}>Sqft</span>
            </div>
          )}
        </div>

        {description && (
          <div className={styles.section}>
            <h2 className={styles.sectionTitle}>Description</h2>
            <p className={styles.description}>{description}</p>
          </div>
        )}

        {amenitiesList.length > 0 && (
          <div className={styles.section}>
            <h2 className={styles.sectionTitle}>Amenities</h2>
            <ul className={styles.amenitiesList}>
              {amenitiesList.map((amenity, idx) => (
                <li key={idx} className={styles.amenityItem}>
                  <Icon name="check" size={14} />
                  {amenity}
                </li>
              ))}
            </ul>
          </div>
        )}

        {hasCoords && (
          <div className={styles.section}>
            <h2 className={styles.sectionTitle}>Location</h2>
            <div className={styles.mapSection}>
              <MapView
                listings={[{ id: listing.id, title, price, latitude: listingLat, longitude: listingLng }]}
                center={[listingLat, listingLng]}
                zoom={15}
              />
            </div>
          </div>
        )}

        <div className={styles.section}>
          <h2 className={styles.sectionTitle}>Interested in this property?</h2>
          <div className={styles.leadFormSection}>
            <LeadForm listingId={id} onSubmit={handleLeadSubmit} />
          </div>
        </div>
      </div>
    </Layout>
  );
}
