import { useState, useRef, useCallback } from 'react';
import PropTypes from 'prop-types';
import styles from './MediaUploader.module.css';
import Icon from '../common/Icon';
import { useMediaPresign } from '../../hooks/useMediaPresign';

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

export default function MediaUploader({ onUpload }) {
  const [files, setFiles] = useState([]);
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState(null);
  const inputRef = useRef(null);
  const { getPresignedUrl } = useMediaPresign();

  const validateFile = useCallback((file) => {
    if (!file.type.startsWith('image/')) {
      return 'Only image files are accepted.';
    }
    if (file.size > MAX_FILE_SIZE) {
      return 'File exceeds 10MB limit.';
    }
    return null;
  }, []);

  const uploadFile = useCallback(
    async (file) => {
      const id = `${Date.now()}-${file.name}`;
      const entry = {
        id,
        file,
        name: file.name,
        preview: URL.createObjectURL(file),
        progress: 0,
        uploading: true,
        error: null,
      };

      setFiles((prev) => [...prev, entry]);

      try {
        const presign = await getPresignedUrl(file.name, file.type);
        const url = presign.url || presign.uploadUrl;

        await new Promise((resolve, reject) => {
          const xhr = new XMLHttpRequest();
          xhr.open('PUT', url, true);
          xhr.setRequestHeader('Content-Type', file.type);

          xhr.upload.addEventListener('progress', (e) => {
            if (e.lengthComputable) {
              const pct = Math.round((e.loaded / e.total) * 100);
              setFiles((prev) =>
                prev.map((f) => (f.id === id ? { ...f, progress: pct } : f))
              );
            }
          });

          xhr.addEventListener('load', () => {
            if (xhr.status >= 200 && xhr.status < 300) {
              resolve();
            } else {
              reject(new Error(`Upload failed with status ${xhr.status}`));
            }
          });

          xhr.addEventListener('error', () => reject(new Error('Upload failed')));
          xhr.addEventListener('abort', () => reject(new Error('Upload aborted')));
          xhr.send(file);
        });

        setFiles((prev) =>
          prev.map((f) =>
            f.id === id ? { ...f, uploading: false, progress: 100 } : f
          )
        );

        if (onUpload) {
          onUpload({
            name: file.name,
            size: file.size,
            type: file.type,
            url: presign.fileUrl || url,
          });
        }
      } catch (err) {
        setFiles((prev) =>
          prev.map((f) =>
            f.id === id ? { ...f, uploading: false, error: err.message } : f
          )
        );
      }
    },
    [getPresignedUrl, onUpload]
  );

  const handleFiles = useCallback(
    (fileList) => {
      setError(null);
      Array.from(fileList).forEach((file) => {
        const validationError = validateFile(file);
        if (validationError) {
          setError(validationError);
          return;
        }
        uploadFile(file);
      });
    },
    [validateFile, uploadFile]
  );

  const handleDrop = useCallback(
    (e) => {
      e.preventDefault();
      setDragActive(false);
      if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
        handleFiles(e.dataTransfer.files);
      }
    },
    [handleFiles]
  );

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    setDragActive(true);
  }, []);

  const handleDragLeave = useCallback((e) => {
    e.preventDefault();
    setDragActive(false);
  }, []);

  const handleInputChange = useCallback(
    (e) => {
      if (e.target.files && e.target.files.length > 0) {
        handleFiles(e.target.files);
        e.target.value = '';
      }
    },
    [handleFiles]
  );

  const handleClick = useCallback(() => {
    inputRef.current?.click();
  }, []);

  return (
    <div className={styles.container}>
      <div
        className={`${styles.dropzone} ${dragActive ? styles.dropzoneActive : ''}`}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onClick={handleClick}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleClick();
          }
        }}
        aria-label="Upload images by dropping files here or clicking to browse"
      >
        <span className={styles.dropzoneIcon}>
          <Icon name="upload" size={32} />
        </span>
        <span className={styles.dropzoneText}>
          Drag &amp; drop images here, or click to browse
        </span>
        <span className={styles.dropzoneHint}>Images only, max 10MB per file</span>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        className={styles.hiddenInput}
        onChange={handleInputChange}
      />

      {error && <span className={styles.errorText}>{error}</span>}

      {files.length > 0 && (
        <div className={styles.previews}>
          {files.map((f) => (
            <div key={f.id} className={styles.previewItem}>
              <img src={f.preview} alt={f.name} className={styles.previewImage} />
              {f.uploading && (
                <div className={styles.progressOverlay}>
                  <span className={styles.progressText}>{f.progress}%</span>
                </div>
              )}
              {f.error && (
                <div className={styles.progressOverlay}>
                  <span className={styles.progressText}>Error</span>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

MediaUploader.propTypes = {
  onUpload: PropTypes.func.isRequired,
};
