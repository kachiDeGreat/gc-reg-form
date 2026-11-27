import { COUNTRIES, findCountryByCode } from '../../data/countries';
import { NIGERIA_STATES_LGAS } from '../../data/nigeriaLgas';
import type { FormErrors, RegistrationFormData } from '../../types/registration';

interface LocationOriginStepProps {
  data: RegistrationFormData;
  errors: FormErrors;
  onChange: <K extends keyof RegistrationFormData>(field: K, value: RegistrationFormData[K]) => void;
  onCountryChange: (countryCode: string) => void;
  onStateChange: (stateName: string) => void;
}

export function LocationOriginStep({
  data,
  errors,
  onChange,
  onCountryChange,
  onStateChange,
}: LocationOriginStepProps) {
  const selectedCountry = findCountryByCode(data.countryCode);
  const availableStates = selectedCountry?.states ?? [];
  const isNigeria = data.countryCode === 'NG';
  const availableLgas = isNigeria && data.state ? NIGERIA_STATES_LGAS[data.state] ?? [] : [];

  return (
    <div className="step-fields">
      <div className="location-section-label">
        <span>Current Residence</span>
      </div>

      <div className="field-row">
        <div className="field-group">
          <label htmlFor="streetAddress" className="field-label">
            Current Residential Address <span className="required-mark">*</span>
          </label>
          <input
            id="streetAddress"
            type="text"
            autoComplete="street-address"
            placeholder="House number, street name, or landmark"
            value={data.streetAddress}
            onChange={(e) => onChange('streetAddress', e.target.value)}
            aria-invalid={Boolean(errors.streetAddress)}
            className={`field-input ${errors.streetAddress ? 'has-error' : ''}`}
          />
          <div className="field-msg-slot">
            {errors.streetAddress && <p className="field-error">{errors.streetAddress}</p>}
          </div>
        </div>

        <div className="field-group">
          <label htmlFor="city" className="field-label">
            Current City / Town <span className="optional-mark">(Optional)</span>
          </label>
          <input
            id="city"
            type="text"
            autoComplete="address-level2"
            placeholder="e.g. Calabar, Lagos, London"
            value={data.city}
            onChange={(e) => onChange('city', e.target.value)}
            aria-invalid={Boolean(errors.city)}
            className={`field-input ${errors.city ? 'has-error' : ''}`}
          />
          <div className="field-msg-slot">
            {errors.city && <p className="field-error">{errors.city}</p>}
          </div>
        </div>
      </div>

      <div className="location-section-label">
        <span>Place of Origin</span>
      </div>

      <div className="field-group">
        <label htmlFor="countryCode" className="field-label">
          Country of Origin <span className="required-mark">*</span>
        </label>
        <select
          id="countryCode"
          value={data.countryCode}
          onChange={(e) => onCountryChange(e.target.value)}
          aria-invalid={Boolean(errors.countryCode)}
          className={`field-input field-select ${errors.countryCode ? 'has-error' : ''}`}
        >
          <option value="">Select country you are from</option>
          {COUNTRIES.map((country) => (
            <option key={country.code} value={country.code}>
              {country.name}
            </option>
          ))}
        </select>
        <div className="field-msg-slot">
          {errors.countryCode && <p className="field-error">{errors.countryCode}</p>}
        </div>
      </div>

      <div className="field-row">
        <div className="field-group">
          <label htmlFor="state" className="field-label">
            {isNigeria ? 'State of Origin' : 'State / Province of Origin'}{' '}
            <span className="required-mark">*</span>
          </label>
          {availableStates.length > 0 ? (
            <select
              id="state"
              value={data.state}
              onChange={(e) => onStateChange(e.target.value)}
              disabled={!data.countryCode}
              aria-invalid={Boolean(errors.state)}
              className={`field-input field-select ${errors.state ? 'has-error' : ''}`}
            >
              <option value="">
                {isNigeria ? 'Select state of origin' : 'Select state / province'}
              </option>
              {availableStates.map((stateName) => (
                <option key={stateName} value={stateName}>
                  {stateName}
                </option>
              ))}
            </select>
          ) : (
            <input
              id="state"
              type="text"
              placeholder={data.countryCode ? 'Enter state or province' : 'Select country first'}
              disabled={!data.countryCode}
              value={data.state}
              onChange={(e) => onStateChange(e.target.value)}
              aria-invalid={Boolean(errors.state)}
              className={`field-input ${errors.state ? 'has-error' : ''}`}
            />
          )}
          <div className="field-msg-slot">
            {errors.state && <p className="field-error">{errors.state}</p>}
          </div>
        </div>

        <div className="field-group">
          <label htmlFor="lga" className="field-label">
            {isNigeria ? 'Local Government Area (LGA) of Origin' : 'Home City / Local Area'}{' '}
            <span className="required-mark">*</span>
          </label>
          {isNigeria ? (
            <select
              id="lga"
              value={data.lga}
              onChange={(e) => onChange('lga', e.target.value)}
              disabled={!data.state || availableLgas.length === 0}
              aria-invalid={Boolean(errors.lga)}
              className={`field-input field-select ${errors.lga ? 'has-error' : ''}`}
            >
              <option value="">
                {data.state ? 'Select LGA of origin' : 'Select state of origin first'}
              </option>
              {availableLgas.map((lgaName) => (
                <option key={lgaName} value={lgaName}>
                  {lgaName}
                </option>
              ))}
            </select>
          ) : (
            <input
              id="lga"
              type="text"
              placeholder={data.state ? 'Enter home city, county, or district' : 'Enter state first'}
              disabled={!data.countryCode}
              value={data.lga}
              onChange={(e) => onChange('lga', e.target.value)}
              aria-invalid={Boolean(errors.lga)}
              className={`field-input ${errors.lga ? 'has-error' : ''}`}
            />
          )}
          <div className="field-msg-slot">
            {errors.lga && <p className="field-error">{errors.lga}</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
