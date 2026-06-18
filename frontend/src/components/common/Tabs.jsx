import PropTypes from 'prop-types';
import styles from './Tabs.module.css';

export default function Tabs({ tabs, activeKey, onChange }) {
  return (
    <div className={styles.tabList} role="tablist">
      {tabs.map((tab) => (
        <button
          key={tab.key}
          role="tab"
          type="button"
          className={`${styles.tab} ${activeKey === tab.key ? styles.active : ''}`}
          aria-selected={activeKey === tab.key}
          aria-controls={`tabpanel-${tab.key}`}
          onClick={() => onChange(tab.key)}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}

Tabs.propTypes = {
  tabs: PropTypes.arrayOf(
    PropTypes.shape({
      key: PropTypes.string.isRequired,
      label: PropTypes.string.isRequired,
    })
  ).isRequired,
  activeKey: PropTypes.string.isRequired,
  onChange: PropTypes.func.isRequired,
};
