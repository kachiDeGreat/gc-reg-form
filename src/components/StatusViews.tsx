import { AlertCircle, ExternalLink, Play } from 'lucide-react';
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
  const { personalInfo } = result.payload;

  return (
    <div className="success-view">
      <div className="success-check-wrap" aria-hidden="true">
        <svg viewBox="0 0 52 52" className="success-check-svg">
          <circle cx="26" cy="26" r="24" className="success-check-circle" />
          <path d="M15 27 L23 35 L38 19" className="success-check-tick" />
        </svg>
      </div>

      <p className="step-eyebrow">Registration Complete</p>
      <h2 className="success-title">Welcome, {personalInfo.firstName}</h2>
      <p className="success-subtitle">
        Your first task as part of the Grace Consulate family is to subscribe to our YouTube
        channel (if you haven&apos;t already) so you never miss live services, sermons, and updates.
      </p>

      <div className="success-youtube-box">
        <a
          href={YOUTUBE_CHANNEL_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="youtube-preview-link"
          aria-label="Open Grace Consulate YouTube channel to subscribe"
        >
          <img
            src="/youtube-preview.jpg"
            alt="Grace Consulate YouTube Channel (@GraceConsulate)"
            className="youtube-preview-img"
          />
        </a>

        <a
          href={YOUTUBE_CHANNEL_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-youtube btn-with-icon btn-youtube-full"
        >
          <Play size={15} fill="currentColor" aria-hidden="true" />
          Subscribe to @GraceConsulate
          <ExternalLink size={14} aria-hidden="true" />
        </a>
      </div>

      <button type="button" className="success-reset-link" onClick={onReset}>
        Register another person
      </button>
    </div>
  );
}
