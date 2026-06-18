import { useState, useCallback } from 'react';
import PropTypes from 'prop-types';
import styles from './MediaReorder.module.css';
import Icon from '../common/Icon';

export default function MediaReorder({ media = [], onReorder, onSetCover }) {
  const [dragIndex, setDragIndex] = useState(null);
  const [overIndex, setOverIndex] = useState(null);

  const handleDragStart = useCallback((e, index) => {
    setDragIndex(index);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', String(index));
  }, []);

  const handleDragOver = useCallback((e, index) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setOverIndex(index);
  }, []);

  const handleDragLeave = useCallback(() => {
    setOverIndex(null);
  }, []);

  const handleDrop = useCallback(
    (e, dropIndex) => {
      e.preventDefault();
      setOverIndex(null);
      setDragIndex(null);

      if (dragIndex == null || dragIndex === dropIndex) return;

      const reordered = [...media];
      const [moved] = reordered.splice(dragIndex, 1);
      reordered.splice(dropIndex, 0, moved);

      const updated = reordered.map((item, i) => ({
        ...item,
        order: i,
      }));

      if (onReorder) {
        onReorder(updated);
      }
    },
    [dragIndex, media, onReorder]
  );

  const handleDragEnd = useCallback(() => {
    setDragIndex(null);
    setOverIndex(null);
  }, []);

  const handleSetCover = useCallback(
    (index) => {
      if (onSetCover) {
        onSetCover(index);
      }
    },
    [onSetCover]
  );

  const getItemClassName = useCallback(
    (index, item) => {
      let cls = styles.item;
      if (dragIndex === index) cls += ` ${styles.itemDragging}`;
      if (overIndex === index) cls += ` ${styles.itemOver}`;
      if (item.isCover) cls += ` ${styles.itemCover}`;
      return cls;
    },
    [dragIndex, overIndex]
  );

  return (
    <div className={styles.container}>
      <div className={styles.grid}>
        {media.map((item, index) => (
          <div
            key={item.url || index}
            className={getItemClassName(index, item)}
            draggable
            onDragStart={(e) => handleDragStart(e, index)}
            onDragOver={(e) => handleDragOver(e, index)}
            onDragLeave={handleDragLeave}
            onDrop={(e) => handleDrop(e, index)}
            onDragEnd={handleDragEnd}
          >
            <img
              src={item.url}
              alt={item.caption || `Media ${index + 1}`}
              className={styles.image}
            />

            <div className={styles.overlay}>
              <span className={styles.dragHandle} aria-hidden="true">
                <Icon name="grid" size={16} />
              </span>

              <button
                type="button"
                className={`${styles.coverButton} ${item.isCover ? styles.coverActive : ''}`}
                onClick={() => handleSetCover(index)}
                aria-label={item.isCover ? 'Current cover photo' : 'Set as cover photo'}
                title={item.isCover ? 'Cover photo' : 'Set as cover'}
              >
                <Icon name="heart" size={16} />
              </button>
            </div>

            {item.caption && <span className={styles.caption}>{item.caption}</span>}
          </div>
        ))}
      </div>
    </div>
  );
}

MediaReorder.propTypes = {
  media: PropTypes.arrayOf(
    PropTypes.shape({
      url: PropTypes.string.isRequired,
      caption: PropTypes.string,
      order: PropTypes.number,
      isCover: PropTypes.bool,
    })
  ),
  onReorder: PropTypes.func,
  onSetCover: PropTypes.func,
};
