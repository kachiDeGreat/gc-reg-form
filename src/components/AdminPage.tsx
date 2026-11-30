import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  type User,
} from 'firebase/auth';
import {
  Download,
  LogOut,
  Pencil,
  RefreshCw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  CHURCH_DEPARTMENTS,
  CHURCH_GROUPS,
  CHURCH_TRIBES,
  NO_TRIBE_VALUE,
} from '../data/departments';
import { auth } from '../lib/firebase';
import {
  deleteRegistration,
  fetchRegistrationById,
  fetchRegistrations,
  updateRegistration,
} from '../services/registrationService';
import type { StoredRegistration } from '../types/registration';
import { ToastContainer, type ToastItem, type ToastVariant } from './Toast';

type FilterTab = 'all' | 'member' | 'first-timer';

function formatDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function isCurrentMonth(iso: string): boolean {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return false;
  const now = new Date();
  return (
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth()
  );
}

function escapeCsv(value: string | number | boolean | null | undefined): string {
  const str = value == null ? '' : String(value);
  return `"${str.replace(/"/g, '""')}"`;
}

export function AdminPage() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [records, setRecords] = useState<StoredRegistration[]>([]);
  const [loadingRecords, setLoadingRecords] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<FilterTab>('all');

  const [detailOpen, setDetailOpen] = useState(false);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<StoredRegistration | null>(null);

  const [editingRecord, setEditingRecord] = useState<StoredRegistration | null>(null);
  const [savingEdit, setSavingEdit] = useState(false);
  const [deletingRecord, setDeletingRecord] = useState<StoredRegistration | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const pushToast = useCallback(
    (title: string, message: string, variant: ToastVariant = 'info') => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev.slice(-2), { id, title, message, variant }]);
      window.setTimeout(() => dismissToast(id), 4200);
    },
    [dismissToast]
  );

  const loadRecords = useCallback(async () => {
    setLoadingRecords(true);
    setFetchError(null);
    try {
      const list = await fetchRegistrations();
      setRecords(list);
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Unable to load registrations from Firestore.';
      setFetchError(msg);
      pushToast('Load failed', msg, 'error');
    } finally {
      setLoadingRecords(false);
    }
  }, [pushToast]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
      if (currentUser) {
        void loadRecords();
      } else {
        setRecords([]);
      }
    });
    return () => unsub();
  }, [loadRecords]);

  const handleOpenDetail = async (record: StoredRegistration) => {
    setDetailOpen(true);
    setLoadingDetail(true);
    setSelectedRecord(null);
    try {
      const fresh = await fetchRegistrationById(record.id);
      setSelectedRecord(fresh ?? record);
    } catch {
      setSelectedRecord(record);
    } finally {
      setLoadingDetail(false);
    }
  };

  const handleLogin = async (event: FormEvent) => {
    event.preventDefault();
    setAuthError(null);
    setAuthLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
      pushToast('Signed in', 'Welcome to the Grace Consulate Admin Portal.', 'success');
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message.replace('Firebase: ', '')
          : 'Invalid email or password.';
      setAuthError(msg);
      pushToast('Sign-in failed', msg, 'error');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    pushToast('Signed out', 'You have been logged out.', 'info');
  };

  const insights = useMemo(() => {
    let thisMonth = 0;
    let members = 0;
    let firstTimers = 0;
    let totalChildren = 0;

    for (const rec of records) {
      if (isCurrentMonth(rec.metadata?.submittedAt)) thisMonth += 1;
      if (rec.churchInfo.attendanceType === 'member') members += 1;
      else firstTimers += 1;
      totalChildren += rec.familyInfo?.totalChildrenCount ?? 0;
    }

    return {
      total: records.length,
      thisMonth,
      members,
      firstTimers,
      totalChildren,
    };
  }, [records]);

  const filteredRecords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return records.filter((rec) => {
      if (activeTab === 'member' && rec.churchInfo.attendanceType !== 'member') return false;
      if (activeTab === 'first-timer' && rec.churchInfo.attendanceType !== 'first-timer')
        return false;

      if (!q) return true;
      const fullName = `${rec.personalInfo.firstName} ${rec.personalInfo.lastName}`.toLowerCase();
      return (
        fullName.includes(q) ||
        rec.personalInfo.email.toLowerCase().includes(q) ||
        rec.personalInfo.phone.fullNumber.toLowerCase().includes(q) ||
        rec.addressAndOrigin.state.toLowerCase().includes(q) ||
        rec.addressAndOrigin.lga.toLowerCase().includes(q) ||
        rec.churchInfo.churchGroup.toLowerCase().includes(q) ||
        rec.churchInfo.tribe.toLowerCase().includes(q)
      );
    });
  }, [records, searchQuery, activeTab]);

  const handleExportCsv = () => {
    const headers = [
      'First Name',
      'Last Name',
      'Email',
      'Phone',
      'Gender',
      'DOB',
      'Address',
      'City',
      'Country',
      'State of Origin',
      'LGA of Origin',
      'Status',
      'Church Group',
      'Tribe',
      'Worker',
      'Department',
      'Total Children',
      'Photo URL',
      'Submitted At',
    ];

    const rows = filteredRecords.map((r) => [
      escapeCsv(r.personalInfo.firstName),
      escapeCsv(r.personalInfo.lastName),
      escapeCsv(r.personalInfo.email),
      escapeCsv(r.personalInfo.phone.fullNumber),
      escapeCsv(r.personalInfo.gender),
      escapeCsv(r.personalInfo.dateOfBirth),
      escapeCsv(r.addressAndOrigin.streetAddress),
      escapeCsv(r.addressAndOrigin.city),
      escapeCsv(r.addressAndOrigin.countryName),
      escapeCsv(r.addressAndOrigin.state),
      escapeCsv(r.addressAndOrigin.lga),
      escapeCsv(r.churchInfo.attendanceType),
      escapeCsv(r.churchInfo.churchGroup),
      escapeCsv(r.churchInfo.tribe),
      escapeCsv(r.churchInfo.isWorker ? 'Yes' : 'No'),
      escapeCsv(r.churchInfo.workerDepartment),
      escapeCsv(r.familyInfo?.totalChildrenCount ?? 0),
      escapeCsv(r.personalInfo.profileImage?.photoUrl ?? ''),
      escapeCsv(r.metadata?.submittedAt),
    ]);

    const csvContent = [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `grace-consulate-registrations-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleSaveEdit = async (event: FormEvent) => {
    event.preventDefault();
    if (!editingRecord) return;
    setSavingEdit(true);
    try {
      const { id, ...payload } = editingRecord;
      await updateRegistration(id, payload);
      setRecords((prev) => prev.map((item) => (item.id === id ? editingRecord : item)));
      if (selectedRecord?.id === id) {
        setSelectedRecord(editingRecord);
      }
      setEditingRecord(null);
      pushToast('Updated', 'Registration record updated in Firestore.', 'success');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to update record.';
      pushToast('Update failed', msg, 'error');
    } finally {
      setSavingEdit(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingRecord) return;
    setIsDeleting(true);
    try {
      await deleteRegistration(deletingRecord.id);
      setRecords((prev) => prev.filter((item) => item.id !== deletingRecord.id));
      if (selectedRecord?.id === deletingRecord.id) {
        setDetailOpen(false);
        setSelectedRecord(null);
      }
      setDeletingRecord(null);
      pushToast('Deleted', 'Registration record removed.', 'info');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to delete record.';
      pushToast('Delete failed', msg, 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  if (!authReady) {
    return (
      <div className="admin-shell">
        <main className="admin-login-card" aria-busy="true" aria-label="Loading admin portal">
          <div className="brand-lockup">
            <span className="skeleton-bar admin-skeleton-logo" />
            <div style={{ flex: 1 }}>
              <span className="skeleton-bar" style={{ width: '130px', height: '18px', marginBottom: '6px' }} />
              <span className="skeleton-bar" style={{ width: '210px', height: '12px' }} />
            </div>
          </div>
          <div className="panel-divider" />
          <div className="step-fields">
            <div className="field-group">
              <span className="skeleton-bar skeleton-label" />
              <span className="skeleton-bar skeleton-input" />
            </div>
            <div className="field-group">
              <span className="skeleton-bar skeleton-label" />
              <span className="skeleton-bar skeleton-input" />
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="admin-shell">
        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
        <main className="admin-login-card">
          <div className="brand-lockup">
            <img
              src="/grace-consulate-logo.jpg"
              alt="Grace Consulate Logo"
              className="brand-logo"
            />
            <div>
              <h1 className="brand-title">Admin Portal</h1>
              <p className="brand-subtitle">Sign in with your Grace Consulate admin email</p>
            </div>
          </div>

          <div className="panel-divider" />

          <form onSubmit={handleLogin} className="step-fields">
            <div className="field-group">
              <label htmlFor="adminEmail" className="field-label">
                Admin Email
              </label>
              <input
                id="adminEmail"
                type="email"
                required
                autoComplete="email"
                placeholder="graceconsulatechurch@gmail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="field-input"
              />
            </div>

            <div className="field-group">
              <label htmlFor="adminPassword" className="field-label">
                Password
              </label>
              <input
                id="adminPassword"
                type="password"
                required
                autoComplete="current-password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="field-input"
              />
            </div>

            {authError && <p className="field-error">{authError}</p>}

            <div className="admin-login-actions">
              <a href="/" className="btn-secondary btn-with-icon" style={{ textDecoration: 'none' }}>
                Back to Form
              </a>
              <button
                type="submit"
                className="btn-primary btn-submit btn-with-icon"
                disabled={authLoading}
              >
                {authLoading ? (
                  <span className="btn-loading">
                    <span className="spinner" aria-hidden="true" />
                    Signing in...
                  </span>
                ) : (
                  'Sign In'
                )}
              </button>
            </div>
          </form>
        </main>
      </div>
    );
  }

  return (
    <div className="admin-shell admin-dashboard-shell">
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />

      <div className="admin-container">
        <header className="admin-header">
          <div className="brand-lockup">
            <img
              src="/grace-consulate-logo.jpg"
              alt="Grace Consulate Logo"
              className="brand-logo"
            />
            <div>
              <h1 className="brand-title">Registration Admin</h1>
              <p className="brand-subtitle">{user.email}</p>
            </div>
          </div>

          <div className="admin-header-actions">
            <button
              type="button"
              className="btn-secondary btn-with-icon"
              onClick={() => void loadRecords()}
              disabled={loadingRecords}
            >
              <RefreshCw size={14} className={loadingRecords ? 'spin-icon' : ''} aria-hidden="true" />
              Refresh
            </button>
            <button
              type="button"
              className="btn-secondary btn-with-icon"
              onClick={handleExportCsv}
              disabled={filteredRecords.length === 0}
            >
              <Download size={14} aria-hidden="true" />
              Export CSV
            </button>
            <a href="/" className="btn-secondary btn-with-icon" style={{ textDecoration: 'none' }}>
              Form
            </a>
            <button
              type="button"
              className="btn-secondary btn-with-icon"
              onClick={() => void handleSignOut()}
            >
              <LogOut size={14} aria-hidden="true" />
              Sign Out
            </button>
          </div>
        </header>

        {/* Insights Strip */}
        <section className="admin-insights-grid" aria-label="Registration insights" aria-busy={loadingRecords}>
          {loadingRecords ? (
            Array.from({ length: 5 }).map((_, idx) => (
              <div key={idx} className="insight-card">
                <span className="skeleton-bar admin-skeleton-insight-label" />
                <span className="skeleton-bar admin-skeleton-insight-value" />
              </div>
            ))
          ) : (
            <>
              <div className="insight-card">
                <span className="insight-label">Total Registered</span>
                <strong className="insight-value">{insights.total}</strong>
              </div>
              <div className="insight-card">
                <span className="insight-label">This Month</span>
                <strong className="insight-value is-gold">{insights.thisMonth}</strong>
              </div>
              <div className="insight-card">
                <span className="insight-label">Members</span>
                <strong className="insight-value">{insights.members}</strong>
              </div>
              <div className="insight-card">
                <span className="insight-label">First Timers</span>
                <strong className="insight-value">{insights.firstTimers}</strong>
              </div>
              <div className="insight-card">
                <span className="insight-label">Total Children</span>
                <strong className="insight-value">{insights.totalChildren}</strong>
              </div>
            </>
          )}
        </section>

        {/* Search & Filter Controls */}
        <section className="admin-toolbar">
          <div className="admin-search-wrap">
            <Search size={16} className="admin-search-icon" aria-hidden="true" />
            <input
              type="search"
              placeholder="Search by name, email, phone, state, LGA, group, or tribe..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="field-input admin-search-input"
            />
          </div>

          <div className="admin-filter-tabs" role="tablist">
            {(
              [
                ['all', 'All'],
                ['member', 'Members'],
                ['first-timer', 'First Timers'],
              ] as Array<[FilterTab, string]>
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={activeTab === key}
                onClick={() => setActiveTab(key)}
                className={`admin-tab-btn ${activeTab === key ? 'is-active' : ''}`}
              >
                {label}
              </button>
            ))}
          </div>
        </section>

        {/* Records Table */}
        <section className="admin-records-panel" aria-label="Registered people">
          {fetchError ? (
            <div className="admin-empty-state">
              <p className="field-error">{fetchError}</p>
              <button type="button" className="btn-secondary" onClick={() => void loadRecords()}>
                Try Again
              </button>
            </div>
          ) : loadingRecords ? (
            <div className="admin-table-wrap" aria-busy="true" aria-label="Loading registrations">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Person</th>
                    <th>Contact</th>
                    <th>Status &amp; Group</th>
                    <th>Origin</th>
                    <th>Children</th>
                    <th>Date</th>
                    <th aria-label="Actions" />
                  </tr>
                </thead>
                <tbody>
                  {Array.from({ length: 5 }).map((_, idx) => (
                    <tr key={idx}>
                      <td>
                        <div className="admin-person-cell">
                          <span className="skeleton-circle admin-skeleton-avatar" />
                          <div className="admin-cell-stack">
                            <span className="skeleton-bar admin-skeleton-cell-lg" />
                            <span className="skeleton-bar admin-skeleton-cell-sm" />
                          </div>
                        </div>
                      </td>
                      <td>
                        <div className="admin-cell-stack">
                          <span className="skeleton-bar admin-skeleton-cell-lg" />
                          <span className="skeleton-bar admin-skeleton-cell-md" />
                        </div>
                      </td>
                      <td>
                        <div className="admin-cell-stack">
                          <span className="skeleton-bar admin-skeleton-cell-sm" />
                          <span className="skeleton-bar admin-skeleton-cell-md" />
                        </div>
                      </td>
                      <td>
                        <div className="admin-cell-stack">
                          <span className="skeleton-bar admin-skeleton-cell-md" />
                          <span className="skeleton-bar admin-skeleton-cell-lg" />
                        </div>
                      </td>
                      <td>
                        <span className="skeleton-bar admin-skeleton-cell-xs" />
                      </td>
                      <td>
                        <span className="skeleton-bar admin-skeleton-cell-md" />
                      </td>
                      <td>
                        <div className="admin-row-actions">
                          <span className="skeleton-bar admin-skeleton-icon" />
                          <span className="skeleton-bar admin-skeleton-icon" />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : filteredRecords.length === 0 ? (
            <div className="admin-empty-state">
              <p>No matching registrations found.</p>
            </div>
          ) : (
            <>
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Person</th>
                    <th>Contact</th>
                    <th>Status &amp; Group</th>
                    <th>Origin</th>
                    <th>Children</th>
                    <th>Date</th>
                    <th aria-label="Actions" />
                  </tr>
                </thead>
                <tbody>
                  {filteredRecords.map((rec) => {
                    const initials =
                      `${rec.personalInfo.firstName[0] ?? ''}${rec.personalInfo.lastName[0] ?? ''}`.toUpperCase();
                    return (
                      <tr
                        key={rec.id}
                        className="admin-table-row-clickable"
                        onClick={() => void handleOpenDetail(rec)}
                      >
                        <td>
                          <div className="admin-person-cell">
                            {rec.personalInfo.profileImage?.photoUrl ? (
                              <img
                                src={rec.personalInfo.profileImage.photoUrl}
                                alt={rec.personalInfo.firstName}
                                className="admin-avatar"
                              />
                            ) : (
                              <span className="admin-avatar-fallback">{initials}</span>
                            )}
                            <div>
                              <strong className="admin-person-name">
                                {rec.personalInfo.firstName} {rec.personalInfo.lastName}
                              </strong>
                              <span className="admin-person-sub">{rec.personalInfo.gender}</span>
                            </div>
                          </div>
                        </td>
                        <td>
                          <div className="admin-cell-stack">
                            <span>{rec.personalInfo.email}</span>
                            <span className="admin-cell-muted">
                              {rec.personalInfo.phone.fullNumber}
                            </span>
                          </div>
                        </td>
                        <td>
                          <div className="admin-cell-stack">
                            <span
                              className={`admin-badge ${rec.churchInfo.attendanceType === 'member' ? 'is-member' : 'is-guest'}`}
                            >
                              {rec.churchInfo.attendanceType === 'member'
                                ? 'Member'
                                : 'First Timer'}
                            </span>
                            <span className="admin-cell-muted">
                              {rec.churchInfo.churchGroup}
                              {rec.churchInfo.attendanceType === 'member' &&
                              rec.churchInfo.tribe !== NO_TRIBE_VALUE
                                ? ` • ${rec.churchInfo.tribe}`
                                : ''}
                            </span>
                          </div>
                        </td>
                        <td>
                          <div className="admin-cell-stack">
                            <span>{rec.addressAndOrigin.state}</span>
                            <span className="admin-cell-muted">
                              {rec.addressAndOrigin.lga}, {rec.addressAndOrigin.countryName}
                            </span>
                          </div>
                        </td>
                        <td>{rec.familyInfo?.totalChildrenCount ?? 0}</td>
                        <td className="admin-cell-muted">
                          {formatDate(rec.metadata?.submittedAt)}
                        </td>
                        <td>
                          <div
                            className="admin-row-actions"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <button
                              type="button"
                              className="admin-icon-btn"
                              onClick={() => setEditingRecord(structuredClone(rec))}
                              aria-label={`Edit ${rec.personalInfo.firstName}`}
                            >
                              <Pencil size={15} aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              className="admin-icon-btn is-danger"
                              onClick={() => setDeletingRecord(rec)}
                              aria-label={`Delete ${rec.personalInfo.firstName}`}
                            >
                              <Trash2 size={15} aria-hidden="true" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className="admin-mobile-list">
              {filteredRecords.map((rec) => {
                const initials =
                  `${rec.personalInfo.firstName[0] ?? ''}${rec.personalInfo.lastName[0] ?? ''}`.toUpperCase();
                return (
                  <div
                    key={rec.id}
                    className="admin-mobile-row"
                    onClick={() => void handleOpenDetail(rec)}
                  >
                    <div className="admin-person-cell" style={{ minWidth: 0, flex: 1 }}>
                      {rec.personalInfo.profileImage?.photoUrl ? (
                        <img
                          src={rec.personalInfo.profileImage.photoUrl}
                          alt={rec.personalInfo.firstName}
                          className="admin-avatar"
                        />
                      ) : (
                        <span className="admin-avatar-fallback">{initials}</span>
                      )}
                      <div className="admin-mobile-info">
                        <div className="admin-mobile-name-row">
                          <strong className="admin-person-name">
                            {rec.personalInfo.firstName} {rec.personalInfo.lastName}
                          </strong>
                          <span
                            className={`admin-badge ${rec.churchInfo.attendanceType === 'member' ? 'is-member' : 'is-guest'}`}
                          >
                            {rec.churchInfo.attendanceType === 'member'
                              ? 'Member'
                              : 'First Timer'}
                          </span>
                        </div>
                        <span className="admin-cell-muted admin-mobile-sub">
                          {rec.churchInfo.churchGroup} • {formatDate(rec.metadata?.submittedAt)}
                        </span>
                      </div>
                    </div>

                    <div
                      className="admin-row-actions"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        className="admin-icon-btn"
                        onClick={() => setEditingRecord(structuredClone(rec))}
                        aria-label={`Edit ${rec.personalInfo.firstName}`}
                      >
                        <Pencil size={14} aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        className="admin-icon-btn is-danger"
                        onClick={() => setDeletingRecord(rec)}
                        aria-label={`Delete ${rec.personalInfo.firstName}`}
                      >
                        <Trash2 size={14} aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
            </>
          )}
        </section>
      </div>

      {/* Member Detail Modal (with Skeleton Loader) */}
      {detailOpen && (
        <div
          className="admin-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Member full details"
          onClick={() => setDetailOpen(false)}
        >
          <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
            <header className="admin-modal-header">
              <h2>Registration Details</h2>
              <button
                type="button"
                className="toast-close"
                onClick={() => setDetailOpen(false)}
                aria-label="Close modal"
              >
                <X size={18} />
              </button>
            </header>

            {loadingDetail || !selectedRecord ? (
              <div className="detail-skeleton-body" aria-busy="true" aria-label="Loading member details">
                <div className="admin-person-cell">
                  <span className="skeleton-circle" style={{ width: '56px', height: '56px' }} />
                  <div className="admin-cell-stack" style={{ flex: 1 }}>
                    <span className="skeleton-bar" style={{ width: '160px', height: '16px' }} />
                    <span className="skeleton-bar" style={{ width: '90px', height: '12px' }} />
                  </div>
                </div>
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="review-card">
                    <span className="skeleton-bar" style={{ width: '120px', height: '12px', marginBottom: '10px' }} />
                    <span className="skeleton-bar" style={{ width: '100%', height: '11px', marginBottom: '6px' }} />
                    <span className="skeleton-bar" style={{ width: '80%', height: '11px' }} />
                  </div>
                ))}
              </div>
            ) : (
              <div className="detail-modal-content">
                <div className="detail-hero">
                  {selectedRecord.personalInfo.profileImage?.photoUrl ? (
                    <img
                      src={selectedRecord.personalInfo.profileImage.photoUrl}
                      alt={selectedRecord.personalInfo.firstName}
                      className="detail-avatar"
                    />
                  ) : (
                    <span className="detail-avatar-fallback">
                      {`${selectedRecord.personalInfo.firstName[0] ?? ''}${selectedRecord.personalInfo.lastName[0] ?? ''}`.toUpperCase()}
                    </span>
                  )}
                  <div>
                    <h3 className="detail-name">
                      {selectedRecord.personalInfo.firstName} {selectedRecord.personalInfo.lastName}
                    </h3>
                    <span
                      className={`admin-badge ${selectedRecord.churchInfo.attendanceType === 'member' ? 'is-member' : 'is-guest'}`}
                    >
                      {selectedRecord.churchInfo.attendanceType === 'member'
                        ? 'Church Member'
                        : 'First Timer'}
                    </span>
                  </div>
                </div>

                <div className="review-grid">
                  <section className="review-card">
                    <header className="review-card-header">
                      <h3>Personal Information</h3>
                    </header>
                    <dl className="review-dl">
                      <div className="review-row">
                        <dt>Email</dt>
                        <dd>{selectedRecord.personalInfo.email}</dd>
                      </div>
                      <div className="review-row">
                        <dt>Phone</dt>
                        <dd>{selectedRecord.personalInfo.phone.fullNumber}</dd>
                      </div>
                      <div className="review-row">
                        <dt>Gender</dt>
                        <dd>{selectedRecord.personalInfo.gender}</dd>
                      </div>
                      {selectedRecord.personalInfo.dateOfBirth && (
                        <div className="review-row">
                          <dt>Date of Birth</dt>
                          <dd>{selectedRecord.personalInfo.dateOfBirth}</dd>
                        </div>
                      )}
                    </dl>
                  </section>

                  <section className="review-card">
                    <header className="review-card-header">
                      <h3>Current Residence &amp; Place of Origin</h3>
                    </header>
                    <dl className="review-dl">
                      <div className="review-row">
                        <dt>Current Address</dt>
                        <dd>{selectedRecord.addressAndOrigin.streetAddress}</dd>
                      </div>
                      {selectedRecord.addressAndOrigin.city && (
                        <div className="review-row">
                          <dt>Current City</dt>
                          <dd>{selectedRecord.addressAndOrigin.city}</dd>
                        </div>
                      )}
                      <div className="review-row">
                        <dt>Country of Origin</dt>
                        <dd>{selectedRecord.addressAndOrigin.countryName}</dd>
                      </div>
                      <div className="review-row">
                        <dt>State of Origin</dt>
                        <dd>{selectedRecord.addressAndOrigin.state}</dd>
                      </div>
                      <div className="review-row">
                        <dt>LGA of Origin</dt>
                        <dd>{selectedRecord.addressAndOrigin.lga}</dd>
                      </div>
                    </dl>
                  </section>

                  <section className="review-card">
                    <header className="review-card-header">
                      <h3>Church &amp; Tribe</h3>
                    </header>
                    <dl className="review-dl">
                      <div className="review-row">
                        <dt>Church Group</dt>
                        <dd>{selectedRecord.churchInfo.churchGroup}</dd>
                      </div>
                      {selectedRecord.churchInfo.attendanceType === 'member' && (
                        <>
                          <div className="review-row">
                            <dt>Tribe</dt>
                            <dd>{selectedRecord.churchInfo.tribe}</dd>
                          </div>
                          <div className="review-row">
                            <dt>Church Worker</dt>
                            <dd>{selectedRecord.churchInfo.isWorker ? 'Yes' : 'No'}</dd>
                          </div>
                          {selectedRecord.churchInfo.workerDepartment && (
                            <div className="review-row">
                              <dt>Department</dt>
                              <dd>{selectedRecord.churchInfo.workerDepartment}</dd>
                            </div>
                          )}
                          {!selectedRecord.churchInfo.isWorker &&
                            selectedRecord.churchInfo.interestedDepartments?.length > 0 && (
                              <div className="review-row">
                                <dt>Interested Depts</dt>
                                <dd>
                                  {selectedRecord.churchInfo.interestedDepartments.join(', ')}
                                </dd>
                              </div>
                            )}
                        </>
                      )}
                      {selectedRecord.churchInfo.attendanceType === 'first-timer' && (
                        <>
                          {selectedRecord.churchInfo.interestedDepartments.length > 0 && (
                            <div className="review-row">
                              <dt>Interested Depts</dt>
                              <dd>{selectedRecord.churchInfo.interestedDepartments.join(', ')}</dd>
                            </div>
                          )}
                          {selectedRecord.churchInfo.howDidYouHear && (
                            <div className="review-row">
                              <dt>Heard Via</dt>
                              <dd>{selectedRecord.churchInfo.howDidYouHear}</dd>
                            </div>
                          )}
                        </>
                      )}
                      {selectedRecord.churchInfo.prayerRequest && (
                        <div className="review-row">
                          <dt>Prayer / Note</dt>
                          <dd>{selectedRecord.churchInfo.prayerRequest}</dd>
                        </div>
                      )}
                    </dl>
                  </section>

                  <section className="review-card">
                    <header className="review-card-header">
                      <h3>Children</h3>
                    </header>
                    <dl className="review-dl">
                      <div className="review-row">
                        <dt>Total Children</dt>
                        <dd>{selectedRecord.familyInfo?.totalChildrenCount ?? 0}</dd>
                      </div>
                      {(selectedRecord.familyInfo?.children ?? []).map((child, i) => (
                        <div key={i} className="review-row">
                          <dt>Child {i + 1}</dt>
                          <dd>{`${child.fullName} (${child.gender}, ${child.age} yrs)`}</dd>
                        </div>
                      ))}
                    </dl>
                  </section>
                </div>

                <div className="admin-modal-actions">
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => {
                      setDetailOpen(false);
                      setEditingRecord(structuredClone(selectedRecord));
                    }}
                  >
                    Edit Record
                  </button>
                  <button
                    type="button"
                    className="btn-danger-solid"
                    onClick={() => {
                      setDetailOpen(false);
                      setDeletingRecord(selectedRecord);
                    }}
                  >
                    Delete
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editingRecord && (
        <div className="admin-modal-backdrop" role="dialog" aria-modal="true" aria-label="Edit registration">
          <div className="admin-modal">
            <header className="admin-modal-header">
              <h2>
                Edit {editingRecord.personalInfo.firstName} {editingRecord.personalInfo.lastName}
              </h2>
              <button
                type="button"
                className="toast-close"
                onClick={() => setEditingRecord(null)}
                aria-label="Close modal"
              >
                <X size={18} />
              </button>
            </header>

            <form onSubmit={handleSaveEdit} className="admin-modal-body">
              <div className="field-row">
                <div className="field-group">
                  <label className="field-label">First Name</label>
                  <input
                    type="text"
                    required
                    value={editingRecord.personalInfo.firstName}
                    onChange={(e) =>
                      setEditingRecord({
                        ...editingRecord,
                        personalInfo: {
                          ...editingRecord.personalInfo,
                          firstName: e.target.value,
                        },
                      })
                    }
                    className="field-input"
                  />
                </div>
                <div className="field-group">
                  <label className="field-label">Last Name</label>
                  <input
                    type="text"
                    required
                    value={editingRecord.personalInfo.lastName}
                    onChange={(e) =>
                      setEditingRecord({
                        ...editingRecord,
                        personalInfo: {
                          ...editingRecord.personalInfo,
                          lastName: e.target.value,
                        },
                      })
                    }
                    className="field-input"
                  />
                </div>
              </div>

              <div className="field-row">
                <div className="field-group">
                  <label className="field-label">Email</label>
                  <input
                    type="email"
                    required
                    value={editingRecord.personalInfo.email}
                    onChange={(e) =>
                      setEditingRecord({
                        ...editingRecord,
                        personalInfo: {
                          ...editingRecord.personalInfo,
                          email: e.target.value,
                        },
                      })
                    }
                    className="field-input"
                  />
                </div>
                <div className="field-group">
                  <label className="field-label">Phone</label>
                  <input
                    type="text"
                    required
                    value={editingRecord.personalInfo.phone.fullNumber}
                    onChange={(e) =>
                      setEditingRecord({
                        ...editingRecord,
                        personalInfo: {
                          ...editingRecord.personalInfo,
                          phone: {
                            ...editingRecord.personalInfo.phone,
                            fullNumber: e.target.value,
                          },
                        },
                      })
                    }
                    className="field-input"
                  />
                </div>
              </div>

              <div className="field-group">
                <label className="field-label">Date of Birth (leave blank to clear)</label>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <input
                    type="date"
                    value={editingRecord.personalInfo.dateOfBirth}
                    onChange={(e) =>
                      setEditingRecord({
                        ...editingRecord,
                        personalInfo: {
                          ...editingRecord.personalInfo,
                          dateOfBirth: e.target.value,
                        },
                      })
                    }
                    className="field-input field-date-input"
                  />
                  {editingRecord.personalInfo.dateOfBirth && (
                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={() =>
                        setEditingRecord({
                          ...editingRecord,
                          personalInfo: {
                            ...editingRecord.personalInfo,
                            dateOfBirth: '',
                          },
                        })
                      }
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>

              <div className="field-row">
                <div className="field-group">
                  <label className="field-label">Current Address</label>
                  <input
                    type="text"
                    value={editingRecord.addressAndOrigin.streetAddress}
                    onChange={(e) =>
                      setEditingRecord({
                        ...editingRecord,
                        addressAndOrigin: {
                          ...editingRecord.addressAndOrigin,
                          streetAddress: e.target.value,
                        },
                      })
                    }
                    className="field-input"
                  />
                </div>
                <div className="field-group">
                  <label className="field-label">State of Origin</label>
                  <input
                    type="text"
                    value={editingRecord.addressAndOrigin.state}
                    onChange={(e) =>
                      setEditingRecord({
                        ...editingRecord,
                        addressAndOrigin: {
                          ...editingRecord.addressAndOrigin,
                          state: e.target.value,
                        },
                      })
                    }
                    className="field-input"
                  />
                </div>
              </div>

              <div className="field-row">
                <div className="field-group">
                  <span className="field-label">Church Group</span>
                  <div className="pill-grid">
                    {CHURCH_GROUPS.map((g) => {
                      const currentGroups =
                        editingRecord.churchInfo.churchGroups ??
                        editingRecord.churchInfo.churchGroup
                          .split(',')
                          .map((s) => s.trim())
                          .filter(Boolean);
                      const selected = currentGroups.includes(g);
                      return (
                        <button
                          key={g}
                          type="button"
                          aria-pressed={selected}
                          onClick={() => {
                            let nextGroups: string[];
                            if (g === 'None') {
                              nextGroups = selected ? [] : ['None'];
                            } else {
                              const withoutNone = currentGroups.filter((item) => item !== 'None');
                              nextGroups = withoutNone.includes(g)
                                ? withoutNone.filter((item) => item !== g)
                                : [...withoutNone, g];
                            }
                            setEditingRecord({
                              ...editingRecord,
                              churchInfo: {
                                ...editingRecord.churchInfo,
                                churchGroups: nextGroups,
                                churchGroup: nextGroups.join(', ') || 'None',
                              },
                            });
                          }}
                          className={`segment-btn ${selected ? 'is-selected' : ''}`}
                        >
                          {g}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="field-group">
                  <label className="field-label">Tribe</label>
                  <select
                    value={editingRecord.churchInfo.tribe}
                    onChange={(e) =>
                      setEditingRecord({
                        ...editingRecord,
                        churchInfo: {
                          ...editingRecord.churchInfo,
                          tribe: e.target.value,
                        },
                      })
                    }
                    className="field-input field-select"
                  >
                    <option value="Not Assigned">Not Assigned</option>
                    {CHURCH_TRIBES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                    <option value={NO_TRIBE_VALUE}>{NO_TRIBE_VALUE}</option>
                  </select>
                </div>
              </div>

              <div className="field-group">
                <label className="field-label">Worker Department</label>
                <select
                  value={editingRecord.churchInfo.workerDepartment ?? ''}
                  onChange={(e) =>
                    setEditingRecord({
                      ...editingRecord,
                      churchInfo: {
                        ...editingRecord.churchInfo,
                        isWorker: Boolean(e.target.value),
                        workerDepartment: e.target.value || null,
                      },
                    })
                  }
                  className="field-input field-select"
                >
                  <option value="">None</option>
                  {CHURCH_DEPARTMENTS.map((d) => (
                    <option key={d.id} value={d.name}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="admin-modal-actions">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setEditingRecord(null)}
                  disabled={savingEdit}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-primary btn-submit"
                  disabled={savingEdit}
                >
                  {savingEdit ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletingRecord && (
        <div className="admin-modal-backdrop" role="dialog" aria-modal="true" aria-label="Confirm delete">
          <div className="admin-modal admin-confirm-modal">
            <header className="admin-modal-header">
              <h2>Delete Registration</h2>
              <button
                type="button"
                className="toast-close"
                onClick={() => setDeletingRecord(null)}
                aria-label="Close modal"
              >
                <X size={18} />
              </button>
            </header>
            <p className="step-description">
              Are you sure you want to delete{' '}
              <strong>
                {deletingRecord.personalInfo.firstName} {deletingRecord.personalInfo.lastName}
              </strong>
              ? This action cannot be undone.
            </p>
            <div className="admin-modal-actions">
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setDeletingRecord(null)}
                disabled={isDeleting}
              >
                Cancel
              </button>
              <button
                type="button"
                className="btn-danger-solid"
                onClick={() => void handleConfirmDelete()}
                disabled={isDeleting}
              >
                {isDeleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
