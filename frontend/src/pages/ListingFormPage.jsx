import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Layout from '../components/layout/Layout';
import FormField from '../components/common/FormField';
import Button from '../components/common/Button';
import Alert from '../components/common/Alert';
import LoadingSpinner from '../components/common/LoadingSpinner';
import MediaUploader from '../components/features/MediaUploader';
import { useAuth } from '../context/AuthContext';
import { useListing } from '../hooks/useListing';
import { useCreateListing } from '../hooks/useCreateListing';
import { useUpdateListing } from '../hooks/useUpdateListing';
import styles from './ListingFormPage.module.css';

const PROPERTY_TYPES = ['House', 'Apartment', 'Condo', 'Townhouse', 'Land', 'Commercial'];

const INITIAL_FORM = {
  title: '',
  type: '',
  price: '',
  beds: '',
  baths: '',
  area: '',
  description: '',
  amenities: '',
  latitude: '',
  longitude: '',
};

export default function ListingFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const isEditMode = !!id;

  const { listing, loading: listingLoading, error: listingError } = useListing(isEditMode ? id : null);
  const { createListing, loading: createLoading, error: createError } = useCreateListing();
  const { updateListing, loading: updateLoading, error: updateError } = useUpdateListing();

  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState(null);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    if (isEditMode && listing) {
      setForm({
        title: listing.title || '',
        type: listing.type || '',
        price: listing.price != null ? String(listing.price) : '',
        beds: listing.beds != null ? String(listing.beds) : '',
        baths: listing.baths != null ? String(listing.baths) : '',
        area: listing.area != null ? String(listing.area) : '',
        description: listing.description || '',
        amenities: Array.isArray(listing.amenities)
          ? listing.amenities.join(', ')
          : listing.amenities || '',
        latitude: listing.latitude != null ? String(listing.latitude) : '',
        longitude: listing.longitude != null ? String(listing.longitude) : '',
      });
    }
  }, [isEditMode, listing]);

  const handleChange = useCallback((e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  }, []);

  const validate = useCallback(() => {
    const errs = {};
    if (!form.title.trim()) errs.title = 'Title is required.';
    if (!form.type) errs.type = 'Property type is required.';
    if (!form.price || isNaN(Number(form.price)) || Number(form.price) <= 0) {
      errs.price = 'Enter a valid price.';
    }
    if (form.beds && (isNaN(Number(form.beds)) || Number(form.beds) < 0)) {
      errs.beds = 'Enter a valid number.';
    }
    if (form.baths && (isNaN(Number(form.baths)) || Number(form.baths) < 0)) {
      errs.baths = 'Enter a valid number.';
    }
    if (form.area && (isNaN(Number(form.area)) || Number(form.area) < 0)) {
      errs.area = 'Enter a valid area.';
    }
    if (form.latitude && isNaN(Number(form.latitude))) {
      errs.latitude = 'Enter a valid latitude.';
    }
    if (form.longitude && isNaN(Number(form.longitude))) {
      errs.longitude = 'Enter a valid longitude.';
    }
    return errs;
  }, [form]);

  const handleSubmit = useCallback(
    async (e) => {
      e.preventDefault();
      setSubmitError(null);

      const errs = validate();
      if (Object.keys(errs).length > 0) {
        setErrors(errs);
        return;
      }

      const payload = {
        title: form.title.trim(),
        type: form.type,
        price: Number(form.price),
        beds: form.beds ? Number(form.beds) : undefined,
        baths: form.baths ? Number(form.baths) : undefined,
        area: form.area ? Number(form.area) : undefined,
        description: form.description.trim(),
        amenities: form.amenities
          ? form.amenities.split(',').map((a) => a.trim()).filter(Boolean)
          : [],
        latitude: form.latitude ? Number(form.latitude) : undefined,
        longitude: form.longitude ? Number(form.longitude) : undefined,
      };

      try {
        if (isEditMode) {
          await updateListing(id, payload);
          navigate(`/listings/${id}`);
        } else {
          const result = await createListing(payload);
          const newId = result?.id || result?.listing?.id;
          navigate(newId ? `/listings/${newId}` : '/');
        }
      } catch (err) {
        setSubmitError(err.message || 'Failed to save listing. Please try again.');
      }
    },
    [form, validate, isEditMode, id, createListing, updateListing, navigate]
  );

  const handleMediaUpload = useCallback((mediaData) => {
    // Media is handled separately via the uploader
  }, []);

  if (!isAuthenticated) {
    return null;
  }

  if (isEditMode && listingLoading) {
    return (
      <Layout>
        <div className={styles.loadingWrapper}>
          <LoadingSpinner size="lg" />
        </div>
      </Layout>
    );
  }

  if (isEditMode && listingError) {
    return (
      <Layout>
        <Alert variant="error">
          {listingError.message || 'Failed to load listing for editing.'}
        </Alert>
      </Layout>
    );
  }

  const mutationError = createError || updateError;
  const mutationLoading = createLoading || updateLoading;

  return (
    <Layout>
      <div className={styles.container}>
        <h1 className={styles.title}>{isEditMode ? 'Edit Listing' : 'Create Listing'}</h1>

        {(submitError || mutationError) && (
          <Alert variant="error">
            {submitError || mutationError?.message || 'An error occurred.'}
          </Alert>
        )}

        <form className={styles.form} onSubmit={handleSubmit} noValidate>
          <FormField
            label="Title"
            name="title"
            value={form.title}
            onChange={handleChange}
            error={errors.title}
            required
            placeholder="Property title"
          />

          <div className={styles.row}>
            <FormField label="Property Type" name="type" required error={errors.type}>
              <select
                id="field-type"
                name="type"
                value={form.type}
                onChange={handleChange}
                aria-required="true"
                aria-invalid={errors.type ? 'true' : undefined}
              >
                <option value="">Select type</option>
                {PROPERTY_TYPES.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </FormField>

            <FormField
              label="Price ($)"
              name="price"
              type="number"
              value={form.price}
              onChange={handleChange}
              error={errors.price}
              required
              placeholder="0"
            />
          </div>

          <div className={styles.row3}>
            <FormField
              label="Beds"
              name="beds"
              type="number"
              value={form.beds}
              onChange={handleChange}
              error={errors.beds}
              placeholder="0"
            />
            <FormField
              label="Baths"
              name="baths"
              type="number"
              value={form.baths}
              onChange={handleChange}
              error={errors.baths}
              placeholder="0"
            />
            <FormField
              label="Area (sqft)"
              name="area"
              type="number"
              value={form.area}
              onChange={handleChange}
              error={errors.area}
              placeholder="0"
            />
          </div>

          <FormField label="Description" name="description" error={errors.description}>
            <textarea
              id="field-description"
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Describe the property..."
              rows={5}
            />
          </FormField>

          <FormField
            label="Amenities (comma-separated)"
            name="amenities"
            value={form.amenities}
            onChange={handleChange}
            placeholder="Pool, Garage, Garden"
          />

          <div className={styles.row}>
            <FormField
              label="Latitude"
              name="latitude"
              type="number"
              value={form.latitude}
              onChange={handleChange}
              error={errors.latitude}
              placeholder="40.7128"
            />
            <FormField
              label="Longitude"
              name="longitude"
              type="number"
              value={form.longitude}
              onChange={handleChange}
              error={errors.longitude}
              placeholder="-74.0060"
            />
          </div>

          {!isEditMode && (
            <div className={styles.uploaderSection}>
              <span className={styles.sectionLabel}>Photos</span>
              <MediaUploader onUpload={handleMediaUpload} />
            </div>
          )}

          <div className={styles.actions}>
            <Button
              type="submit"
              variant="primary"
              loading={mutationLoading}
              disabled={mutationLoading}
            >
              {isEditMode ? 'Update Listing' : 'Create Listing'}
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={() => navigate(-1)}
            >
              Cancel
            </Button>
          </div>
        </form>
      </div>
    </Layout>
  );
}
