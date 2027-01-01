import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  AlertCircle,
  ArrowLeft,
  CalendarClock,
  ExternalLink,
  MapPin,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react';
import { applicationsApi } from '../api/applications';
import { interviewsApi } from '../api/interviews';
import StatusBadge from '../components/common/StatusBadge';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ConfirmModal from '../components/common/ConfirmModal';
import InterviewModal from '../components/interviews/InterviewModal';
import {
  formatDate,
  formatDateTime,
  formatSalary,
  getApiError,
} from '../utils/formatters';

export default function ApplicationDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [application, setApplication] = useState(null);
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);

  const [deleteAppOpen, setDeleteAppOpen] = useState(false);
  const [deletingApp, setDeletingApp] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingInterview, setEditingInterview] = useState(null);
  const [savingInterview, setSavingInterview] = useState(false);
  const [deleteInterviewTarget, setDeleteInterviewTarget] = useState(null);

  const loadData = useCallback(async () => {
    try {
      const [appData, ivData] = await Promise.all([
        applicationsApi.getById(id),
        interviewsApi.list({ application_id: id }),
      ]);
      setApplication(appData);
      setInterviews(ivData);
    } catch (err) {
      toast.error(getApiError(err, 'Application not found.'));
      navigate('/applications');
    } finally {
      setLoading(false);
    }
  }, [id, navigate]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleDeleteApp = async () => {
    setDeletingApp(true);
    try {
      await applicationsApi.remove(id);
      toast.success('Application deleted.');
      navigate('/applications');
    } catch (err) {
      toast.error(getApiError(err, 'Failed to delete application.'));
    } finally {
      setDeletingApp(false);
    }
  };

  const handleSaveInterview = async (payload) => {
    setSavingInterview(true);
    try {
      if (editingInterview) {
        await interviewsApi.update(editingInterview.id, payload);
        toast.success('Interview updated.');
      } else {
        await interviewsApi.create(payload);
        toast.success('Interview scheduled.');
      }
      setModalOpen(false);
      setEditingInterview(null);
      loadData();
    } catch (err) {
      toast.error(getApiError(err, 'Failed to save interview.'));
    } finally {
      setSavingInterview(false);
    }
  };

  const handleDeleteInterview = async () => {
    if (!deleteInterviewTarget) return;
    try {
      await interviewsApi.remove(deleteInterviewTarget.id);
      toast.success('Interview deleted.');
      setDeleteInterviewTarget(null);
      loadData();
    } catch (err) {
      toast.error(getApiError(err, 'Failed to delete interview.'));
    }
  };

  if (loading) return <LoadingSpinner label="Loading application details..." />;
  if (!application) return null;

  return (
    <div className="max-w-5xl space-y-6">
      <div>
        <Link
          to="/applications"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-indigo-600 mb-3"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Applications
        </Link>

        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
                {application.company_name}
              </h1>
              <StatusBadge status={application.status} />
            </div>
            <p className="mt-1 text-base text-slate-600 dark:text-slate-300">
              {application.job_title}
            </p>
            {application.location && (
              <p className="mt-1 flex items-center gap-1 text-sm text-slate-500 dark:text-slate-400">
                <MapPin className="h-4 w-4" />
                {application.location}
              </p>
            )}
          </div>

          <div className="flex items-center gap-2">
            <Link
              to={`/applications/${id}/edit`}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              <Pencil className="h-4 w-4" />
              Edit
            </Link>
            <button
              type="button"
              onClick={() => setDeleteAppOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-3.5 py-2 text-sm font-medium text-white hover:bg-rose-700"
            >
              <Trash2 className="h-4 w-4" />
              Delete
            </button>
          </div>
        </div>
      </div>

      {/* Smart alerts */}
      {(application.is_overdue_follow_up || application.is_upcoming_deadline) && (
        <div className="flex flex-wrap gap-3">
          {application.is_overdue_follow_up && (
            <div className="inline-flex items-center gap-2 rounded-xl border border-rose-200 dark:border-rose-800 bg-rose-50 dark:bg-rose-950/50 px-4 py-2 text-sm font-medium text-rose-700 dark:text-rose-300">
              <AlertCircle className="h-4 w-4" />
              Follow-up overdue (was due {formatDate(application.follow_up_date)})
            </div>
          )}
          {application.is_upcoming_deadline && (
            <div className="inline-flex items-center gap-2 rounded-xl border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/50 px-4 py-2 text-sm font-medium text-amber-700 dark:text-amber-300">
              <CalendarClock className="h-4 w-4" />
              Upcoming deadline: {formatDate(application.deadline)}
            </div>
          )}
        </div>
      )}

      {/* Details Grid */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-xs">
        <h2 className="text-base font-semibold text-slate-900 dark:text-white mb-4">
          Application Details
        </h2>
        <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 text-sm">
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Work Mode
            </dt>
            <dd className="mt-1 font-medium">{application.work_mode}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Employment Type
            </dt>
            <dd className="mt-1 font-medium">{application.employment_type}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Expected Salary
            </dt>
            <dd className="mt-1 font-medium">{formatSalary(application.expected_salary)}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Applied Date
            </dt>
            <dd className="mt-1 font-medium">{formatDate(application.applied_date)}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Deadline
            </dt>
            <dd className="mt-1 font-medium">{formatDate(application.deadline)}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Follow-up Date
            </dt>
            <dd className="mt-1 font-medium">{formatDate(application.follow_up_date)}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Source
            </dt>
            <dd className="mt-1 font-medium">{application.application_source || '—'}</dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Job Posting URL
            </dt>
            <dd className="mt-1">
              {application.job_url ? (
                <a
                  href={application.job_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-indigo-600 dark:text-indigo-400 hover:underline break-all"
                >
                  {application.job_url}
                  <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                </a>
              ) : (
                '—'
              )}
            </dd>
          </div>
        </dl>

        {application.notes && (
          <div className="mt-6 pt-5 border-t border-slate-200 dark:border-slate-800">
            <h3 className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400 mb-2">
              Notes
            </h3>
            <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap">
              {application.notes}
            </p>
          </div>
        )}
      </div>

      {/* Linked Interviews */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-xs">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Interviews ({interviews.length})
          </h2>
          <button
            type="button"
            onClick={() => {
              setEditingInterview(null);
              setModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-sm font-medium text-white hover:bg-indigo-700"
          >
            <Plus className="h-4 w-4" />
            Schedule Interview
          </button>
        </div>

        {interviews.length === 0 ? (
          <p className="text-sm text-slate-500 dark:text-slate-400 py-4">
            No interviews linked to this application yet.
          </p>
        ) : (
          <ul className="divide-y divide-slate-100 dark:divide-slate-800">
            {interviews.map((iv) => (
              <li key={iv.id} className="py-4 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-sm text-slate-900 dark:text-white">
                      Round {iv.round_number} — {iv.interview_type}
                    </span>
                    <StatusBadge status={iv.status} />
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {formatDateTime(iv.interview_date)}
                  </p>
                  {iv.meeting_link && (
                    <p className="text-xs text-indigo-600 dark:text-indigo-400 break-all">
                      {iv.meeting_link}
                    </p>
                  )}
                  {iv.feedback && (
                    <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
                      {iv.feedback}
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingInterview(iv);
                      setModalOpen(true);
                    }}
                    className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-indigo-600 dark:hover:bg-slate-800"
                    title="Edit interview"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteInterviewTarget(iv)}
                    className="rounded-lg p-2 text-slate-500 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40"
                    title="Delete interview"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <ConfirmModal
        isOpen={deleteAppOpen}
        title="Delete Application"
        message={`Delete "${application.job_title}" at ${application.company_name}? All linked interviews will also be deleted.`}
        loading={deletingApp}
        onConfirm={handleDeleteApp}
        onCancel={() => setDeleteAppOpen(false)}
      />

      <ConfirmModal
        isOpen={Boolean(deleteInterviewTarget)}
        title="Delete Interview"
        message="Are you sure you want to delete this interview record?"
        onConfirm={handleDeleteInterview}
        onCancel={() => setDeleteInterviewTarget(null)}
      />

      <InterviewModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingInterview(null);
        }}
        onSubmit={handleSaveInterview}
        applications={[application]}
        defaultApplicationId={application.id}
        interview={editingInterview}
        submitting={savingInterview}
      />
    </div>
  );
}
