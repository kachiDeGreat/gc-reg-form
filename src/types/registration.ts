export type AttendanceType = 'member' | 'first-timer';
export type GenderOption = '' | 'Male' | 'Female';

export interface ProfileImageData {
  fileName: string;
  fileSize: number;
  mimeType: string;
  previewUrl: string;
}

export interface ChildRecord {
  id: string;
  fullName: string;
  age: string;
  gender: 'Boy' | 'Girl' | '';
}

export interface RegistrationFormData {
  profileImage: ProfileImageData | null;
  firstName: string;
  lastName: string;
  email: string;
  phoneCountryCode: string;
  phoneNumber: string;
  gender: GenderOption;
  dateOfBirth: string;
  streetAddress: string;
  city: string;
  countryCode: string;
  state: string;
  lga: string;
  attendanceType: AttendanceType | '';
  churchGroups: string[];
  tribe: string;
  isWorker: boolean | null;
  workerDepartment: string;
  wantsToJoinDepartment: boolean | null;
  interestedDepartments: string[];
  howDidYouHear: string;
  prayerRequest: string;
  children: ChildRecord[];
}

export type FormErrors = Partial<Record<keyof RegistrationFormData, string>>;

export interface RegistrationSubmissionPayload {
  personalInfo: {
    profileImage: {
      fileName: string;
      fileSize: number;
      mimeType: string;
      photoUrl: string;
    } | null;
    firstName: string;
    lastName: string;
    email: string;
    phone: {
      countryCode: string;
      number: string;
      fullNumber: string;
    };
    gender: string;
    dateOfBirth: string;
  };
  addressAndOrigin: {
    streetAddress: string;
    city: string;
    countryCode: string;
    countryName: string;
    state: string;
    lga: string;
  };
  churchInfo: {
    attendanceType: AttendanceType;
    churchGroup: string;
    churchGroups?: string[];
    tribe: string;
    isWorker: boolean | null;
    workerDepartment: string | null;
    wantsToJoinDepartment: boolean | null;
    interestedDepartments: string[];
    howDidYouHear: string | null;
    prayerRequest: string | null;
  };
  familyInfo: {
    totalChildrenCount: number;
    children: Array<{
      fullName: string;
      age: number;
      gender: string;
    }>;
  };
  metadata: {
    submittedAt: string;
    source: string;
  };
}

export interface SubmissionResult {
  submittedAt: string;
  payload: RegistrationSubmissionPayload;
}

export interface StoredRegistration extends RegistrationSubmissionPayload {
  id: string;
}
