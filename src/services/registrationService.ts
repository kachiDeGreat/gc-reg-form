import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';
import { findCountryByCode } from '../data/countries';
import { db } from '../lib/firebase';
import type {
  RegistrationFormData,
  RegistrationSubmissionPayload,
  StoredRegistration,
  SubmissionResult,
} from '../types/registration';

const REGISTRATIONS_COLLECTION = 'registrations';

async function uploadPhotoToCloudinary(
  dataUrl: string,
  fileName: string
): Promise<string> {
  const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
  const uploadPreset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;

  if (!cloudName || !uploadPreset) {
    throw new Error('Cloudinary configuration is missing.');
  }

  const formData = new FormData();
  formData.append('file', dataUrl);
  formData.append('upload_preset', uploadPreset);
  formData.append('public_id', `${Date.now()}-${fileName.replace(/\.[^/.]+$/, '')}`);

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
    {
      method: 'POST',
      body: formData,
    }
  );

  if (!response.ok) {
    throw new Error('Failed to upload photo. Please check your internet connection.');
  }

  const result = (await response.json()) as { secure_url?: string };
  if (!result.secure_url) {
    throw new Error('Photo upload did not return a valid URL.');
  }

  return result.secure_url;
}

function buildPayload(
  data: RegistrationFormData,
  photoUrl: string | null
): RegistrationSubmissionPayload {
  const country = findCountryByCode(data.countryCode);
  const digits = data.phoneNumber.replace(/[\s()-]/g, '').replace(/^0+/, '');
  const isMember = data.attendanceType === 'member';

  return {
    personalInfo: {
      profileImage:
        data.profileImage && photoUrl
          ? {
              fileName: data.profileImage.fileName,
              fileSize: data.profileImage.fileSize,
              mimeType: data.profileImage.mimeType,
              photoUrl,
            }
          : null,
      firstName: data.firstName.trim(),
      lastName: data.lastName.trim(),
      email: data.email.trim().toLowerCase(),
      phone: {
        countryCode: data.phoneCountryCode,
        number: data.phoneNumber.trim(),
        fullNumber: `${data.phoneCountryCode}${digits}`,
      },
      gender: data.gender,
      dateOfBirth: data.dateOfBirth,
    },
    addressAndOrigin: {
      streetAddress: data.streetAddress.trim(),
      city: data.city.trim(),
      countryCode: data.countryCode,
      countryName: country?.name ?? data.countryCode,
      state: data.state.trim(),
      lga: data.lga.trim(),
    },
    churchInfo: {
      attendanceType: data.attendanceType === 'first-timer' ? 'first-timer' : 'member',
      churchGroup: isMember ? data.churchGroup : 'First Timer',
      tribe: isMember ? data.tribe : 'Not Assigned',
      isWorker: isMember ? data.isWorker : null,
      workerDepartment: isMember && data.isWorker ? data.workerDepartment : null,
      wantsToJoinDepartment: !isMember ? data.wantsToJoinDepartment : null,
      interestedDepartments:
        (isMember && data.isWorker === false) || (!isMember && data.wantsToJoinDepartment)
          ? data.interestedDepartments
          : [],
      howDidYouHear: !isMember && data.howDidYouHear.trim() ? data.howDidYouHear.trim() : null,
      prayerRequest: data.prayerRequest.trim() || null,
    },
    familyInfo: {
      totalChildrenCount: data.children.length,
      children: data.children.map((child) => ({
        fullName: child.fullName.trim(),
        age: Number(child.age),
        gender: child.gender,
      })),
    },
    metadata: {
      submittedAt: new Date().toISOString(),
      source: 'grace-consulate-registration-form',
    },
  };
}

async function verifyTurnstileToken(token: string): Promise<void> {
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 5000);

  try {
    const response = await fetch('/api/verify-turnstile', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token }),
      signal: controller.signal,
    });

    if (!response.ok) {
      const data = (await response.json().catch(() => ({}))) as { error?: string };
      throw new Error(data.error ?? 'Human verification failed. Please try again.');
    }
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new Error('Verification timed out after 5 seconds. Please try again.', {
        cause: err,
      });
    }
    throw err;
  } finally {
    window.clearTimeout(timeoutId);
  }
}

export async function submitRegistration(
  data: RegistrationFormData,
  turnstileToken?: string | null
): Promise<SubmissionResult> {
  const turnstileSiteKey = import.meta.env.VITE_TURNSTILE_SITE_KEY;
  if (turnstileSiteKey) {
    if (!turnstileToken) {
      throw new Error('Please complete the human verification check before submitting.');
    }
    await verifyTurnstileToken(turnstileToken);
  }

  let photoUrl: string | null = null;
  if (data.profileImage) {
    photoUrl = await uploadPhotoToCloudinary(
      data.profileImage.previewUrl,
      data.profileImage.fileName
    );
  }

  const payload = buildPayload(data, photoUrl);

  await addDoc(collection(db, REGISTRATIONS_COLLECTION), {
    ...payload,
    createdAt: serverTimestamp(),
  });

  return {
    submittedAt: payload.metadata.submittedAt,
    payload,
  };
}

export async function fetchRegistrations(): Promise<StoredRegistration[]> {
  const q = query(
    collection(db, REGISTRATIONS_COLLECTION),
    orderBy('metadata.submittedAt', 'desc')
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((docSnap) => ({
    id: docSnap.id,
    ...(docSnap.data() as RegistrationSubmissionPayload),
  }));
}

export async function fetchRegistrationById(id: string): Promise<StoredRegistration | null> {
  const snap = await getDoc(doc(db, REGISTRATIONS_COLLECTION, id));
  if (!snap.exists()) return null;
  return {
    id: snap.id,
    ...(snap.data() as RegistrationSubmissionPayload),
  };
}

export async function updateRegistration(
  id: string,
  payload: RegistrationSubmissionPayload
): Promise<void> {
  const ref = doc(db, REGISTRATIONS_COLLECTION, id);
  await updateDoc(ref, { ...payload });
}

export async function deleteRegistration(id: string): Promise<void> {
  const ref = doc(db, REGISTRATIONS_COLLECTION, id);
  await deleteDoc(ref);
}
