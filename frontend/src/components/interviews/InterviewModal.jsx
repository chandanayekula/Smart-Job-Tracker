import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { INTERVIEW_STATUSES, INTERVIEW_TYPES } from '../../utils/constants';
import { toDateTimeLocalInput } from '../../utils/formatters';

const inputClass =
  'w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20';

const labelClass = 'block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5';

export default function InterviewModal({
  isOpen,
  onClose,
  onSubmit,
  applications = [],
  defaultApplicationId = '',
  interview = null,
  submitting = false,
}) {
  const [form, setForm] = useState({
    application_id: '',
    interview_date: '',
    interview_type: 'Technical Round',
    round_number: 1,
    meeting_link: '',
    feedback: '',
    status: 'Scheduled',
  });
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    if (interview) {
      setForm({
        application_id: String(interview.application_id),
        interview_date: toDateTimeLocalInput(interview.interview_date),
        interview_type: interview.interview_type || 'Technical Round',
        round_number: interview.round_number || 1,
        meeting_link: interview.meeting_link || '',
        feedback: interview.feedback || '',
        status: interview.status || 'Scheduled',
      });
    } else {
      const nextId =
        defaultApplicationId || (applications.length > 0 ? String(applications[0].id) : '');
      setForm({
        application_id: String(nextId),
        interview_date: '',
        interview_type: 'Technical Round',
        round_number: 1,
        meeting_link: '',
        feedback: '',
        status: 'Scheduled',
      });
    }
  }, [isOpen, interview, defaultApplicationId, applications]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.application_id) {
      setError('Please select a job application.');
      return;
    }
    if (!form.interview_date) {
      setError('Please pick an interview date and time.');
      return;
    }
    setError('');
    onSubmit({
      application_id: Number(form.application_id),
      interview_date: new Date(form.interview_date).toISOString(),
      interview_type: form.interview_type.trim() || 'Technical Round',
      round_number: Number(form.round_number) || 1,
      meeting_link: form.meeting_link.trim() || null,
      feedback: form.feedback.trim() || null,
      status: form.status,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-lg rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 px-6 py-4">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
            {interview ? 'Edit Interview' : 'Schedule Interview'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 px-4 py-2.5 text-sm text-rose-700 dark:text-rose-300">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="iv_app" className={labelClass}>Job Application</label>
            <select
              id="iv_app"
              value={form.application_id}
              onChange={(e) => setForm((p) => ({ ...p, application_id: e.target.value }))}
              className={inputClass}
              disabled={Boolean(defaultApplicationId && !interview)}
            >
              <option value="">Select an application...</option>
              {applications.map((app) => (
                <option key={app.id} value={app.id}>
                  {app.company_name} — {app.job_title}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="iv_date" className={labelClass}>Date & Time</label>
              <input
                id="iv_date"
                type="datetime-local"
                value={form.interview_date}
                onChange={(e) => setForm((p) => ({ ...p, interview_date: e.target.value }))}
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="iv_round" className={labelClass}>Round Number</label>
              <input
                id="iv_round"
                type="number"
                min="1"
                max="20"
                value={form.round_number}
                onChange={(e) => setForm((p) => ({ ...p, round_number: e.target.value }))}
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="iv_type" className={labelClass}>Interview Type</label>
              <select
                id="iv_type"
                value={form.interview_type}
                onChange={(e) => setForm((p) => ({ ...p, interview_type: e.target.value }))}
                className={inputClass}
              >
                {INTERVIEW_TYPES.map((type) => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="iv_status" className={labelClass}>Status</label>
              <select
                id="iv_status"
                value={form.status}
                onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}
                className={inputClass}
              >
                {INTERVIEW_STATUSES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="iv_link" className={labelClass}>Meeting Link / Location</label>
            <input
              id="iv_link"
              type="text"
              value={form.meeting_link}
              onChange={(e) => setForm((p) => ({ ...p, meeting_link: e.target.value }))}
              placeholder="Google Meet link or office address"
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="iv_feedback" className={labelClass}>Feedback / Notes</label>
            <textarea
              id="iv_feedback"
              rows={3}
              value={form.feedback}
              onChange={(e) => setForm((p) => ({ ...p, feedback: e.target.value }))}
              placeholder="Questions asked, key takeaways, next steps..."
              className={inputClass}
            />
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="rounded-xl border border-slate-300 dark:border-slate-700 px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="rounded-xl bg-indigo-600 px-5 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              {submitting ? 'Saving...' : interview ? 'Save Changes' : 'Schedule'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
