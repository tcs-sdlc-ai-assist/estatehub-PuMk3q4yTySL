import { useEffect, useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import Layout from '../components/layout/Layout';
import Card from '../components/common/Card';
import StatusBadge from '../components/common/StatusBadge';
import Icon from '../components/common/Icon';
import LoadingSpinner from '../components/common/LoadingSpinner';
import Alert from '../components/common/Alert';
import Button from '../components/common/Button';
import { useAuth } from '../context/AuthContext';
import { useLeads } from '../hooks/useLeads';
import { useViewings } from '../hooks/useViewings';
import { useCalendar } from '../hooks/useCalendar';
import styles from './AgentDashboard.module.css';

const STAGE_VARIANT_MAP = {
  new: 'info',
  contacted: 'warning',
  viewing: 'neutral',
  offer: 'success',
  closed: 'success',
};

export default function AgentDashboard() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const { leads, totalCount: totalLeads, loading: leadsLoading, error: leadsError } = useLeads({ page: 1, pageSize: 20 });
  const { viewings, loading: viewingsLoading, error: viewingsError } = useViewings({ page: 1, pageSize: 20 });
  const { entries, loading: calendarLoading, error: calendarError } = useCalendar();

  const loading = leadsLoading || viewingsLoading || calendarLoading;
  const error = leadsError || viewingsError || calendarError;

  const leadsByStage = useMemo(() => {
    const counts = { new: 0, contacted: 0, viewing: 0, offer: 0, closed: 0 };
    leads.forEach((lead) => {
      const stage = (lead.stage || 'new').toLowerCase();
      if (counts[stage] !== undefined) {
        counts[stage] += 1;
      }
    });
    return counts;
  }, [leads]);

  const recentLeads = useMemo(() => leads.slice(0, 5), [leads]);

  const upcomingViewings = useMemo(() => {
    const now = new Date();
    return viewings
      .filter((v) => {
        const time = v.proposedTime || v.confirmedTime;
        return time && new Date(time) >= now;
      })
      .sort((a, b) => {
        const ta = new Date(a.proposedTime || a.confirmedTime);
        const tb = new Date(b.proposedTime || b.confirmedTime);
        return ta - tb;
      })
      .slice(0, 5);
  }, [viewings]);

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

  return (
    <Layout>
      <div className={styles.container}>
        <div className={styles.header}>
          <h1 className={styles.title}>Dashboard</h1>
          <div className={styles.quickActions}>
            <Button variant="primary" onClick={() => navigate('/listings/new')}>
              <Icon name="plus" size={16} /> Create Listing
            </Button>
            <Button variant="secondary" onClick={() => navigate('/leads')}>
              <Icon name="user" size={16} /> View Leads
            </Button>
          </div>
        </div>

        {error && (
          <Alert variant="error">
            {error.message || 'Failed to load dashboard data.'}
          </Alert>
        )}

        <div className={styles.statsGrid}>
          <Card className={styles.statCard}>
            <span className={styles.statLabel}>Total Leads</span>
            <span className={styles.statValue}>{totalLeads}</span>
          </Card>
          {Object.entries(leadsByStage).map(([stage, count]) => (
            <Card key={stage} className={styles.statCard}>
              <span className={styles.statLabel}>{stage.charAt(0).toUpperCase() + stage.slice(1)}</span>
              <span className={styles.statValue}>{count}</span>
            </Card>
          ))}
          <Card className={styles.statCard}>
            <span className={styles.statLabel}>Upcoming Viewings</span>
            <span className={styles.statValue}>{upcomingViewings.length}</span>
          </Card>
        </div>

        <div className={styles.sections}>
          <div className={styles.section}>
            <h2 className={styles.sectionTitle}>Recent Leads</h2>
            <Card>
              {recentLeads.length === 0 ? (
                <div className={styles.listItem}>
                  <span className={styles.listItemSub}>No leads yet.</span>
                </div>
              ) : (
                recentLeads.map((lead) => (
                  <Link
                    key={lead.id}
                    to={`/leads/${lead.id}`}
                    className={styles.listItem}
                  >
                    <div className={styles.listItemInfo}>
                      <span className={styles.listItemName}>{lead.name || lead.email}</span>
                      <span className={styles.listItemSub}>{lead.email}</span>
                    </div>
                    <StatusBadge
                      status={(lead.stage || 'New').charAt(0).toUpperCase() + (lead.stage || 'new').slice(1)}
                      variant={STAGE_VARIANT_MAP[(lead.stage || 'new').toLowerCase()] || 'neutral'}
                    />
                  </Link>
                ))
              )}
            </Card>
          </div>

          <div className={styles.section}>
            <h2 className={styles.sectionTitle}>Upcoming Viewings</h2>
            <Card>
              {upcomingViewings.length === 0 ? (
                <div className={styles.listItem}>
                  <span className={styles.listItemSub}>No upcoming viewings.</span>
                </div>
              ) : (
                upcomingViewings.map((viewing) => {
                  const time = viewing.confirmedTime || viewing.proposedTime;
                  const displayTime = time
                    ? new Date(time).toLocaleString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        hour: 'numeric',
                        minute: '2-digit',
                      })
                    : '';
                  return (
                    <div key={viewing.id} className={styles.listItem}>
                      <div className={styles.listItemInfo}>
                        <span className={styles.listItemName}>{viewing.leadName || 'Lead'}</span>
                        <span className={styles.listItemSub}>{viewing.listingTitle || 'Listing'} — {displayTime}</span>
                      </div>
                      <StatusBadge
                        status={(viewing.status || 'Proposed').charAt(0).toUpperCase() + (viewing.status || 'proposed').slice(1)}
                        variant={viewing.status === 'confirmed' ? 'success' : 'warning'}
                      />
                    </div>
                  );
                })
              )}
            </Card>
          </div>
        </div>
      </div>
    </Layout>
  );
}
