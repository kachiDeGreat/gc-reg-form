import { ArrowLeft, ArrowRight, ChevronDown, Send } from 'lucide-react';
import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { SkeletonLoader } from './components/SkeletonLoader';
import { Stepper } from './components/Stepper';
import { ErrorBanner, SuccessView } from './components/StatusViews';
import { ToastContainer, type ToastItem, type ToastVariant } from './components/Toast';
import { TurnstileWidget } from './components/TurnstileWidget';
import { ChurchInfoStep } from './components/steps/ChurchInfoStep';
import { FamilyStep } from './components/steps/FamilyStep';
import { LocationOriginStep } from './components/steps/LocationOriginStep';
import { PersonalInfoStep } from './components/steps/PersonalInfoStep';
import { PhotoStep } from './components/steps/PhotoStep';
import { ReviewStep } from './components/steps/ReviewStep';
import { YouTubeStep } from './components/steps/YouTubeStep';
import { REQUIRE_PROFILE_PHOTO } from './config/formConfig';
import { checkLiveDisposableEmail } from './data/disposableEmailDomains';
import { FORM_STEPS } from './data/steps';
import { submitRegistration } from './services/registrationService';
import type {
  AttendanceType,
  FormErrors,
  RegistrationFormData,
  SubmissionResult,
} from './types/registration';
import { EMAIL_REGEX, validateStep } from './utils/validation';
import './App.css';

const STORAGE_KEY = 'gc_reg_form_draft_v1';

const INITIAL_DATA: RegistrationFormData = {
  profileImage: null,
  firstName: '',
  lastName: '',
  email: '',
  phoneCountryCode: '+234',
  phoneNumber: '',
  gender: '',
  dateOfBirth: '',
  streetAddress: '',
  city: '',
  countryCode: 'NG',
  state: '',
  lga: '',
  attendanceType: '',
  churchGroups: [],
  tribe: '',
  isWorker: null,
  workerDepartment: '',
  wantsToJoinDepartment: null,
  interestedDepartments: [],
  howDidYouHear: '',
  prayerRequest: '',
  children: [],
};

interface SavedDraft {
  formData: RegistrationFormData;
  currentStep: number;
  highestCompleted: number;
}

function loadSavedDraft(): SavedDraft | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SavedDraft>;
    if (!parsed.formData || typeof parsed.currentStep !== 'number') return null;
    return {
      formData: { ...INITIAL_DATA, ...parsed.formData },
      currentStep: Math.min(Math.max(parsed.currentStep, 0), FORM_STEPS.length - 1),
      highestCompleted:
        typeof parsed.highestCompleted === 'number' ? parsed.highestCompleted : -1,
    };
  } catch {
    return null;
  }
}

function saveDraft(draft: SavedDraft): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(draft));
  } catch {
    try {
      const compactDraft: SavedDraft = {
        ...draft,
        formData: { ...draft.formData, profileImage: null },
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(compactDraft));
    } catch {
      // Ignore storage errors if private mode blocks localStorage
    }
  }
}

function clearSavedDraft(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore
  }
}

const STEP_HEADINGS = [
  {
    title: 'Let’s start with your personal details',
    description:
      'Share your contact information so we can stay connected with you.',
  },
  {
    title: 'Current residence & place of origin',
    description:
      'Enter where you currently live, then select the country, state, and LGA you are originally from.',
  },
  {
    title: 'Add a profile photo',
    description:
      'Optionally upload a clear headshot (max 2.5 MB) to help our team recognize and welcome you.',
  },
  {
    title: 'Church group, tribe & service',
    description:
      'Let us know your membership status, church group, tribe, and department.',
  },
  {
    title: 'Children registration',
    description:
      'Optionally register your children so we can account for them in Children’s Church.',
  },
  {
    title: 'Stay connected on YouTube',
    description:
      'Subscribe to Grace Consulate on YouTube so you never miss live services and messages.',
  },
  {
    title: 'Review your registration details',
    description:
      'Confirm everything below looks right before submitting your registration.',
  },
];

