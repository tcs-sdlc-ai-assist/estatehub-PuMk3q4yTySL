import { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../components/layout/Layout';
import DataTable from '../components/common/DataTable';
import Tabs from '../components/common/Tabs';
import StatusBadge from '../components/common/StatusBadge';
import LoadingSpinner from '../components/common/LoadingSpinner';
import Alert from '../components/common/Alert';
import { useAuth } from '../context/AuthContext';
import { useLeads } from '../hooks/useLeads';
import styles from './LeadListPage.module.css';

const STAGE_TABS = [
  { key: 'all', label: 'All' },
  { key: 'new', label: 'New' },
  { key: 'contacted', label: 'Contacted' },
  { key: 'viewing', label: 'Viewing' },
  { key: 'offer', label: 'Offer' },
  { key: 'closed', label: 'Closed' },
];

const STAGE_VARIANT_MAP = {
  new: 'info',
  contacted: 'warning',
  viewing: 'neutral',
  offer: 'success',
  closed: 'success',
};

const COLUMNS = [
  { key: 'name', label: 'Name', sortable: true },
  { key: 'email', label: 'Email', sortable: true },
  { key: 'listing', label: 'Listing', sortable: false },
  { key: 'stage', label: 'Stage', sortable: true },
  { key: 'date', label: 'Date', sortable: true },
];

export default function LeadListPage() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  const [activeTab, setActiveTab] = useState('all');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const stage = activeTab === 'all' ? undefined : activeTab;
  const { leads, totalCount, loading, error, refetch } = useLeads({ page, pageSize, stage });

  const handleTabChange = useCallback((key) => {
    setActiveTab(key);
    setPage(1);
  }, []);

  const tableData = useMemo(() => {
    return leads.map((lead) => {
      const leadStage = (lead.stage || 'new').toLowerCase();
      return {
        id: lead.id,
        name: lead.name || '—',
        email: lead.email || '—',
        listing: lead.listingTitle || lead.listing || '—',
        stage: (
          <StatusBadge
            status={leadStage.charAt(0).toUpperCase() + leadStage.slice(1)}
            variant={STAGE_VARIANT_MAP[leadStage] || 'neutral'}
          />
        ),
        date: lead.createdAt
          ? new Date(lead.createdAt).toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
              year: 'numeric',
            })
          : '—',
      };
    });
  }, [leads]);

  if (!isAuthenticated) {
    return null;
  }

  return (
    <Layout>
      <div className={styles.container}>
        <div className={styles.header}>
          <h1 className={styles.title}>Leads</h1>
        </div>

        {error && (
          <Alert variant="error">
            {error.message || 'Failed to load leads.'}
          </Alert>
        )}

        <div className={styles.tabsWrapper}>
          <Tabs tabs={STAGE_TABS} activeKey={activeTab} onChange={handleTabChange} />
        </div>

        <div className={styles.tableWrapper}>
          <DataTable
            columns={COLUMNS}
            data={tableData}
            loading={loading}
            emptyMessage="No leads found."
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
                className={styles.clickableRow}
                onClick={() => navigate(`/leads/${row.id}`)}
                aria-label={`View lead ${row.name}`}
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
