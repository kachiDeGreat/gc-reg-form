import { Pencil } from 'lucide-react';
import { findCountryByCode } from '../../data/countries';
import { NO_TRIBE_VALUE } from '../../data/departments';
import type { RegistrationFormData } from '../../types/registration';

interface ReviewStepProps {
  data: RegistrationFormData;
  onEditStep: (stepIndex: number) => void;
}

export function ReviewStep({ data, onEditStep }: ReviewStepProps) {
  const country = findCountryByCode(data.countryCode);

  return (
    <div className="review-grid">
      <section className="review-card">
        <header className="review-card-header">
          <h3>Personal Information</h3>
          <button type="button" className="review-edit-btn" onClick={() => onEditStep(0)}>
            <Pencil size={12} aria-hidden="true" />
            Edit
          </button>
        </header>

        <dl className="review-dl">
          <div className="review-row">
            <dt>Full Name</dt>
            <dd>{`${data.firstName} ${data.lastName}`.trim()}</dd>
          </div>
          <div className="review-row">
            <dt>Email</dt>
            <dd>{data.email}</dd>
          </div>
          <div className="review-row">
            <dt>Phone</dt>
            <dd>{`${data.phoneCountryCode} ${data.phoneNumber}`}</dd>
          </div>
          <div className="review-row">
            <dt>Gender</dt>
            <dd>{data.gender}</dd>
          </div>
          {data.dateOfBirth && (
            <div className="review-row">
              <dt>Date of Birth</dt>
              <dd>{data.dateOfBirth}</dd>
            </div>
          )}
        </dl>
      </section>

      <section className="review-card">
        <header className="review-card-header">
          <h3>Address &amp; Origin</h3>
          <button type="button" className="review-edit-btn" onClick={() => onEditStep(1)}>
            <Pencil size={12} aria-hidden="true" />
            Edit
          </button>
        </header>
        <dl className="review-dl">
          <div className="review-row">
            <dt>Current Address</dt>
            <dd>{data.streetAddress}</dd>
          </div>
          {data.city && (
            <div className="review-row">
              <dt>Current City</dt>
              <dd>{data.city}</dd>
            </div>
          )}
          <div className="review-row">
            <dt>Country of Origin</dt>
            <dd>{country?.name ?? data.countryCode}</dd>
          </div>
          <div className="review-row">
            <dt>State of Origin</dt>
            <dd>{data.state}</dd>
          </div>
          <div className="review-row">
            <dt>{data.countryCode === 'NG' ? 'LGA of Origin' : 'Home Area'}</dt>
            <dd>{data.lga}</dd>
          </div>
        </dl>
      </section>

      <section className="review-card">
        <header className="review-card-header">
          <h3>Profile Photo</h3>
          <button type="button" className="review-edit-btn" onClick={() => onEditStep(2)}>
            <Pencil size={12} aria-hidden="true" />
            {data.profileImage ? 'Edit' : 'Add'}
          </button>
        </header>
        {data.profileImage ? (
          <div className="review-photo-row">
            <img
              src={data.profileImage.previewUrl}
              alt={`${data.firstName} ${data.lastName}`}
              className="review-avatar"
            />
            <span className="review-photo-caption">{data.profileImage.fileName}</span>
          </div>
        ) : (
          <p className="review-empty-note">No photo uploaded (optional)</p>
        )}
      </section>

      <section className="review-card">
        <header className="review-card-header">
          <h3>Church &amp; Tribe</h3>
          <button type="button" className="review-edit-btn" onClick={() => onEditStep(3)}>
            <Pencil size={12} aria-hidden="true" />
            Edit
          </button>
        </header>
        <dl className="review-dl">
          <div className="review-row">
            <dt>Status</dt>
            <dd>{data.attendanceType === 'member' ? 'Church Member' : 'First Timer'}</dd>
          </div>
          {data.attendanceType === 'member' && (
            <>
              <div className="review-row">
                <dt>Church Group</dt>
                <dd>{data.churchGroups.join(', ')}</dd>
              </div>
              <div className="review-row">
                <dt>Tribe</dt>
                <dd>{data.tribe === NO_TRIBE_VALUE ? 'No Tribe' : data.tribe}</dd>
              </div>
              <div className="review-row">
                <dt>Church Worker</dt>
                <dd>{data.isWorker ? 'Yes' : 'No'}</dd>
              </div>
              {data.isWorker && (
                <div className="review-row">
                  <dt>Department</dt>
                  <dd>{data.workerDepartment}</dd>
                </div>
              )}
              {data.isWorker === false && data.interestedDepartments.length > 0 && (
                <div className="review-row">
                  <dt>Interested Depts</dt>
                  <dd>{data.interestedDepartments.join(', ')}</dd>
                </div>
              )}
            </>
          )}
          {data.attendanceType === 'first-timer' && (
            <>
              <div className="review-row">
                <dt>Join Department</dt>
                <dd>{data.wantsToJoinDepartment ? 'Yes' : 'Maybe later'}</dd>
              </div>
              {data.wantsToJoinDepartment && data.interestedDepartments.length > 0 && (
                <div className="review-row">
                  <dt>Selected</dt>
                  <dd>{data.interestedDepartments.join(', ')}</dd>
                </div>
              )}
              {data.howDidYouHear && (
                <div className="review-row">
                  <dt>Heard Via</dt>
                  <dd>{data.howDidYouHear}</dd>
                </div>
              )}
            </>
          )}
          {data.prayerRequest && (
            <div className="review-row">
              <dt>Prayer / Note</dt>
              <dd>{data.prayerRequest}</dd>
            </div>
          )}
        </dl>
      </section>

      <section className="review-card">
        <header className="review-card-header">
          <h3>Children</h3>
          <button type="button" className="review-edit-btn" onClick={() => onEditStep(4)}>
            <Pencil size={12} aria-hidden="true" />
            Edit
          </button>
        </header>
        <dl className="review-dl">
          <div className="review-row">
            <dt>Total Children</dt>
            <dd>{data.children.length}</dd>
          </div>
          {data.children.map((child, i) => (
            <div key={child.id} className="review-row">
              <dt>Child {i + 1}</dt>
              <dd>{`${child.fullName} (${child.gender}, ${child.age} yrs)`}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}
