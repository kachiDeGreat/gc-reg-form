import { AlertCircle, RotateCcw } from 'lucide-react';
import type { SubmissionResult } from '../types/registration';

interface ErrorBannerProps {
  message: string;
  onDismiss: () => void;
}

export function ErrorBanner({ message, onDismiss }: ErrorBannerProps) {
  return (
    <div className="error-banner" role="alert">
      <div className="error-banner-body">
        <AlertCircle className="error-banner-icon" size={18} aria-hidden="true" />
        <span>{message}</span>
      </div>
      <button
        type="button"
        className="error-banner-close"
        onClick={onDismiss}
        aria-label="Dismiss error"
      >
        Dismiss
      </button>
    </div>
  );
}

interface SuccessViewProps {
  result: SubmissionResult;
  onReset: () => void;
}

export function SuccessView({ result, onReset }: SuccessViewProps) {
  const { personalInfo, churchInfo } = result.payload;

  return (
    <div className="success-view">
      <div className="success-check-wrap" aria-hidden="true">
        <svg viewBox="0 0 52 52" className="success-check-svg">
          <circle cx="26" cy="26" r="24" className="success-check-circle" />
          <path d="M15 27 L23 35 L38 19" className="success-check-tick" />
        </svg>
      </div>

      <p className="step-eyebrow">Done</p>
      <h2 className="success-title">
        Registration Complete, {personalInfo.firstName}
      </h2>
      <p className="success-subtitle">
        {churchInfo.attendanceType === 'first-timer'
          ? 'Thank you for worshipping with us. We are glad to have you at Grace Consulate.'
          : 'Your registration details have been saved successfully.'}
      </p>

      <button type="button" className="btn-secondary btn-with-icon" onClick={onReset}>
        <RotateCcw size={16} aria-hidden="true" />
        Register Another Person
      </button>
    </div>
  );
}
