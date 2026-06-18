import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/layout/Layout';
import DataTable from '../components/common/DataTable';
import StatusBadge from '../components/common/StatusBadge';
import Alert from '../components/common/Alert';
import { useAuth } from '../context/AuthContext';
import { useViewings } from '../hooks/useViewings';
import styles from './ViewingListPage.module.css';

const STATUS_VARIANT_MAP = {
  proposed: 'warning',
  confirmed: 'success',
  cancelled: 'error',
  completed: 'info',
};

const COLUMNS = [
  { key: 'leadName', label: 'Lead Name', sortable: true },
  { key: 'listing', label: 'Listing', sortable: true },
  { key: 'proposedTime', label: 'Proposed Time', sortable: true },
  { key: 'status', label: 'Status', sortable: true },
  { key: 'confirmedTime', label: 'Confirmed Time', sortable: true },
];

/**
 * Formats an ISO date string for display.
 * @param {string} isoString
 * @returns {string}
 */
function formatDateTime(isoString) {
  if (!isoString) return '—';
  try {
    return new Date(isoString).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
  } catch {
    return isoString;
  }
}

export default function ViewingListPage() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const { viewings, totalCount, loading, error, refetch } = useViewings({ page, pageSize });

  const tableData = useMemo(() => {
    return viewings.map((viewing) => {
      const status = (viewing.status || 'proposed').toLowerCase();
      return {
        id: viewing.id,
        leadName: viewing.leadName || '—',
        listing: viewing.listingTitle || '—',
        proposedTime: formatDateTime(viewing.proposedTime),
        status: (
          <StatusBadge
            status={status.charAt(0).toUpperCase() + status.slice(1)}
            variant={STATUS_VARIANT_MAP[status] || 'neutral'}
          />
        ),
        confirmedTime: formatDateTime(viewing.confirmedTime),
      };
    });
  }, [viewings]);

  if (!isAuthenticated) {
    return null;
  }

  return (
    <Layout>
      <div className={styles.container}>
        <div className={styles.header}>
          <h1 className={styles.title}>Viewings</h1>
        </div>

        {error && (
          <Alert variant="error">
            {error.message || 'Failed to load viewings.'}
          </Alert>
        )}

        <div className={styles.tableWrapper}>
          <DataTable
            columns={COLUMNS}
            data={tableData}
            loading={loading}
            emptyMessage="No viewings found."
            error={error ? error.message : undefined}
            onRetry={refetch}
            pagination={{
              page,
              pageSize,
              totalCount,
              onPageChange: setPage,
              onPageSizeChange: (size) => {
                setPageSize(size);
                setPage(1);
              },
            }}
            actions={(row) => (
              <button
                type="button"
                onClick={() => navigate(`/viewings/${row.id}`)}
                aria-label={`View viewing for ${row.leadName}`}
              >
                View
              </button>
            )}
          />
        </div>
      </div>
    </Layout>
  );
}
