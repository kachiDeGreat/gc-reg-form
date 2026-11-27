import { ExternalLink, ImagePlus, Trash2, Upload } from 'lucide-react';
import { useRef, useState, type ChangeEvent, type DragEvent } from 'react';
import { REQUIRE_PROFILE_PHOTO } from '../../config/formConfig';
import type { ProfileImageData } from '../../types/registration';
import { IMAGE_RESIZE_URL, validateImageFile } from '../../utils/validation';

interface PhotoStepProps {
  profileImage: ProfileImageData | null;
  error?: string;
  onChange: (image: ProfileImageData | null) => void;
  onImageError: (message: string) => void;
}

export function PhotoStep({ profileImage, error, onChange, onImageError }: PhotoStepProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [sizeError, setSizeError] = useState<{ message: string; showResizeLink: boolean } | null>(
    null
  );

  const processFile = (file: File) => {
    const result = validateImageFile(file);
    if (result.error) {
      setSizeError({
        message: result.error,
        showResizeLink: Boolean(result.tooLarge),
      });
      onImageError(result.error);
      return;
    }

    setSizeError(null);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onChange({
          fileName: file.name,
          fileSize: file.size,
          mimeType: file.type,
          previewUrl: reader.result,
        });
      }
    };
    reader.onerror = () => {
      const msg = 'Could not read the selected image file.';
      setSizeError({ message: msg, showResizeLink: false });
      onImageError(msg);
    };
    reader.readAsDataURL(file);
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      processFile(file);
    }
    event.target.value = '';
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  return (
    <div className="step-fields">
      <div className="field-group">
        <span className="field-label">
          Profile Photo{' '}
          {REQUIRE_PROFILE_PHOTO ? (
            <span className="required-mark">*</span>
          ) : (
            <span className="optional-mark">(Optional — max 2.5 MB)</span>
          )}
        </span>

        <div
          className={`photo-step-dropzone ${isDragging ? 'is-dragging' : ''} ${sizeError || error ? 'has-error' : ''}`}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFileChange}
            className="sr-only"
            aria-label="Upload optional profile photo"
          />

          {profileImage ? (
            <div className="photo-step-preview">
              <img
                src={profileImage.previewUrl}
                alt="Registrant preview"
                className="photo-step-avatar"
              />
              <div className="photo-preview-meta">
                <strong className="photo-file-name">{profileImage.fileName}</strong>
                <span className="photo-file-size">
                  {(profileImage.fileSize / 1024).toFixed(0)} KB
                </span>
              </div>
              <div className="photo-preview-actions">
                <button
                  type="button"
                  className="photo-action-btn"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Upload size={14} aria-hidden="true" />
                  Replace
                </button>
                <button
                  type="button"
                  className="photo-action-btn is-danger"
                  onClick={() => {
                    onChange(null);
                    setSizeError(null);
                  }}
                  aria-label="Remove photo"
                >
                  <Trash2 size={14} aria-hidden="true" />
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              className="photo-step-empty"
              onClick={() => fileInputRef.current?.click()}
            >
              <ImagePlus size={24} strokeWidth={1.6} className="photo-step-icon" aria-hidden="true" />
              <span className="photo-step-title">Select a photo or drop it here</span>
              <span className="photo-step-meta">JPEG, PNG, or WebP • Maximum 2.5 MB</span>
            </button>
          )}
        </div>

        <div className="field-msg-slot">
          {sizeError ? (
            <p className="field-error">
              {sizeError.message}{' '}
              {sizeError.showResizeLink && (
                <a
                  href={IMAGE_RESIZE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="resize-link"
                >
                  Resize your photo here <ExternalLink size={12} aria-hidden="true" />
                </a>
              )}
            </p>
          ) : error ? (
            <p className="field-error">{error}</p>
          ) : (
            <p className="field-hint">
              {REQUIRE_PROFILE_PHOTO
                ? 'A clear headshot is required (JPEG, PNG, or WebP, max 2.5 MB).'
                : 'You can skip this step and continue if you do not have a photo right now.'}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
