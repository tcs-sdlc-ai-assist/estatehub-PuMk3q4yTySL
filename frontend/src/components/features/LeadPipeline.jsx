import { useMemo, useCallback } from 'react';
import PropTypes from 'prop-types';
import styles from './LeadPipeline.module.css';
import StatusBadge from '../common/StatusBadge';

const STAGES = [
  { key: 'new', label: 'New', variant: 'info' },
  { key: 'contacted', label: 'Contacted', variant: 'neutral' },
  { key: 'viewing', label: 'Viewing', variant: 'warning' },
  { key: 'offer', label: 'Offer', variant: 'success' },
  { key: 'closed', label: 'Closed', variant: 'success' },
];

export default function LeadPipeline({ leads = [], onStageChange }) {
  const grouped = useMemo(() => {
    const map = {};
    STAGES.forEach((s) => {
      map[s.key] = [];
    });
    leads.forEach((lead) => {
      const stage = (lead.stage || 'new').toLowerCase();
      if (map[stage]) {
        map[stage].push(lead);
      } else {
        map.new.push(lead);
      }
    });
    return map;
  }, [leads]);

  const handleDragStart = useCallback((e, leadId) => {
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', String(leadId));
  }, []);

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  }, []);

  const handleDrop = useCallback(
    (e, stageKey) => {
      e.preventDefault();
      const leadId = e.dataTransfer.getData('text/plain');
      if (leadId && onStageChange) {
        onStageChange(leadId, stageKey);
      }
    },
    [onStageChange]
  );

  return (
    <div className={styles.container}>
      <div className={styles.pipeline} role="region" aria-label="Lead pipeline">
        {STAGES.map((stage) => {
          const stageLeads = grouped[stage.key] || [];
          return (
            <div
              key={stage.key}
              className={styles.column}
              onDragOver={handleDragOver}
              onDrop={(e) => handleDrop(e, stage.key)}
            >
              <div className={styles.columnHeader}>
                <span className={styles.columnTitle}>{stage.label}</span>
                <span className={styles.columnCount}>{stageLeads.length}</span>
              </div>

              <div className={styles.cards}>
                {stageLeads.length === 0 ? (
                  <div className={styles.emptyColumn}>No leads</div>
                ) : (
                  stageLeads.map((lead) => (
                    <div
                      key={lead.id}
                      className={styles.leadCard}
                      draggable
                      onDragStart={(e) => handleDragStart(e, lead.id)}
                      tabIndex={0}
                      role="button"
                      aria-label={`Lead: ${lead.name || lead.email}`}
                    >
                      <span className={styles.leadName}>{lead.name}</span>
                      <span className={styles.leadEmail}>{lead.email}</span>
                      {lead.listingTitle && (
                        <span className={styles.leadListing}>{lead.listingTitle}</span>
                      )}
                      <StatusBadge status={stage.label} variant={stage.variant} />
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

LeadPipeline.propTypes = {
  leads: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
      name: PropTypes.string,
      email: PropTypes.string,
      stage: PropTypes.string,
      listingTitle: PropTypes.string,
    })
  ),
  onStageChange: PropTypes.func,
};
