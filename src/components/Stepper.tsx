import { Check } from 'lucide-react';
import { FORM_STEPS } from '../data/steps';

interface StepperProps {
  currentStep: number;
  highestCompleted: number;
  onStepSelect: (stepIndex: number) => void;
}

export function Stepper({ currentStep, highestCompleted, onStepSelect }: StepperProps) {
  return (
    <nav className="stepper" aria-label="Registration steps">
      <ol className="stepper-list">
        {FORM_STEPS.map((step, index) => {
          const isActive = index === currentStep;
          const isCompleted = index < currentStep || index <= highestCompleted;
          const isClickable =
            index <= Math.max(currentStep, highestCompleted + 1) && index <= highestCompleted;

          const stateClass = isActive
            ? 'is-active'
            : isCompleted
              ? 'is-completed'
              : 'is-upcoming';

          return (
            <li key={step.id} className={`stepper-item ${stateClass}`}>
              <button
                type="button"
                className="stepper-trigger"
                onClick={() => isClickable && onStepSelect(index)}
                disabled={!isClickable && !isActive}
                aria-current={isActive ? 'step' : undefined}
              >
                <span className="stepper-text">
                  <span className="stepper-title">{step.title}</span>
                </span>
                <span className="stepper-badge">
                  {isCompleted && !isActive ? (
                    <Check size={15} strokeWidth={2.5} aria-hidden="true" />
                  ) : (
                    <span className="stepper-num">{index + 1}</span>
                  )}
                </span>
              </button>
              <span className="stepper-rail-node" aria-hidden="true">
                <span className="stepper-rail-dot" />
              </span>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