export function App() {
  const [initialDraft] = useState<SavedDraft | null>(() => loadSavedDraft());
  const [formData, setFormData] = useState<RegistrationFormData>(
    () => initialDraft?.formData ?? INITIAL_DATA
  );
  const [currentStep, setCurrentStep] = useState(() => initialDraft?.currentStep ?? 0);
  const [transitionDirection, setTransitionDirection] = useState<'forward' | 'backward'>('forward');
  const [highestCompleted, setHighestCompleted] = useState(
    () => initialDraft?.highestCompleted ?? -1
  );
  const [hasVisitedYouTube, setHasVisitedYouTube] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [isMounting, setIsMounting] = useState(true);
  const [isStepLoading, setIsStepLoading] = useState(false);
  const [isCheckingEmail, setIsCheckingEmail] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submissionResult, setSubmissionResult] = useState<SubmissionResult | null>(null);
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const [turnstileReset, setTurnstileReset] = useState(0);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const turnstileSiteKey = import.meta.env.VITE_TURNSTILE_SITE_KEY as string | undefined;
  const [canScrollDown, setCanScrollDown] = useState(false);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const resetForm = useCallback(() => {
    clearSavedDraft();
    setFormData(INITIAL_DATA);
    setCurrentStep(0);
    setTransitionDirection('forward');
    setHighestCompleted(-1);
    setHasVisitedYouTube(false);
    setErrors({});
    setIsSubmitting(false);
    setSubmitError(null);
    setSubmissionResult(null);
    setTurnstileToken(null);
    setTurnstileReset((prev) => prev + 1);
  }, []);

  useEffect(() => {
    if (submissionResult) return;
    saveDraft({ formData, currentStep, highestCompleted });
  }, [formData, currentStep, highestCompleted, submissionResult]);

  useEffect(() => {
    const handlePageShow = (event: PageTransitionEvent) => {
      if (event.persisted) {
        resetForm();
      }
    };
    window.addEventListener('pageshow', handlePageShow);
    return () => window.removeEventListener('pageshow', handlePageShow);
  }, [resetForm]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setIsMounting(false);
    }, 900);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!submitError) return;
    const timer = window.setTimeout(() => {
      setSubmitError(null);
    }, 5000);
    return () => window.clearTimeout(timer);
  }, [submitError]);

  useEffect(() => {
    const trimmed = formData.email.trim();
    if (!EMAIL_REGEX.test(trimmed)) return;
    const timer = window.setTimeout(() => {
      void checkLiveDisposableEmail(trimmed);
    }, 450);
    return () => window.clearTimeout(timer);
  }, [formData.email]);

  const checkScrollIndicator = useCallback(() => {
    const el = scrollContainerRef.current;
    if (!el) {
      setCanScrollDown(false);
      return;
    }
    const hasMoreBelow = el.scrollHeight - el.clientHeight - el.scrollTop > 14;
    setCanScrollDown(hasMoreBelow);
  }, []);

  useEffect(() => {
    const raf = window.requestAnimationFrame(checkScrollIndicator);
    window.addEventListener('resize', checkScrollIndicator);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('resize', checkScrollIndicator);
    };
  }, [currentStep, formData, checkScrollIndicator]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const pushToast = useCallback(
    (title: string, message: string, variant: ToastVariant = 'error') => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-2), { id, title, message, variant }]);
      window.setTimeout(() => {
        dismissToast(id);
      }, 4500);
    },
    [dismissToast]
  );

  const handleFieldChange = <K extends keyof RegistrationFormData>(
    field: K,
    value: RegistrationFormData[K]
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleCountryChange = (countryCode: string) => {
    setFormData((prev) => ({
      ...prev,
      countryCode,
      state: '',
      lga: '',
    }));
    setErrors((prev) => {
      const next = { ...prev };
      delete next.countryCode;
      delete next.state;
      delete next.lga;
      return next;
    });
  };

  const handleStateChange = (stateName: string) => {
    setFormData((prev) => ({
      ...prev,
      state: stateName,
      lga: '',
    }));
    setErrors((prev) => {
      const next = { ...prev };
      delete next.state;
      delete next.lga;
      return next;
    });
  };

  const handleAttendanceChange = (type: AttendanceType) => {
    setFormData((prev) => ({
      ...prev,
      attendanceType: type,
      churchGroups: type === 'member' ? prev.churchGroups : [],
      tribe: type === 'member' ? prev.tribe : '',
      isWorker: type === 'member' ? prev.isWorker : null,
      workerDepartment: type === 'member' ? prev.workerDepartment : '',
      wantsToJoinDepartment: type === 'first-timer' ? prev.wantsToJoinDepartment : null,
      interestedDepartments: type === 'first-timer' ? prev.interestedDepartments : [],
    }));
    setErrors((prev) => {
      const next = { ...prev };
      delete next.attendanceType;
      delete next.churchGroups;
      delete next.tribe;
      delete next.isWorker;
      delete next.workerDepartment;
      delete next.wantsToJoinDepartment;
      delete next.interestedDepartments;
      return next;
    });
  };

  const handleToggleChurchGroup = (group: string) => {
    setFormData((prev) => {
      let nextGroups: string[];
      if (group === 'None') {
        nextGroups = prev.churchGroups.includes('None') ? [] : ['None'];
      } else {
        const withoutNone = prev.churchGroups.filter((item) => item !== 'None');
        nextGroups = withoutNone.includes(group)
          ? withoutNone.filter((item) => item !== group)
          : [...withoutNone, group];
      }
      return { ...prev, churchGroups: nextGroups };
    });
    if (errors.churchGroups) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next.churchGroups;
        return next;
      });
    }
  };

  const handleToggleDepartmentInterest = (departmentName: string) => {
    setFormData((prev) => {
      const exists = prev.interestedDepartments.includes(departmentName);
      const interestedDepartments = exists
        ? prev.interestedDepartments.filter((item) => item !== departmentName)
        : [...prev.interestedDepartments, departmentName];
      return { ...prev, interestedDepartments };
    });
    if (errors.interestedDepartments) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next.interestedDepartments;
        return next;
      });
    }
  };

  const stepLoaderTimerRef = useRef<number | null>(null);

  const navigateToStep = useCallback(
    (targetStep: number, direction: 'forward' | 'backward') => {
      if (stepLoaderTimerRef.current !== null) {
        window.clearTimeout(stepLoaderTimerRef.current);
      }
      setIsStepLoading(true);
      setTransitionDirection(direction);
      setCurrentStep(targetStep);
      stepLoaderTimerRef.current = window.setTimeout(() => {
        setIsStepLoading(false);
      }, 320);
    },
    []
  );

  const handleNext = async () => {
    const stepErrors = validateStep(currentStep, formData);
    const errorMessages = Object.values(stepErrors).filter(Boolean);
    if (errorMessages.length > 0) {
      setErrors(stepErrors);
      pushToast(
        'Check required fields',
        errorMessages[0] ?? 'Please review the highlighted fields before continuing.',
        'error'
      );
      return;
    }

    if (currentStep === 0) {
      setIsCheckingEmail(true);
      const isTemp = await checkLiveDisposableEmail(formData.email);
      setIsCheckingEmail(false);
      if (isTemp) {
        const msg = 'Temporary or disposable email addresses are not allowed.';
        setErrors({ email: msg });
        pushToast('Invalid email', msg, 'error');
        return;
      }
    }

    setErrors({});
    setHighestCompleted((prev) => Math.max(prev, currentStep));
    navigateToStep(Math.min(currentStep + 1, FORM_STEPS.length - 1), 'forward');
  };

  const handleBack = () => {
    setErrors({});
    setSubmitError(null);
    navigateToStep(Math.max(currentStep - 1, 0), 'backward');
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (currentStep < FORM_STEPS.length - 1) {
      await handleNext();
      return;
    }

    if (turnstileSiteKey && !turnstileToken) {
      const msg = 'Please complete the human verification check before submitting.';
      setSubmitError(msg);
      pushToast('Verification required', msg, 'error');
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const result = await submitRegistration(formData, turnstileToken);
      clearSavedDraft();
      setSubmissionResult(result);
      pushToast(
        'Registration complete',
        'Your details have been saved successfully.',
        'success'
      );
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Network error: unable to submit registration. Please check your connection and try again.';
      setSubmitError(message);
      setTurnstileToken(null);
      setTurnstileReset((prev) => prev + 1);
      pushToast('Submission failed', message, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const activeHeading = STEP_HEADINGS[currentStep];
  const isOptionalStepEmpty =
    (currentStep === 2 && !REQUIRE_PROFILE_PHOTO && !formData.profileImage) ||
    (currentStep === 4 && formData.children.length === 0) ||
    (currentStep === 5 && !hasVisitedYouTube);

  return (
    <div className="page-shell">
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />

      <main className="registration-card" aria-live="polite">
        {isStepLoading && <div className="step-line-loader" aria-hidden="true" />}
        <header className="card-header">
          <div className="brand-lockup">
            <img
              src="/grace-consulate-logo.jpg"
              alt="Grace Consulate Logo"
              className="brand-logo"
            />
            <div className="brand-copy">
              <h1 className="brand-title">Registration Form</h1>
              <p className="brand-subtitle">
                Complete the steps below to register as a member or first-time guest.
              </p>
            </div>
          </div>
        </header>

        <div className="card-divider" />

        {isMounting ? (
          <SkeletonLoader />
        ) : submissionResult ? (
          <div className="card-single-panel">
            <SuccessView result={submissionResult} onReset={resetForm} />
          </div>
        ) : (
          <div className="card-workspace">
            <aside className="workspace-sidebar">
              <Stepper
                currentStep={currentStep}
                highestCompleted={highestCompleted}
                onStepSelect={(index) => {
                  setErrors({});
                  navigateToStep(index, index >= currentStep ? 'forward' : 'backward');
                }}
              />
            </aside>

            <section className="workspace-panel">
              <div key={`header-${currentStep}`} className={`step-transition step-${transitionDirection}`}>
                <div className="step-header">
                  <p className="step-eyebrow">
                    Step {currentStep + 1}/{FORM_STEPS.length}
                  </p>
                  <h2 className="step-heading">{activeHeading.title}</h2>
                  <p className="step-description">{activeHeading.description}</p>
                </div>

                <div className="panel-divider" />
              </div>

              {submitError && <ErrorBanner message={submitError} />}

              <form onSubmit={handleSubmit} noValidate className="step-form">
                <div
                  key={`body-${currentStep}`}
                  ref={scrollContainerRef}
                  onScroll={checkScrollIndicator}
                  className={`step-transition step-${transitionDirection} step-scroll-area`}
                >
                  {currentStep === 0 && (
                    <PersonalInfoStep
                      data={formData}
                      errors={errors}
                      onChange={handleFieldChange}
                    />
                  )}

                  {currentStep === 1 && (
                    <LocationOriginStep
                      data={formData}
                      errors={errors}
                      onChange={handleFieldChange}
                      onCountryChange={handleCountryChange}
                      onStateChange={handleStateChange}
                    />
                  )}

                  {currentStep === 2 && (
                    <PhotoStep
                      profileImage={formData.profileImage}
                      error={errors.profileImage}
                      onChange={(image) => handleFieldChange('profileImage', image)}
                      onImageError={(msg) => pushToast('Photo error', msg, 'error')}
                    />
                  )}

                  {currentStep === 3 && (
                    <ChurchInfoStep
                      data={formData}
                      errors={errors}
                      onChange={handleFieldChange}
                      onAttendanceChange={handleAttendanceChange}
                      onToggleChurchGroup={handleToggleChurchGroup}
                      onToggleDepartmentInterest={handleToggleDepartmentInterest}
                    />
                  )}

                  {currentStep === 4 && (
                    <FamilyStep
                      data={formData}
                      errors={errors}
                      onChange={handleFieldChange}
                    />
                  )}

                  {currentStep === 5 && (
                    <YouTubeStep
                      attendanceType={formData.attendanceType}
                      hasVisitedChannel={hasVisitedYouTube}
                      onVisitChannel={() => setHasVisitedYouTube(true)}
                    />
                  )}

                  {currentStep === 6 && (
                    <>
                      {turnstileSiteKey && (
                        <TurnstileWidget
                          siteKey={turnstileSiteKey}
                          resetSignal={turnstileReset}
                          onVerify={(token) => {
                            setTurnstileToken(token);
                            setSubmitError(null);
                          }}
                          onExpire={() => setTurnstileToken(null)}
                          onError={() => {
                            setTurnstileToken(null);
                            pushToast(
                              'Verification error',
                              'Could not load Cloudflare verification. Please retry.',
                              'error'
                            );
                          }}
                        />
                      )}
                      <ReviewStep
                        data={formData}
                        onEditStep={(stepIndex) =>
                          navigateToStep(
                            stepIndex,
                            stepIndex >= currentStep ? 'forward' : 'backward'
                          )
                        }
                      />
                    </>
                  )}
                </div>

                {canScrollDown && (
                  <button
                    type="button"
                    className="scroll-down-cue"
                    aria-label="Scroll down for more fields"
                    onClick={() =>
                      scrollContainerRef.current?.scrollBy({ top: 180, behavior: 'smooth' })
                    }
                  >
                    <ChevronDown size={16} aria-hidden="true" />
                  </button>
                )}

                <div className="step-actions">
                  {currentStep > 0 ? (
                    <button
                      type="button"
                      className="btn-secondary btn-with-icon"
                      onClick={handleBack}
                      disabled={isSubmitting}
                    >
                      <ArrowLeft size={16} aria-hidden="true" />
                      Previous
                    </button>
                  ) : (
                    <span />
                  )}

                  {currentStep < FORM_STEPS.length - 1 ? (
                    <button
                      type="submit"
                      className="btn-primary btn-with-icon"
                      disabled={isCheckingEmail}
                    >
                      {isCheckingEmail ? (
                        <span className="btn-loading">
                          <span className="spinner" aria-hidden="true" />
                          Verifying email...
                        </span>
                      ) : (
                        <>
                          {isOptionalStepEmpty ? 'Skip & Continue' : 'Next Step'}
                          <ArrowRight size={16} aria-hidden="true" />
                        </>
                      )}
                    </button>
                  ) : (
                    <button
                      type="submit"
                      className="btn-primary btn-submit btn-with-icon"
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? (
                        <span className="btn-loading">
                          <span className="spinner" aria-hidden="true" />
                          Submitting...
                        </span>
                      ) : (
                        <>
                          <Send size={15} aria-hidden="true" />
                          Submit Registration
                        </>
                      )}
                    </button>
                  )}
                </div>
              </form>
            </section>
          </div>
        )}
      </main>

      <footer className="site-footer">
        <p>
          Grace Consulate • 39 Chambley Street, Calabar &nbsp;|&nbsp; Powered by{' '}
          <span className="footer-brand">IC24 Media</span>
        </p>
      </footer>
    </div>
  );
}

export default App;
