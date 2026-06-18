import { useEffect } from 'react';
import PropTypes from 'prop-types';
import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import styles from './MapView.module.css';

/* Fix default marker icon paths for bundled builds */
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

/**
 * Formats a number as USD currency with commas.
 * @param {number} value
 * @returns {string}
 */
function formatPrice(value) {
  if (value == null) return '$0';
  return `$${Number(value).toLocaleString('en-US')}`;
}

function MapEventHandler({ onBoundsChange }) {
  const map = useMapEvents({
    moveend() {
      if (onBoundsChange) {
        const bounds = map.getBounds();
        onBoundsChange({
          north: bounds.getNorth(),
          south: bounds.getSouth(),
          east: bounds.getEast(),
          west: bounds.getWest(),
        });
      }
    },
  });

  useEffect(() => {
    if (onBoundsChange) {
      const bounds = map.getBounds();
      onBoundsChange({
        north: bounds.getNorth(),
        south: bounds.getSouth(),
        east: bounds.getEast(),
        west: bounds.getWest(),
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return null;
}

MapEventHandler.propTypes = {
  onBoundsChange: PropTypes.func,
};

export default function MapView({
  listings = [],
  center = [40.7128, -74.006],
  zoom = 12,
  onBoundsChange,
}) {
  return (
    <div className={styles.container}>
      <MapContainer
        center={center}
        zoom={zoom}
        className={styles.map}
        scrollWheelZoom
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <MapEventHandler onBoundsChange={onBoundsChange} />
        {listings.map((listing) => {
          const lat = listing.latitude ?? listing.lat;
          const lng = listing.longitude ?? listing.lng;
          if (lat == null || lng == null) return null;

          return (
            <Marker key={listing.id} position={[lat, lng]}>
              <Popup>
                <div className={styles.popupContent}>
                  <span className={styles.popupTitle}>{listing.title}</span>
                  <span className={styles.popupPrice}>{formatPrice(listing.price)}</span>
                  <a href={`/listings/${listing.id}`} className={styles.popupLink}>
                    View Details
                  </a>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
}

MapView.propTypes = {
  listings: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
      title: PropTypes.string,
      price: PropTypes.number,
      latitude: PropTypes.number,
      longitude: PropTypes.number,
      lat: PropTypes.number,
      lng: PropTypes.number,
    })
  ),
  center: PropTypes.arrayOf(PropTypes.number),
  zoom: PropTypes.number,
  onBoundsChange: PropTypes.func,
};
