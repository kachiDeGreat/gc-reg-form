import { Plus, Trash2 } from 'lucide-react';
import type { ChildRecord, FormErrors, RegistrationFormData } from '../../types/registration';

interface FamilyStepProps {
  data: RegistrationFormData;
  errors: FormErrors;
  onChange: <K extends keyof RegistrationFormData>(field: K, value: RegistrationFormData[K]) => void;
}

export function FamilyStep({ data, errors, onChange }: FamilyStepProps) {
  const handleAddChild = () => {
    const newChild: ChildRecord = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      fullName: '',
      age: '',
      gender: '',
    };
    onChange('children', [...data.children, newChild]);
  };

  const handleUpdateChild = (
    id: string,
    field: keyof Omit<ChildRecord, 'id'>,
    value: string
  ) => {
    const updated = data.children.map((child) =>
      child.id === id ? { ...child, [field]: value } : child
    );
    onChange('children', updated);
  };

  const handleRemoveChild = (id: string) => {
    onChange(
      'children',
      data.children.filter((child) => child.id !== id)
    );
  };

  return (
    <div className="step-fields">
      <div className="field-group">
        <div className="children-header-row">
          <div>
            <span className="field-label">
              Children <span className="optional-mark">(Optional)</span>
            </span>
            <p className="field-hint">
              Add your children so we can keep accurate Children&apos;s Church records.
            </p>
          </div>
          <span className="children-count-badge">
            Total: {data.children.length}
          </span>
        </div>

        {data.children.map((child, idx) => (
          <div key={child.id} className="child-row-card">
            <div className="child-row-top">
              <span className="child-row-index">Child {idx + 1}</span>
              <button
                type="button"
                className="child-remove-btn"
                onClick={() => handleRemoveChild(child.id)}
                aria-label={`Remove child ${idx + 1}`}
              >
                <Trash2 size={14} aria-hidden="true" />
                Remove
              </button>
            </div>
            <div className="child-fields-grid">
              <input
                type="text"
                placeholder="Child's full name"
                value={child.fullName}
                onChange={(e) => handleUpdateChild(child.id, 'fullName', e.target.value)}
                className="field-input"
                aria-label={`Child ${idx + 1} full name`}
              />
              <input
                type="number"
                min={0}
                max={25}
                placeholder="Age"
                value={child.age}
                onChange={(e) => handleUpdateChild(child.id, 'age', e.target.value)}
                className="field-input"
                aria-label={`Child ${idx + 1} age`}
              />
              <select
                value={child.gender}
                onChange={(e) => handleUpdateChild(child.id, 'gender', e.target.value)}
                className="field-input field-select"
                aria-label={`Child ${idx + 1} gender`}
              >
                <option value="">Gender</option>
                <option value="Boy">Boy</option>
                <option value="Girl">Girl</option>
              </select>
            </div>
          </div>
        ))}

        <button type="button" className="add-child-btn" onClick={handleAddChild}>
          <Plus size={15} aria-hidden="true" />
          Add Child
        </button>

        <div className="field-msg-slot">
          {errors.children && <p className="field-error">{errors.children}</p>}
        </div>
      </div>
    </div>
  );
}
