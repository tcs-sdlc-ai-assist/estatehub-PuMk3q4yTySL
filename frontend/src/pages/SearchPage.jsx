import { useState, useCallback, useMemo } from 'react';
import Layout from '../components/layout/Layout';
import SearchBar from '../components/common/SearchBar';
import ListingCard from '../components/features/ListingCard';
import ListingFilters from '../components/features/ListingFilters';
import MapView from '../components/features/MapView';
import LoadingSpinner from '../components/common/LoadingSpinner';
import Alert from '../components/common/Alert';
import EmptyState from '../components/common/EmptyState';
import Icon from '../components/common/Icon';
import { useListings } from '../hooks/useListings';
import styles from './SearchPage.module.css';

const DEFAULT_FILTERS = {
  type: '',
  minPrice: '',
  maxPrice: '',
  beds: '',
  area: '',
};

export default function SearchPage() {
  const [page, setPage] = useState(1);
  const [pageSize] = useState(12);
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState('grid');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const mergedFilters = useMemo(() => {
    const f = { ...filters };
    if (searchQuery) {
      f.q = searchQuery;
    }
    return f;
  }, [filters, searchQuery]);

  const { listings, totalCount, loading, error, refetch } = useListings({
    page,
    pageSize,
    filters: mergedFilters,
  });

  const totalPages = Math.ceil(totalCount / pageSize);

  const handleSearch = useCallback((value) => {
    setSearchQuery(value);
    setPage(1);
  }, []);

  const handleFiltersChange = useCallback((newFilters) => {
    setFilters(newFilters);
    setPage(1);
  }, []);

  const handlePrevPage = useCallback(() => {
    setPage((p) => Math.max(1, p - 1));
  }, []);

  const handleNextPage = useCallback(() => {
    setPage((p) => Math.min(totalPages, p + 1));
  }, [totalPages]);

  const toggleMobileFilters = useCallback(() => {
    setMobileFiltersOpen((prev) => !prev);
  }, []);

  return (
    <Layout>
      <div className={styles.container}>
        <div className={styles.searchHeader}>
          <div className={styles.searchBarWrapper}>
            <SearchBar
              value={searchQuery}
              onChange={handleSearch}
              placeholder="Search listings by title, location..."
            />
          </div>
          <div className={styles.viewToggle}>
            <button
              type="button"
              className={`${styles.toggleButton} ${viewMode === 'grid' ? styles.toggleButtonActive : ''}`}
              onClick={() => setViewMode('grid')}
              aria-label="Grid view"
            >
              <Icon name="grid" size={18} />
            </button>
            <button
              type="button"
              className={`${styles.toggleButton} ${viewMode === 'map' ? styles.toggleButtonActive : ''}`}
              onClick={() => setViewMode('map')}
              aria-label="Map view"
            >
              <Icon name="mapPin" size={18} />
            </button>
          </div>
        </div>

        <button
          type="button"
          className={styles.mobileFilterToggle}
          onClick={toggleMobileFilters}
          aria-expanded={mobileFiltersOpen}
        >
          <Icon name="filter" size={18} />
          {mobileFiltersOpen ? 'Hide Filters' : 'Show Filters'}
        </button>

        {error && (
          <Alert variant="error">
            {error.message || 'Failed to load listings. Please try again.'}
          </Alert>
        )}

        <div className={styles.body}>
          <aside className={`${styles.sidebar} ${mobileFiltersOpen ? styles.sidebarOpen : ''}`}>
            <ListingFilters filters={filters} onChange={handleFiltersChange} />
          </aside>

          <div className={styles.main}>
            {loading ? (
              <div className={styles.loadingWrapper}>
                <LoadingSpinner size="lg" />
              </div>
            ) : listings.length === 0 ? (
              <EmptyState
                icon="search"
                title="No listings found"
                message="Try adjusting your search or filter criteria."
                action={{ label: 'Clear Filters', onClick: () => handleFiltersChange(DEFAULT_FILTERS) }}
              />
            ) : viewMode === 'grid' ? (
              <div className={styles.listingGrid}>
                {listings.map((listing) => (
                  <ListingCard key={listing.id} listing={listing} />
                ))}
              </div>
            ) : (
              <div className={styles.mapWrapper}>
                <MapView listings={listings} />
              </div>
            )}

            {!loading && listings.length > 0 && totalPages > 1 && (
              <div className={styles.pagination}>
                <button
                  type="button"
                  className={styles.pageButton}
                  disabled={page <= 1}
                  onClick={handlePrevPage}
                  aria-label="Previous page"
                >
                  <Icon name="chevronLeft" size={16} />
                </button>
                <span className={styles.pageInfo}>
                  Page {page} of {totalPages}
                </span>
                <button
                  type="button"
                  className={styles.pageButton}
                  disabled={page >= totalPages}
                  onClick={handleNextPage}
                  aria-label="Next page"
                >
                  <Icon name="chevronRight" size={16} />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
