import { REQUIRE_PROFILE_PHOTO } from '../config/formConfig';
import { isDisposableEmail } from '../data/disposableEmailDomains';
import type { FormErrors, RegistrationFormData } from '../types/registration';

export const NAME_REGEX = /^[A-Za-zÀ-ÖØ-öø-ÿ' -]{2,50}$/;
export const HAS_DIGIT_REGEX = /\d/;
export const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
export const NIGERIA_PHONE_REGEX = /^(0[789][01]\d{8}|[789][01]\d{8})$/;
export const INTERNATIONAL_PHONE_REGEX = /^\d{7,15}$/;
export const ADDRESS_REGEX = /^(?=.*[A-Za-z]).{5,150}$/;
export const CITY_REGEX = /^[A-Za-zÀ-ÖØ-öø-ÿ' .-]{2,60}$/;

export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
export const MAX_IMAGE_SIZE_BYTES = Math.floor(2.5 * 1024 * 1024); // 2.5 MB
export const IMAGE_RESIZE_URL = 'https://www.iloveimg.com/resize-image';

export function validateName(value: string, label: string): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) {
    return `${label} is required.`;
  }
  if (HAS_DIGIT_REGEX.test(trimmed)) {
    return `${label} cannot contain numbers.`;
  }
  if (!NAME_REGEX.test(trimmed)) {
    return `${label} must be 2–50 letters.`;
  }
  return undefined;
}

export function validatePhoneNumber(
  countryCode: string,
  phoneNumber: string
): string | undefined {
  const sanitized = phoneNumber.replace(/[\s()-]/g, '');
  if (!sanitized) {
    return 'Phone number is required.';
  }
  if (!/^\d+$/.test(sanitized)) {
    return 'Phone number must contain digits only.';
  }
  if (countryCode === '+234') {
    if (!NIGERIA_PHONE_REGEX.test(sanitized)) {
      return 'Enter a valid 11-digit Nigerian number (e.g. 0803 123 4567).';
    }
    return undefined;
  }
  if (!INTERNATIONAL_PHONE_REGEX.test(sanitized)) {
    return 'Enter a valid phone number (7–15 digits).';
  }
  return undefined;
}

export interface ImageValidationResult {
  error?: string;
  tooLarge?: boolean;
}

export function validateImageFile(file: File): ImageValidationResult {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return { error: 'Please upload a JPEG, PNG, or WebP image.' };
  }
  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return {
      error: 'Image exceeds the 2.5 MB limit.',
      tooLarge: true,
    };
  }
  return {};
}

export function validateStep(stepIndex: number, data: RegistrationFormData): FormErrors {
  const errors: FormErrors = {};

  if (stepIndex === 0) {
    const firstNameError = validateName(data.firstName, 'First name');
    if (firstNameError) errors.firstName = firstNameError;

    const lastNameError = validateName(data.lastName, 'Last name');
    if (lastNameError) errors.lastName = lastNameError;

    const emailTrimmed = data.email.trim();
    if (!emailTrimmed) {
      errors.email = 'Email address is required.';
    } else if (!EMAIL_REGEX.test(emailTrimmed)) {
      errors.email = 'Enter a valid email address.';
    } else if (isDisposableEmail(emailTrimmed)) {
      errors.email = 'Temporary or disposable email addresses are not allowed.';
    }

    const phoneError = validatePhoneNumber(data.phoneCountryCode, data.phoneNumber);
    if (phoneError) errors.phoneNumber = phoneError;

    if (!data.gender) {
      errors.gender = 'Please select your gender.';
    }

    if (data.dateOfBirth) {
      const dob = new Date(data.dateOfBirth);
      const now = new Date();
      if (Number.isNaN(dob.getTime()) || dob > now || dob.getFullYear() < 1900) {
        errors.dateOfBirth = 'Enter a valid date of birth.';
      }
    }
  }

  if (stepIndex === 1) {
    const addressTrimmed = data.streetAddress.trim();
    if (!addressTrimmed) {
      errors.streetAddress = 'Residential address is required.';
    } else if (!ADDRESS_REGEX.test(addressTrimmed)) {
      errors.streetAddress = 'Enter a complete street address (min 5 chars).';
    }

    if (data.city.trim() && !CITY_REGEX.test(data.city.trim())) {
      errors.city = 'City name cannot contain numbers or symbols.';
    }

    if (!data.countryCode) {
      errors.countryCode = 'Please select your country.';
    }
    if (!data.state.trim() || data.state.trim().length < 2) {
      errors.state = 'Please select or enter your state.';
    }
    if (!data.lga.trim() || data.lga.trim().length < 2) {
      errors.lga =
        data.countryCode === 'NG'
          ? 'Please select your LGA.'
          : 'Please enter your city / local area.';
    }
  }

  if (stepIndex === 2 && REQUIRE_PROFILE_PHOTO && !data.profileImage) {
    errors.profileImage = 'Please upload a profile photo to continue.';
  }

  if (stepIndex === 3) {
    if (!data.attendanceType) {
      errors.attendanceType = 'Please select member or first timer.';
    } else if (data.attendanceType === 'member') {
      if (data.churchGroups.length === 0) {
        errors.churchGroups = 'Please select at least one church group.';
      }
      if (!data.tribe) {
        errors.tribe = 'Please select your tribe or choose "I don\'t have a tribe".';
      }
      if (data.isWorker === null) {
        errors.isWorker = 'Please indicate if you are a church worker.';
      } else if (data.isWorker && !data.workerDepartment) {
        errors.workerDepartment = 'Please select your department.';
      }
    } else if (data.attendanceType === 'first-timer') {
      if (data.wantsToJoinDepartment === null) {
        errors.wantsToJoinDepartment = 'Please select an option.';
      } else if (data.wantsToJoinDepartment && data.interestedDepartments.length === 0) {
        errors.interestedDepartments = 'Select at least one department.';
      }
    }
  }

  if (stepIndex === 4) {
    if (data.children.length > 0) {
      for (const child of data.children) {
        const nameErr = validateName(child.fullName, "Child's name");
        if (nameErr) {
          errors.children = nameErr;
          break;
        }
        const ageNum = Number(child.age);
        if (!child.age.trim() || Number.isNaN(ageNum) || ageNum < 0 || ageNum > 25) {
          errors.children = 'Enter a valid age (0–25) for each child.';
          break;
        }
        if (!child.gender) {
          errors.children = 'Select Boy or Girl for each child.';
          break;
        }
      }
    }
  }

  return errors;
}
