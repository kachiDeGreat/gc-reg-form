export function SkeletonLoader() {
  return (
    <div className="card-workspace skeleton-workspace" aria-busy="true" aria-label="Loading registration form">
      <aside className="workspace-sidebar">
        <div className="skeleton-stepper-list">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div key={idx} className="skeleton-stepper-item">
              <div className="skeleton-stepper-text">
                <span className="skeleton-bar skeleton-w-90" />
              </div>
              <span className="skeleton-circle" />
            </div>
          ))}
        </div>
      </aside>

      <section className="workspace-panel">
        <div className="step-header">
          <span className="skeleton-bar skeleton-eyebrow" />
          <span className="skeleton-bar skeleton-heading" />
          <span className="skeleton-bar skeleton-desc" />
        </div>

        <div className="panel-divider" />

        <div className="step-fields">
          <div className="field-row">
            <div className="field-group">
              <span className="skeleton-bar skeleton-label" />
              <span className="skeleton-bar skeleton-input" />
            </div>
            <div className="field-group">
              <span className="skeleton-bar skeleton-label" />
              <span className="skeleton-bar skeleton-input" />
            </div>
          </div>

          <div className="field-group">
            <span className="skeleton-bar skeleton-label" />
            <span className="skeleton-bar skeleton-input" />
          </div>

          <div className="field-group">
            <span className="skeleton-bar skeleton-label" />
            <span className="skeleton-bar skeleton-input" />
          </div>

          <div className="field-row">
            <div className="field-group">
              <span className="skeleton-bar skeleton-label" />
              <span className="skeleton-bar skeleton-input" />
            </div>
            <div className="field-group">
              <span className="skeleton-bar skeleton-label" />
              <span className="skeleton-bar skeleton-input" />
            </div>
          </div>
        </div>

        <div className="step-actions">
          <span />
          <span className="skeleton-bar skeleton-btn" />
        </div>
      </section>
    </div>
  );
}
