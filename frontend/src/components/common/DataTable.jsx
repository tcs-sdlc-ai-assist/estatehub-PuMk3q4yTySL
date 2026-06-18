import PropTypes from 'prop-types';
import styles from './DataTable.module.css';
import SearchBar from './SearchBar';
import EmptyState from './EmptyState';
import Icon from './Icon';

function SortIndicator({ direction }) {
  if (!direction) {
    return (
      <span className={styles.sortIcon}>
        <Icon name="chevronDown" size={14} />
      </span>
    );
  }
  return (
    <span className={`${styles.sortIcon} ${styles.sortIconActive}`}>
      <Icon
        name={direction === 'asc' ? 'chevronDown' : 'chevronDown'}
        size={14}
      />
    </span>
  );
}

SortIndicator.propTypes = {
  direction: PropTypes.oneOf(['asc', 'desc']),
};

function SkeletonRows({ columns, count = 5 }) {
  return Array.from({ length: count }).map((_, rowIdx) => (
    <tr key={`skeleton-${rowIdx}`} className={styles.skeletonRow}>
      {columns.map((col) => (
        <td key={col.key}>
          <div
            className={styles.skeletonCell}
            style={{ width: `${60 + Math.random() * 40}%` }}
          />
        </td>
      ))}
    </tr>
  ));
}

SkeletonRows.propTypes = {
  columns: PropTypes.array.isRequired,
  count: PropTypes.number,
};

export default function DataTable({
  columns,
  data,
  onSort,
  sortKey,
  sortDirection,
  loading = false,
  emptyMessage = 'No data available',
  pagination,
  onSearch,
  searchPlaceholder = 'Search...',
  actions,
  error,
  onRetry,
  searchValue = '',
}) {
  const hasData = data && data.length > 0;
  const showPagination = pagination && !loading && hasData;

  const getAriaSort = (col) => {
    if (!col.sortable || sortKey !== col.key) return undefined;
    return sortDirection === 'asc' ? 'ascending' : 'descending';
  };

  const handleSort = (col) => {
    if (!col.sortable || !onSort) return;
    onSort(col.key);
  };

  const renderPagination = () => {
    if (!showPagination) return null;

    const { page, pageSize, totalCount, onPageChange, onPageSizeChange } = pagination;
    const totalPages = Math.ceil(totalCount / pageSize);
    const start = (page - 1) * pageSize + 1;
    const end = Math.min(page * pageSize, totalCount);

    return (
      <div className={styles.pagination}>
        <div className={styles.pageInfo}>
          <span>
            Showing {start}-{end} of {totalCount}
          </span>
          {onPageSizeChange && (
            <select
              className={styles.pageSizeSelect}
              value={pageSize}
              onChange={(e) => onPageSizeChange(Number(e.target.value))}
              aria-label="Rows per page"
            >
              {[10, 25, 50, 100].map((size) => (
                <option key={size} value={size}>
                  {size} / page
                </option>
              ))}
            </select>
          )}
        </div>
        <div className={styles.pageControls}>
          <button
            type="button"
            className={styles.pageButton}
            disabled={page <= 1}
            onClick={() => onPageChange(page - 1)}
            aria-label="Previous page"
          >
            <Icon name="chevronLeft" size={16} />
          </button>
          <span>
            Page {page} of {totalPages}
          </span>
          <button
            type="button"
            className={styles.pageButton}
            disabled={page >= totalPages}
            onClick={() => onPageChange(page + 1)}
            aria-label="Next page"
          >
            <Icon name="chevronRight" size={16} />
          </button>
        </div>
      </div>
    );
  };

  const renderBody = () => {
    if (loading) {
      return <SkeletonRows columns={columns} />;
    }

    if (error) {
      return (
        <tr>
          <td colSpan={columns.length + (actions ? 1 : 0)}>
            <EmptyState
              icon="alertCircle"
              title="Something went wrong"
              message={error}
              action={onRetry ? { label: 'Retry', onClick: onRetry } : undefined}
            />
          </td>
        </tr>
      );
    }

    if (!hasData && searchValue) {
      return (
        <tr>
          <td colSpan={columns.length + (actions ? 1 : 0)}>
            <EmptyState
              icon="search"
              title="No results found"
              message="Try adjusting your search or filter criteria."
            />
          </td>
        </tr>
      );
    }

    if (!hasData) {
      return (
        <tr>
          <td colSpan={columns.length + (actions ? 1 : 0)}>
            <EmptyState
              icon="list"
              title="No data"
              message={emptyMessage}
            />
          </td>
        </tr>
      );
    }

    return data.map((row, rowIdx) => (
      <tr key={row.id ?? rowIdx}>
        {columns.map((col) => (
          <td key={col.key}>{row[col.key]}</td>
        ))}
        {actions && <td>{actions(row)}</td>}
      </tr>
    ));
  };

  return (
    <div className={styles.wrapper}>
      {onSearch && (
        <div className={styles.toolbar}>
          <div className={styles.searchWrapper}>
            <SearchBar
              value={searchValue}
              onChange={onSearch}
              placeholder={searchPlaceholder}
            />
          </div>
        </div>
      )}

      <table className={styles.table}>
        <thead>
          <tr>
            {columns.map((col) => (
              <th key={col.key} scope="col" aria-sort={getAriaSort(col)}>
                {col.sortable ? (
                  <span
                    className={styles.sortableHeader}
                    onClick={() => handleSort(col)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleSort(col);
                      }
                    }}
                    tabIndex={0}
                    role="button"
                    aria-label={`Sort by ${col.label}`}
                  >
                    {col.label}
                    <SortIndicator
                      direction={sortKey === col.key ? sortDirection : null}
                    />
                  </span>
                ) : (
                  col.label
                )}
              </th>
            ))}
            {actions && <th scope="col">Actions</th>}
          </tr>
        </thead>
        <tbody>{renderBody()}</tbody>
      </table>

      {renderPagination()}
    </div>
  );
}

DataTable.propTypes = {
  columns: PropTypes.arrayOf(
    PropTypes.shape({
      key: PropTypes.string.isRequired,
      label: PropTypes.string.isRequired,
      sortable: PropTypes.bool,
    })
  ).isRequired,
  data: PropTypes.array.isRequired,
  onSort: PropTypes.func,
  sortKey: PropTypes.string,
  sortDirection: PropTypes.oneOf(['asc', 'desc']),
  loading: PropTypes.bool,
  emptyMessage: PropTypes.string,
  pagination: PropTypes.shape({
    page: PropTypes.number.isRequired,
    pageSize: PropTypes.number.isRequired,
    totalCount: PropTypes.number.isRequired,
    onPageChange: PropTypes.func.isRequired,
    onPageSizeChange: PropTypes.func,
  }),
  onSearch: PropTypes.func,
  searchPlaceholder: PropTypes.string,
  actions: PropTypes.func,
  error: PropTypes.string,
  onRetry: PropTypes.func,
  searchValue: PropTypes.string,
};
