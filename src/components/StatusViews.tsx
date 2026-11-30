import { AlertCircle, Play, RotateCcw } from 'lucide-react';
import { YOUTUBE_CHANNEL_URL } from '../config/formConfig';
import type { SubmissionResult } from '../types/registration';

interface ErrorBannerProps {
  message: string;
}

export function ErrorBanner({ message }: ErrorBannerProps) {
  return (
    <div className="error-banner" role="alert">
      <div className="error-banner-body">
        <AlertCircle className="error-banner-icon" size={18} aria-hidden="true" />
        <span>{message}</span>
      </div>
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

      <div className="success-youtube-box">
        <p className="success-youtube-copy">
          Stay connected with live services, sermons, and midweek teachings on our YouTube channel.
        </p>
        <div className="success-actions-row">
          <a
            href={YOUTUBE_CHANNEL_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-youtube btn-with-icon"
          >
            <Play size={15} fill="currentColor" aria-hidden="true" />
            Subscribe on YouTube
          </a>
          <button type="button" className="btn-secondary btn-with-icon" onClick={onReset}>
            <RotateCcw size={15} aria-hidden="true" />
            Register Another
          </button>
        </div>
      </div>
    </div>
  );
}
