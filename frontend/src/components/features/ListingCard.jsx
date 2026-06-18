import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import PropTypes from 'prop-types';
import styles from './ListingCard.module.css';
import Card from '../common/Card';
import Icon from '../common/Icon';

/**
 * Formats a number as USD currency with commas.
 * @param {number} value
 * @returns {string}
 */
function formatPrice(value) {
  if (value == null) return '$0';
  return `$${Number(value).toLocaleString('en-US')}`;
}

export default function ListingCard({ listing }) {
  const navigate = useNavigate();
  const { id, title, type, price, beds, baths, area, media } = listing;
  const coverPhoto = Array.isArray(media) && media.length > 0 ? media[0] : null;
  const coverUrl = coverPhoto
    ? typeof coverPhoto === 'string'
      ? coverPhoto
      : coverPhoto.url
    : null;

  const handleClick = useCallback(() => {
    navigate(`/listings/${id}`);
  }, [navigate, id]);

  return (
    <Card hoverable onClick={handleClick} className={styles.card}>
      <div className={styles.imageWrapper}>
        {coverUrl ? (
          <img src={coverUrl} alt={title || 'Listing photo'} className={styles.image} />
        ) : (
          <div className={styles.placeholder}>
            <Icon name="home" size={48} />
          </div>
        )}
        {type && <span className={styles.typeBadge}>{type}</span>}
      </div>

      <div className={styles.body}>
        <span className={styles.price}>{formatPrice(price)}</span>
        <span className={styles.title}>{title}</span>

        <div className={styles.badges}>
          {beds != null && (
            <span className={styles.badge}>
              <span className={styles.badgeValue}>{beds}</span> Beds
            </span>
          )}
          {baths != null && (
            <span className={styles.badge}>
              <span className={styles.badgeValue}>{baths}</span> Baths
            </span>
          )}
          {area != null && (
            <span className={styles.badge}>
              <span className={styles.badgeValue}>{area.toLocaleString()}</span> sqft
            </span>
          )}
        </div>
      </div>
    </Card>
  );
}

ListingCard.propTypes = {
  listing: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
    title: PropTypes.string,
    type: PropTypes.string,
    price: PropTypes.number,
    beds: PropTypes.number,
    baths: PropTypes.number,
    area: PropTypes.number,
    media: PropTypes.array,
  }).isRequired,
};
