import { useState, useEffect, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import Layout from '../components/layout/Layout';
import Card from '../components/common/Card';
import StatusBadge from '../components/common/StatusBadge';
import Button from '../components/common/Button';
import Icon from '../components/common/Icon';
import LoadingSpinner from '../components/common/LoadingSpinner';
import Alert from '../components/common/Alert';
import ViewingScheduler from '../components/features/ViewingScheduler';
import { useAuth } from '../context/AuthContext';
import { get, patch, post } from '../services/api';
import styles from './LeadDetailPage.module.css';

const STAGES = ['new', 'contacted', 'viewing', 'offer', 'closed'];

const STAGE_VARIANT_MAP = {
  new: 'info',
  contacted: 'warning',
  viewing: 'neutral',
  offer: 'success',
  closed: 'success',
};

export default function LeadDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  const [lead, setLead] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedStage, setSelectedStage] = useState('');
  const [stageUpdating, setStageUpdating] = useState(false);
  const [notes, setNotes] = useState('');
  const [notesLoading, setNotesLoading] = useState(false);
  const [notesSuccess, setNotesSuccess] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;

    async function fetchLead() {
      setLoading(true);
      setError(null);
      try {
        const data = await get(`/leads/${id}`);
        if (!cancelled) {
          setLead(data);
          setSelectedStage(data.stage || 'new');
          setNotes(data.notes || '');
        }
      } catch (err) {
        if (!cancelled) {
          setError(err);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    fetchLead();
    return () => {
      cancelled = true;
    };
  }, [id]);

  const handleStageUpdate = useCallback(async () => {
    setStageUpdating(true);
    try {
      const updated = await patch(`/leads/${id}`, { stage: selectedStage });
      setLead((prev) => ({ ...prev, ...updated }));
    } catch (err) {
      setError(err);
    } finally {
      setStageUpdating(false);
    }
  }, [id, selectedStage]);

  const handleNotesSave = useCallback(async () => {
    setNotesLoading(true);
    setNotesSuccess(false);
    try {
      await patch(`/leads/${id}`, { notes });
      setNotesSuccess(true);
    } catch (err) {
      setError(err);
    } finally {
      setNotesLoading(false);
    }
  }, [id, notes]);

  const handleScheduleViewing = useCallback(async (data) => {
    await post('/viewings', data);
  }, []);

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

  if (error && !lead) {
    return (
      <Layout>
        <Alert variant="error">
          {error.message || 'Failed to load lead details.'}
        </Alert>
      </Layout>
    );
  }

  if (!lead) {
    return (
      <Layout>
        <Alert variant="warning">Lead not found.</Alert>
      </Layout>
    );
  }

  const currentStage = (lead.stage || 'new').toLowerCase();
  const viewings = Array.isArray(lead.viewings) ? lead.viewings : [];

  return (
    <Layout>
      <div className={styles.container}>
        <Link to="/leads" className={styles.backLink}>
          <Icon name="chevronLeft" size={16} />
          Back to Leads
        </Link>

        <div className={styles.header}>
          <h1 className={styles.title}>{lead.name || 'Lead'}</h1>
          <StatusBadge
            status={currentStage.charAt(0).toUpperCase() + currentStage.slice(1)}
            variant={STAGE_VARIANT_MAP[currentStage] || 'neutral'}
          />
        </div>

        {error && (
          <Alert variant="error">
            {error.message || 'An error occurred.'}
          </Alert>
        )}

        <Card>
          <div className={styles.infoGrid}>
            <div className={styles.infoItem}>
              <span className={styles.infoLabel}>Name</span>
              <span className={styles.infoValue}>{lead.name || '—'}</span>
            </div>
            <div className={styles.infoItem}>
              <span className={styles.infoLabel}>Email</span>
              <span className={styles.infoValue}>{lead.email || '—'}</span>
            </div>
            <div className={styles.infoItem}>
              <span className={styles.infoLabel}>Phone</span>
              <span className={styles.infoValue}>{lead.phone || '—'}</span>
            </div>
            <div className={styles.infoItem}>
              <span className={styles.infoLabel}>Message</span>
              <span className={styles.infoValue}>{lead.message || '—'}</span>
            </div>
          </div>
        </Card>

        <div className={styles.section}>
          <h2 className={styles.sectionTitle}>Update Stage</h2>
          <div className={styles.stageUpdate}>
            <select
              className={styles.stageSelect}
              value={selectedStage}
              onChange={(e) => setSelectedStage(e.target.value)}
              aria-label="Lead stage"
            >
              {STAGES.map((s) => (
                <option key={s} value={s}>
                  {s.charAt(0).toUpperCase() + s.slice(1)}
                </option>
              ))}
            </select>
            <Button
              variant="primary"
              onClick={handleStageUpdate}
              loading={stageUpdating}
              disabled={stageUpdating || selectedStage === currentStage}
            >
              Update Stage
            </Button>
          </div>
        </div>

        <div className={styles.section}>
          <h2 className={styles.sectionTitle}>Notes</h2>
          <textarea
            className={styles.notesTextarea}
            value={notes}
            onChange={(e) => {
              setNotes(e.target.value);
              setNotesSuccess(false);
            }}
            placeholder="Add notes about this lead..."
            rows={4}
            aria-label="Lead notes"
          />
          <div>
            <Button
              variant="secondary"
              onClick={handleNotesSave}
              loading={notesLoading}
              disabled={notesLoading}
            >
              Save Notes
            </Button>
          </div>
          {notesSuccess && <Alert variant="success">Notes saved successfully!</Alert>}
        </div>

        <div className={styles.section}>
          <h2 className={styles.sectionTitle}>Viewing History</h2>
          <Card>
            {viewings.length === 0 ? (
              <div className={styles.viewingItem}>
                <span className={styles.viewingSub}>No viewings scheduled.</span>
              </div>
            ) : (
              viewings.map((viewing, idx) => {
                const time = viewing.confirmedTime || viewing.proposedTime;
                const displayTime = time
                  ? new Date(time).toLocaleString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                      hour: 'numeric',
                      minute: '2-digit',
                    })
                  : '—';
                const status = (viewing.status || 'proposed').toLowerCase();
                return (
                  <div key={viewing.id || idx} className={styles.viewingItem}>
                    <div className={styles.viewingInfo}>
                      <span className={styles.viewingTime}>{displayTime}</span>
                      <span className={styles.viewingSub}>{viewing.listingTitle || 'Listing'}</span>
                    </div>
                    <StatusBadge
                      status={status.charAt(0).toUpperCase() + status.slice(1)}
                      variant={status === 'confirmed' ? 'success' : status === 'cancelled' ? 'error' : 'warning'}
                    />
                  </div>
                );
              })
            )}
          </Card>
        </div>

        <div className={styles.section}>
          <h2 className={styles.sectionTitle}>Schedule Viewing</h2>
          <div className={styles.schedulerWrapper}>
            <ViewingScheduler
              leadId={id}
              listingId={lead.listingId}
              onSchedule={handleScheduleViewing}
            />
          </div>
        </div>
      </div>
    </Layout>
  );
}
