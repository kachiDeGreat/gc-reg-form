import { CheckCircle2, ExternalLink, Play } from 'lucide-react';
import { YOUTUBE_CHANNEL_URL } from '../../config/formConfig';
import type { AttendanceType } from '../../types/registration';

interface YouTubeStepProps {
  attendanceType: AttendanceType | '';
  hasVisitedChannel: boolean;
  onVisitChannel: () => void;
}

export function YouTubeStep({
  attendanceType,
  hasVisitedChannel,
  onVisitChannel,
}: YouTubeStepProps) {
  const isFirstTimer = attendanceType === 'first-timer';

  return (
    <div className="step-fields">
      <div className="youtube-step-card">
        <p className="youtube-step-copy">
          {isFirstTimer
            ? 'Your first task as a first-timer is to subscribe to our YouTube channel so you never miss live services, sermons, and midweek teachings.'
            : "Your first task as a member is to subscribe to our YouTube channel (if you haven't already) so you never miss live services, sermons, and midweek teachings."}
        </p>

        <a
          href={YOUTUBE_CHANNEL_URL}
          target="_blank"
          rel="noopener noreferrer"
          onClick={onVisitChannel}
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
          onClick={onVisitChannel}
          className="btn-youtube btn-with-icon btn-youtube-full"
        >
          <Play size={15} fill="currentColor" aria-hidden="true" />
          Subscribe to @GraceConsulate
          <ExternalLink size={14} aria-hidden="true" />
        </a>

        {hasVisitedChannel && (
          <p className="youtube-visited-note">
            <CheckCircle2 size={14} aria-hidden="true" />
            Channel opened — click Next Step below to review and finish your registration.
          </p>
        )}
      </div>
    </div>
  );
}
