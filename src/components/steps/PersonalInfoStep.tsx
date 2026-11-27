import { Calendar } from 'lucide-react';
import { useRef } from 'react';
import { COUNTRIES } from '../../data/countries';
import type { FormErrors, GenderOption, RegistrationFormData } from '../../types/registration';

interface PersonalInfoStepProps {
  data: RegistrationFormData;
  errors: FormErrors;
  onChange: <K extends keyof RegistrationFormData>(
    field: K,
    value: RegistrationFormData[K]
  ) => void;
}

export function PersonalInfoStep({ data, errors, onChange }: PersonalInfoStepProps) {
  const isNigeriaPhone = data.phoneCountryCode === '+234';
  const dobInputRef = useRef<HTMLInputElement>(null);
  const todayIso = new Date().toISOString().split('T')[0];

  const handleOpenDatePicker = () => {
    const input = dobInputRef.current;
    if (!input) return;
    if (typeof input.showPicker === 'function') {
      input.showPicker();
    } else {
      input.focus();
    }
  };

  return (
    <div className="step-fields">
      <div className="field-row">
        <div className="field-group">
          <label htmlFor="firstName" className="field-label">
            First Name <span className="required-mark">*</span>
          </label>
          <input
            id="firstName"
            type="text"
            autoComplete="given-name"
            placeholder="e.g. David"
            value={data.firstName}
            onChange={(e) => onChange('firstName', e.target.value)}
            aria-invalid={Boolean(errors.firstName)}
            className={`field-input ${errors.firstName ? 'has-error' : ''}`}
          />
          <div className="field-msg-slot">
            {errors.firstName && <p className="field-error">{errors.firstName}</p>}
          </div>
        </div>

        <div className="field-group">
          <label htmlFor="lastName" className="field-label">
            Last Name <span className="required-mark">*</span>
          </label>
          <input
            id="lastName"
            type="text"
            autoComplete="family-name"
            placeholder="e.g. Okafor"
            value={data.lastName}
            onChange={(e) => onChange('lastName', e.target.value)}
            aria-invalid={Boolean(errors.lastName)}
            className={`field-input ${errors.lastName ? 'has-error' : ''}`}
          />
          <div className="field-msg-slot">
            {errors.lastName && <p className="field-error">{errors.lastName}</p>}
          </div>
        </div>
      </div>

      <div className="field-group">
        <label htmlFor="email" className="field-label">
          Email Address <span className="required-mark">*</span>
        </label>
        <input
          id="email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={data.email}
          onChange={(e) => onChange('email', e.target.value)}
          aria-invalid={Boolean(errors.email)}
          className={`field-input ${errors.email ? 'has-error' : ''}`}
        />
        <div className="field-msg-slot">
          {errors.email && <p className="field-error">{errors.email}</p>}
        </div>
      </div>

      <div className="field-group">
        <label htmlFor="phoneNumber" className="field-label">
          Phone Number <span className="required-mark">*</span>
        </label>
        <div className={`phone-input-wrap ${errors.phoneNumber ? 'has-error' : ''}`}>
          <select
            aria-label="Phone country code"
            value={data.phoneCountryCode}
            onChange={(e) => onChange('phoneCountryCode', e.target.value)}
            className="phone-code-select"
          >
            {COUNTRIES.map((country) => (
              <option key={country.code} value={country.dialCode}>
                {country.code} ({country.dialCode})
              </option>
            ))}
          </select>
          <input
            id="phoneNumber"
            type="tel"
            inputMode="tel"
            autoComplete="tel-national"
            placeholder={isNigeriaPhone ? '0803 123 4567' : 'Phone number'}
            value={data.phoneNumber}
            onChange={(e) => onChange('phoneNumber', e.target.value)}
            aria-invalid={Boolean(errors.phoneNumber)}
            className="phone-number-input"
          />
        </div>
        <div className="field-msg-slot">
          {errors.phoneNumber ? (
            <p className="field-error">{errors.phoneNumber}</p>
          ) : isNigeriaPhone ? (
            <p className="field-hint">11-digit Nigerian number </p>
          ) : null}
        </div>
      </div>

      <div className="field-row">
        <div className="field-group">
          <span className="field-label">
            Gender <span className="required-mark">*</span>
          </span>
          <div className="segmented-control" role="radiogroup" aria-label="Gender">
            {(['Male', 'Female'] as GenderOption[]).map((option) => (
              <button
                key={option}
                type="button"
                role="radio"
                aria-checked={data.gender === option}
                onClick={() => onChange('gender', option)}
                className={`segment-btn ${data.gender === option ? 'is-selected' : ''}`}
              >
                {option}
              </button>
            ))}
          </div>
          <div className="field-msg-slot">
            {errors.gender && <p className="field-error">{errors.gender}</p>}
          </div>
        </div>

        <div className="field-group">
          <label htmlFor="dateOfBirth" className="field-label">
            Date of Birth <span className="optional-mark">(Optional)</span>
          </label>
          <div className="date-input-wrap">
            <input
              ref={dobInputRef}
              id="dateOfBirth"
              type="date"
              min="1900-01-01"
              max={todayIso}
              value={data.dateOfBirth}
              onChange={(e) => onChange('dateOfBirth', e.target.value)}
              aria-invalid={Boolean(errors.dateOfBirth)}
              className={`field-input field-date-input ${errors.dateOfBirth ? 'has-error' : ''}`}
            />
            <button
              type="button"
              className="date-picker-btn"
              onClick={handleOpenDatePicker}
              aria-label="Open date picker"
            >
              <Calendar size={16} aria-hidden="true" />
            </button>
          </div>
          <div className="field-msg-slot">
            {errors.dateOfBirth && <p className="field-error">{errors.dateOfBirth}</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
