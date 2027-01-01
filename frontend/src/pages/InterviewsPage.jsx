import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { CalendarClock, ExternalLink, Pencil, Plus, Trash2 } from 'lucide-react';
import { applicationsApi } from '../api/applications';
import { interviewsApi } from '../api/interviews';
import StatusBadge from '../components/common/StatusBadge';
import EmptyState from '../components/common/EmptyState';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ConfirmModal from '../components/common/ConfirmModal';
import InterviewModal from '../components/interviews/InterviewModal';
import { INTERVIEW_STATUSES } from '../utils/constants';
import { formatDateTime, getApiError } from '../utils/formatters';

export default function InterviewsPage() {
  const [interviews, setInterviews] = useState([]);
  const [applications, setApplications] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingInterview, setEditingInterview] = useState(null);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [ivData, appData] = await Promise.all([
        interviewsApi.list({ status: statusFilter }),
        applicationsApi.list({ page: 1, page_size: 100 }),
      ]);
      setInterviews(ivData);
      setApplications(appData.items);
    } catch (err) {
      toast.error(getApiError(err, 'Failed to load interviews.'));
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSave = async (payload) => {
    setSaving(true);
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
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await interviewsApi.remove(deleteTarget.id);
      toast.success('Interview deleted.');
      setDeleteTarget(null);
      loadData();
    } catch (err) {
      toast.error(getApiError(err, 'Failed to delete interview.'));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Interviews
          </h1>
          <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
            Schedule rounds, save meeting links, and record your feedback.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
          >
            <option value="">All Statuses</option>
            {INTERVIEW_STATUSES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => {
              if (applications.length === 0) {
                toast.error('Please add a job application first.');
                return;
              }
              setEditingInterview(null);
              setModalOpen(true);
            }}
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-xs hover:bg-indigo-700"
          >
            <Plus className="h-4 w-4" />
            Schedule
          </button>
        </div>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading interviews..." />
      ) : interviews.length === 0 ? (
        <EmptyState
          icon={CalendarClock}
          title="No interviews found"
          description="Schedule an interview linked to one of your job applications to track it here."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {interviews.map((iv) => (
            <div
              key={iv.id}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-xs flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <Link
                      to={`/applications/${iv.application_id}`}
                      className="text-base font-semibold text-slate-900 dark:text-white hover:text-indigo-600"
                    >
                      {iv.company_name}
                    </Link>
                    <p className="text-sm text-slate-500 dark:text-slate-400">{iv.job_title}</p>
                  </div>
                  <StatusBadge status={iv.status} />
                </div>

                <div className="flex flex-wrap gap-2 text-xs text-slate-600 dark:text-slate-300">
                  <span className="rounded-lg bg-slate-100 dark:bg-slate-800 px-2.5 py-1 font-medium">
                    Round {iv.round_number}
                  </span>
                  <span className="rounded-lg bg-slate-100 dark:bg-slate-800 px-2.5 py-1 font-medium">
                    {iv.interview_type}
                  </span>
                  <span className="rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 px-2.5 py-1 font-medium">
                    {formatDateTime(iv.interview_date)}
                  </span>
                </div>

                {iv.meeting_link && (
                  <p className="text-xs text-indigo-600 dark:text-indigo-400 break-all flex items-center gap-1">
                    <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                    {iv.meeting_link.startsWith('http') ? (
                      <a href={iv.meeting_link} target="_blank" rel="noreferrer" className="hover:underline">
                        {iv.meeting_link}
                      </a>
                    ) : (
                      <span>{iv.meeting_link}</span>
                    )}
                  </p>
                )}

                {iv.feedback && (
                  <p className="text-sm text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/60 rounded-xl p-3">
                    {iv.feedback}
                  </p>
                )}
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => {
                    setEditingInterview(iv);
                    setModalOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(iv)}
                  className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <InterviewModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingInterview(null);
        }}
        onSubmit={handleSave}
        applications={applications}
        interview={editingInterview}
        submitting={saving}
      />

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Delete Interview"
        message="Are you sure you want to remove this interview?"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
