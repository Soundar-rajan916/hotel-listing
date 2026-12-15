import { useEffect, useState } from "react";
import { MAX_LAT, MAX_LNG, MIN_LAT, MIN_LNG } from "../constants";
import { FALLBACK_HOTEL_IMAGE, getHotelImageUrl } from "../services/hotelApi";

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
const ALLOWED_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"];
const ALLOWED_EXTENSIONS = [".jpg", ".jpeg", ".png", ".webp"];

function validateImageFile(file) {
  if (!file) return "";

  const fileName = file.name.toLowerCase();
  const hasValidExt = ALLOWED_EXTENSIONS.some((ext) => fileName.endsWith(ext));
  const hasValidMime = ALLOWED_MIME_TYPES.includes(file.type);

  if (!hasValidMime && !hasValidExt) {
    return "Only JPG, JPEG, PNG, and WEBP images are allowed.";
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    return "Image file size must be 5 MB or less.";
  }

  return "";
}

function HotelForm({
  initialData = null,
  isEditMode = false,
  isSubmitting = false,
  serverError = null,
  onSubmit,
  onCancel,
}) {
  const [title, setTitle] = useState(initialData?.title ?? "");
  const [description, setDescription] = useState(initialData?.description ?? "");
  const [latitude, setLatitude] = useState(
    initialData?.latitude !== undefined && initialData?.latitude !== null
      ? String(initialData.latitude)
      : ""
  );
  const [longitude, setLongitude] = useState(
    initialData?.longitude !== undefined && initialData?.longitude !== null
      ? String(initialData.longitude)
      : ""
  );
  const [price, setPrice] = useState(
    initialData?.price !== undefined && initialData?.price !== null
      ? String(initialData.price)
      : ""
  );

  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [errors, setErrors] = useState({});

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const handleImageChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const fileError = validateImageFile(file);
    if (fileError) {
      setImageFile(null);
      setPreviewUrl("");
      setErrors((prev) => ({ ...prev, image: fileError }));
      event.target.value = "";
      return;
    }

    setImageFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    setErrors((prev) => ({ ...prev, image: "" }));
  };

  const validateForm = () => {
    const nextErrors = {};

    if (!title.trim()) {
      nextErrors.title = "Hotel title is required.";
    }

    if (!description.trim()) {
      nextErrors.description = "Description is required.";
    }

    if (latitude.trim() === "") {
      nextErrors.latitude = "Latitude is required.";
    } else {
      const latNum = Number(latitude);
      if (!Number.isFinite(latNum) || latNum < MIN_LAT || latNum > MAX_LAT) {
        nextErrors.latitude = "Latitude must be a number between -90 and 90.";
      }
    }

    if (longitude.trim() === "") {
      nextErrors.longitude = "Longitude is required.";
    } else {
      const lngNum = Number(longitude);
      if (!Number.isFinite(lngNum) || lngNum < MIN_LNG || lngNum > MAX_LNG) {
        nextErrors.longitude = "Longitude must be a number between -180 and 180.";
      }
    }

    if (price.trim() === "") {
      nextErrors.price = "Price is required.";
    } else {
      const priceNum = Number(price);
      if (!Number.isFinite(priceNum) || priceNum <= 0) {
        nextErrors.price = "Price must be a valid positive number.";
      }
    }

    if (!isEditMode && !imageFile) {
      nextErrors.image = "Please select a hotel image (JPG, PNG, or WEBP, max 5 MB).";
    } else if (imageFile) {
      const fileError = validateImageFile(imageFile);
      if (fileError) {
        nextErrors.image = fileError;
      }
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (isSubmitting) return;

    if (!validateForm()) {
      return;
    }

    const formData = new FormData();
    if (imageFile) {
      formData.append("image", imageFile);
    }
    formData.append("title", title.trim());
    formData.append("description", description.trim());
    formData.append("latitude", String(Number(latitude)));
    formData.append("longitude", String(Number(longitude)));
    formData.append("price", String(Number(price)));

    onSubmit(formData);
  };

  const displayedPreview =
    previewUrl || (isEditMode && initialData?.image ? getHotelImageUrl(initialData.image) : "");

  return (
    <form className="form-card" onSubmit={handleSubmit} noValidate>
      {serverError && (
        <div className="inline-alert inline-alert-error" role="alert">
          {serverError}
        </div>
      )}
      <div className="form-grid">
        <div className="form-group form-group-full">
          <label htmlFor="hotel-image" className="form-label">
            Hotel Image
            {!isEditMode && <span className="required-star">*</span>}
          </label>
          <div className="image-upload-box">
            {displayedPreview && (
              <div className="image-preview-frame">
                <img
                  src={displayedPreview}
                  alt={title.trim() ? `${title.trim()} preview` : "Hotel image preview"}
                  className="image-preview-img"
                  onError={(event) => {
                    event.currentTarget.onerror = null;
                    event.currentTarget.src = FALLBACK_HOTEL_IMAGE;
                  }}
                />
              </div>
            )}

            <div className="image-upload-controls">
              <input
                id="hotel-image"
                type="file"
                accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                onChange={handleImageChange}
                disabled={isSubmitting}
              />
              <span className="field-hint">
                {isEditMode
                  ? "Optional: choose a new image to replace the existing one (JPG, PNG, WEBP up to 5 MB)."
                  : "Accepted formats: JPG, JPEG, PNG, WEBP (max 5 MB)."}
              </span>
            </div>
          </div>
          {errors.image && (
            <span className="field-error" role="alert">
              {errors.image}
            </span>
          )}
        </div>

        <div className="form-group form-group-full">
          <label htmlFor="hotel-title" className="form-label">
            Hotel Title<span className="required-star">*</span>
          </label>
          <input
            id="hotel-title"
            type="text"
            className={`input-control ${errors.title ? "input-error" : ""}`}
            placeholder="e.g. Taj Lake Palace"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (errors.title) setErrors((prev) => ({ ...prev, title: "" }));
            }}
            disabled={isSubmitting}
          />
          {errors.title && (
            <span className="field-error" role="alert">
              {errors.title}
            </span>
          )}
        </div>

        <div className="form-group form-group-full">
          <label htmlFor="hotel-description" className="form-label">
            Description<span className="required-star">*</span>
          </label>
          <textarea
            id="hotel-description"
            className={`input-control textarea-control ${errors.description ? "input-error" : ""}`}
            placeholder="Describe the property, amenities, and surroundings..."
            value={description}
            onChange={(e) => {
              setDescription(e.target.value);
              if (errors.description) {
                setErrors((prev) => ({ ...prev, description: "" }));
              }
            }}
            disabled={isSubmitting}
          />
          {errors.description && (
            <span className="field-error" role="alert">
              {errors.description}
            </span>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="hotel-latitude" className="form-label">
            Latitude<span className="required-star">*</span>
          </label>
          <input
            id="hotel-latitude"
            type="number"
            step="any"
            className={`input-control ${errors.latitude ? "input-error" : ""}`}
            placeholder="e.g. 24.5754"
            value={latitude}
            onChange={(e) => {
              setLatitude(e.target.value);
              if (errors.latitude) {
                setErrors((prev) => ({ ...prev, latitude: "" }));
              }
            }}
            disabled={isSubmitting}
          />
          <span className="field-hint">Range: -90 to 90</span>
          {errors.latitude && (
            <span className="field-error" role="alert">
              {errors.latitude}
            </span>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="hotel-longitude" className="form-label">
            Longitude<span className="required-star">*</span>
          </label>
          <input
            id="hotel-longitude"
            type="number"
            step="any"
            className={`input-control ${errors.longitude ? "input-error" : ""}`}
            placeholder="e.g. 73.6800"
            value={longitude}
            onChange={(e) => {
              setLongitude(e.target.value);
              if (errors.longitude) {
                setErrors((prev) => ({ ...prev, longitude: "" }));
              }
            }}
            disabled={isSubmitting}
          />
          <span className="field-hint">Range: -180 to 180</span>
          {errors.longitude && (
            <span className="field-error" role="alert">
              {errors.longitude}
            </span>
          )}
        </div>

        <div className="form-group form-group-full">
          <label htmlFor="hotel-price" className="form-label">
            Price per Night (₹)<span className="required-star">*</span>
          </label>
          <input
            id="hotel-price"
            type="number"
            min="0.01"
            step="any"
            className={`input-control ${errors.price ? "input-error" : ""}`}
            placeholder="e.g. 4500"
            value={price}
            onChange={(e) => {
              setPrice(e.target.value);
              if (errors.price) setErrors((prev) => ({ ...prev, price: "" }));
            }}
            disabled={isSubmitting}
          />
          {errors.price && (
            <span className="field-error" role="alert">
              {errors.price}
            </span>
          )}
        </div>
      </div>

      <div className="form-actions">
        <button
          type="button"
          className="btn btn-secondary"
          onClick={onCancel}
          disabled={isSubmitting}
        >
          Cancel
        </button>
        <button
          type="submit"
          className="btn btn-primary"
          disabled={isSubmitting}
        >
          {isSubmitting
            ? isEditMode
              ? "Updating Hotel..."
              : "Creating Hotel..."
            : isEditMode
              ? "Update Hotel"
              : "Create Hotel"}
        </button>
      </div>
    </form>
  );
}

export default HotelForm;
