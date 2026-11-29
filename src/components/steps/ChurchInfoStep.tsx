import {
  CHURCH_DEPARTMENTS,
  CHURCH_GROUPS,
  CHURCH_TRIBES,
  NO_TRIBE_VALUE,
  RECRUITING_DEPARTMENTS,
} from '../../data/departments';
import type { AttendanceType, FormErrors, RegistrationFormData } from '../../types/registration';

interface ChurchInfoStepProps {
  data: RegistrationFormData;
  errors: FormErrors;
  onChange: <K extends keyof RegistrationFormData>(field: K, value: RegistrationFormData[K]) => void;
  onAttendanceChange: (type: AttendanceType) => void;
  onToggleChurchGroup: (group: string) => void;
  onToggleDepartmentInterest: (departmentName: string) => void;
}

export function ChurchInfoStep({
  data,
  errors,
  onChange,
  onAttendanceChange,
  onToggleChurchGroup,
  onToggleDepartmentInterest,
}: ChurchInfoStepProps) {
  return (
    <div className="step-fields">
      <div className="field-group">
        <span className="field-label">
          How are you joining us? <span className="required-mark">*</span>
        </span>
        <div className="choice-grid" role="radiogroup" aria-label="Church attendance status">
          <button
            type="button"
            role="radio"
            aria-checked={data.attendanceType === 'member'}
            onClick={() => onAttendanceChange('member')}
            className={`choice-card ${data.attendanceType === 'member' ? 'is-selected' : ''}`}
          >
            <span className="choice-card-title">I am a Member</span>
            <span className="choice-card-desc">
              Regular member or serving worker at Grace Consulate
            </span>
          </button>

          <button
            type="button"
            role="radio"
            aria-checked={data.attendanceType === 'first-timer'}
            onClick={() => onAttendanceChange('first-timer')}
            className={`choice-card ${data.attendanceType === 'first-timer' ? 'is-selected' : ''}`}
          >
            <span className="choice-card-title">I am a First Timer</span>
            <span className="choice-card-desc">
              Visiting Grace Consulate for the first time
            </span>
          </button>
        </div>
        <div className="field-msg-slot">
          {errors.attendanceType && <p className="field-error">{errors.attendanceType}</p>}
        </div>
      </div>

      {data.attendanceType === 'member' && (
        <div className="conditional-panel">
          <div className="field-group">
            <span className="field-label">
              Church Group <span className="required-mark">*</span>{' '}
              <span className="optional-mark">(Select all that apply)</span>
            </span>
            <div className="pill-grid" role="group" aria-label="Church Group">
              {CHURCH_GROUPS.map((group) => {
                const selected = data.churchGroups.includes(group);
                return (
                  <button
                    key={group}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => onToggleChurchGroup(group)}
                    className={`segment-btn ${selected ? 'is-selected' : ''}`}
                  >
                    {group}
                  </button>
                );
              })}
            </div>
            <div className="field-msg-slot">
              {errors.churchGroups && <p className="field-error">{errors.churchGroups}</p>}
            </div>
          </div>

          <div className="field-group">
            <span className="field-label">
              Church Tribe <span className="required-mark">*</span>
            </span>
            <div className="pill-grid" role="radiogroup" aria-label="Church Tribe">
              {CHURCH_TRIBES.map((tribe) => (
                <button
                  key={tribe}
                  type="button"
                  role="radio"
                  aria-checked={data.tribe === tribe}
                  onClick={() => onChange('tribe', tribe)}
                  className={`segment-btn ${data.tribe === tribe ? 'is-selected' : ''}`}
                >
                  {tribe}
                </button>
              ))}
            </div>
            <button
              type="button"
              role="radio"
              aria-checked={data.tribe === NO_TRIBE_VALUE}
              onClick={() => onChange('tribe', NO_TRIBE_VALUE)}
              className={`segment-btn no-tribe-btn ${data.tribe === NO_TRIBE_VALUE ? 'is-selected' : ''}`}
            >
              I don&apos;t have a tribe
            </button>
            <div className="field-msg-slot">
              {errors.tribe && <p className="field-error">{errors.tribe}</p>}
            </div>
          </div>

          <div className="field-group">
            <span className="field-label">
              Are you a Church Worker? <span className="required-mark">*</span>
            </span>
            <div className="segmented-control" role="radiogroup" aria-label="Are you a church worker?">
              <button
                type="button"
                role="radio"
                aria-checked={data.isWorker === true}
                onClick={() => {
                  onChange('isWorker', true);
                  onChange('interestedDepartments', []);
                }}
                className={`segment-btn ${data.isWorker === true ? 'is-selected' : ''}`}
              >
                Yes, I am a worker
              </button>
              <button
                type="button"
                role="radio"
                aria-checked={data.isWorker === false}
                onClick={() => {
                  onChange('isWorker', false);
                  onChange('workerDepartment', '');
                }}
                className={`segment-btn ${data.isWorker === false ? 'is-selected' : ''}`}
              >
                No, not yet
              </button>
            </div>
            <div className="field-msg-slot">
              {errors.isWorker && <p className="field-error">{errors.isWorker}</p>}
            </div>
          </div>

          {data.isWorker === true && (
            <div className="field-group">
              <label htmlFor="workerDepartment" className="field-label">
                Select Your Department <span className="required-mark">*</span>
              </label>
              <select
                id="workerDepartment"
                value={data.workerDepartment}
                onChange={(e) => onChange('workerDepartment', e.target.value)}
                aria-invalid={Boolean(errors.workerDepartment)}
                className={`field-input field-select ${errors.workerDepartment ? 'has-error' : ''}`}
              >
                <option value="">Choose your church department</option>
                {CHURCH_DEPARTMENTS.map((dept) => (
                  <option key={dept.id} value={dept.name}>
                    {dept.name}
                  </option>
                ))}
              </select>
              <div className="field-msg-slot">
                {errors.workerDepartment && (
                  <p className="field-error">{errors.workerDepartment}</p>
                )}
              </div>
            </div>
          )}

          {data.isWorker === false && (
            <div className="field-group">
              <span className="field-label">
                Available Departments to Join{' '}
                <span className="optional-mark">(Optional)</span>
              </span>
              <div className="dept-grid">
                {RECRUITING_DEPARTMENTS.map((dept) => {
                  const selected = data.interestedDepartments.includes(dept.name);
                  return (
                    <button
                      key={dept.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => onToggleDepartmentInterest(dept.name)}
                      className={`dept-option ${selected ? 'is-selected' : ''}`}
                    >
                      <span className="dept-option-name">{dept.name}</span>
                      <span className="dept-option-desc">{dept.description}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {data.attendanceType === 'first-timer' && (
        <div className="conditional-panel">
          <div className="field-group">
            <span className="field-label">
              Would you like to join a department? <span className="required-mark">*</span>
            </span>
            <div
              className="segmented-control"
              role="radiogroup"
              aria-label="Would you like to join a department?"
            >
              <button
                type="button"
                role="radio"
                aria-checked={data.wantsToJoinDepartment === true}
                onClick={() => onChange('wantsToJoinDepartment', true)}
                className={`segment-btn ${data.wantsToJoinDepartment === true ? 'is-selected' : ''}`}
              >
                Yes, I’d love to
              </button>
              <button
                type="button"
                role="radio"
                aria-checked={data.wantsToJoinDepartment === false}
                onClick={() => {
                  onChange('wantsToJoinDepartment', false);
                  onChange('interestedDepartments', []);
                }}
                className={`segment-btn ${data.wantsToJoinDepartment === false ? 'is-selected' : ''}`}
              >
                Maybe later
              </button>
            </div>
            <div className="field-msg-slot">
              {errors.wantsToJoinDepartment && (
                <p className="field-error">{errors.wantsToJoinDepartment}</p>
              )}
            </div>
          </div>

          {data.wantsToJoinDepartment === true && (
            <div className="field-group">
              <span className="field-label">
                Available Recruiting Departments <span className="required-mark">*</span>
              </span>
              <div className="dept-grid">
                {RECRUITING_DEPARTMENTS.map((dept) => {
                  const selected = data.interestedDepartments.includes(dept.name);
                  return (
                    <button
                      key={dept.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => onToggleDepartmentInterest(dept.name)}
                      className={`dept-option ${selected ? 'is-selected' : ''}`}
                    >
                      <span className="dept-option-name">{dept.name}</span>
                      <span className="dept-option-desc">{dept.description}</span>
                    </button>
                  );
                })}
              </div>
              <div className="field-msg-slot">
                {errors.interestedDepartments && (
                  <p className="field-error">{errors.interestedDepartments}</p>
                )}
              </div>
            </div>
          )}

          <div className="field-group">
            <label htmlFor="howDidYouHear" className="field-label">
              How did you hear about Grace Consulate?{' '}
              <span className="optional-mark">(Optional)</span>
            </label>
            <select
              id="howDidYouHear"
              value={data.howDidYouHear}
              onChange={(e) => onChange('howDidYouHear', e.target.value)}
              className="field-input field-select"
            >
              <option value="">Select an option</option>
              <option value="Invited by a friend or family">Invited by a friend or family</option>
              <option value="Social Media / YouTube">Social Media / YouTube</option>
              <option value="Church Website">Church Website</option>
              <option value="Outreach / Flyer">Outreach / Flyer</option>
              <option value="Passing by">Passing by</option>
            </select>
          </div>
        </div>
      )}

      {data.attendanceType !== '' && (
        <div className="field-group">
          <label htmlFor="prayerRequest" className="field-label">
            Prayer Request or Note <span className="optional-mark">(Optional)</span>
          </label>
          <textarea
            id="prayerRequest"
            rows={2}
            placeholder="Share anything you would like our prayer team to pray with you about..."
            value={data.prayerRequest}
            onChange={(e) => onChange('prayerRequest', e.target.value)}
            className="field-input field-textarea"
          />
        </div>
      )}
    </div>
  );
}
