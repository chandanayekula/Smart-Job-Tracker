import { useEffect, useState } from 'react';
import {
  APPLICATION_STATUSES,
  EMPLOYMENT_TYPES,
  WORK_MODES,
} from '../../utils/constants';

const initialForm = {
  company_name: '',
  job_title: '',
  location: '',
  work_mode: 'Remote',
  employment_type: 'Full-time',
  application_source: '',
  job_url: '',
  applied_date: '',
  deadline: '',
  expected_salary: '',
  status: 'Applied',
  follow_up_date: '',
  notes: '',
};

const inputClass =
  'w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20';

const labelClass = 'block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5';

export default function ApplicationForm({
  defaultValues = null,
  onSubmit,
  onCancel,
  submitLabel = 'Save Application',
  submitting = false,
}) {
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (defaultValues) {
      setForm({
        company_name: defaultValues.company_name || '',
        job_title: defaultValues.job_title || '',
        location: defaultValues.location || '',
        work_mode: defaultValues.work_mode || 'Remote',
        employment_type: defaultValues.employment_type || 'Full-time',
        application_source: defaultValues.application_source || '',
        job_url: defaultValues.job_url || '',
        applied_date: defaultValues.applied_date || '',
        deadline: defaultValues.deadline || '',
        expected_salary:
          defaultValues.expected_salary !== null && defaultValues.expected_salary !== undefined
            ? String(defaultValues.expected_salary)
            : '',
        status: defaultValues.status || 'Applied',
        follow_up_date: defaultValues.follow_up_date || '',
        notes: defaultValues.notes || '',
      });
    }
  }, [defaultValues]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const nextErrors = {};
    if (!form.company_name.trim()) nextErrors.company_name = 'Company name is required.';
    if (!form.job_title.trim()) nextErrors.job_title = 'Job title is required.';
    if (
      form.job_url.trim() &&
      !form.job_url.trim().startsWith('http://') &&
      !form.job_url.trim().startsWith('https://')
    ) {
      nextErrors.job_url = 'URL must start with http:// or https://';
    }
    if (form.expected_salary !== '' && Number(form.expected_salary) < 0) {
      nextErrors.expected_salary = 'Salary must be a positive number.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    const payload = {
      company_name: form.company_name.trim(),
      job_title: form.job_title.trim(),
      location: form.location.trim() || null,
      work_mode: form.work_mode,
      employment_type: form.employment_type,
      application_source: form.application_source.trim() || null,
      job_url: form.job_url.trim() || null,
      applied_date: form.applied_date || null,
      deadline: form.deadline || null,
      expected_salary: form.expected_salary === '' ? null : Number(form.expected_salary),
      status: form.status,
      follow_up_date: form.follow_up_date || null,
      notes: form.notes.trim() || null,
    };
    onSubmit(payload);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-xs space-y-6"
      noValidate
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div>
          <label htmlFor="company_name" className={labelClass}>
            Company Name <span className="text-rose-500">*</span>
          </label>
          <input
            id="company_name"
            name="company_name"
            type="text"
            value={form.company_name}
            onChange={handleChange}
            placeholder="e.g., Google"
            className={inputClass}
          />
          {errors.company_name && (
            <p className="mt-1 text-xs text-rose-500">{errors.company_name}</p>
          )}
        </div>

        <div>
          <label htmlFor="job_title" className={labelClass}>
            Job Title <span className="text-rose-500">*</span>
          </label>
          <input
            id="job_title"
            name="job_title"
            type="text"
            value={form.job_title}
            onChange={handleChange}
            placeholder="e.g., Software Engineer"
            className={inputClass}
          />
          {errors.job_title && (
            <p className="mt-1 text-xs text-rose-500">{errors.job_title}</p>
          )}
        </div>

        <div>
          <label htmlFor="location" className={labelClass}>Location</label>
          <input
            id="location"
            name="location"
            type="text"
            value={form.location}
            onChange={handleChange}
            placeholder="e.g., Bengaluru, India"
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="status" className={labelClass}>Application Status</label>
          <select id="status" name="status" value={form.status} onChange={handleChange} className={inputClass}>
            {APPLICATION_STATUSES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="work_mode" className={labelClass}>Work Mode</label>
          <select id="work_mode" name="work_mode" value={form.work_mode} onChange={handleChange} className={inputClass}>
            {WORK_MODES.map((mode) => (
              <option key={mode} value={mode}>{mode}</option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="employment_type" className={labelClass}>Employment Type</label>
          <select
            id="employment_type"
            name="employment_type"
            value={form.employment_type}
            onChange={handleChange}
            className={inputClass}
          >
            {EMPLOYMENT_TYPES.map((type) => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="application_source" className={labelClass}>Application Source</label>
          <input
            id="application_source"
            name="application_source"
            type="text"
            value={form.application_source}
            onChange={handleChange}
            placeholder="e.g., LinkedIn, Company Website"
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="expected_salary" className={labelClass}>Expected Salary (USD)</label>
          <input
            id="expected_salary"
            name="expected_salary"
            type="number"
            min="0"
            step="any"
            value={form.expected_salary}
            onChange={handleChange}
            placeholder="e.g., 85000"
            className={inputClass}
          />
          {errors.expected_salary && (
            <p className="mt-1 text-xs text-rose-500">{errors.expected_salary}</p>
          )}
        </div>

        <div className="md:col-span-2">
          <label htmlFor="job_url" className={labelClass}>Job Posting URL</label>
          <input
            id="job_url"
            name="job_url"
            type="url"
            value={form.job_url}
            onChange={handleChange}
            placeholder="https://careers.company.com/jobs/123"
            className={inputClass}
          />
          {errors.job_url && <p className="mt-1 text-xs text-rose-500">{errors.job_url}</p>}
        </div>

        <div>
          <label htmlFor="applied_date" className={labelClass}>Applied Date</label>
          <input
            id="applied_date"
            name="applied_date"
            type="date"
            value={form.applied_date}
            onChange={handleChange}
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="deadline" className={labelClass}>Application Deadline</label>
          <input
            id="deadline"
            name="deadline"
            type="date"
            value={form.deadline}
            onChange={handleChange}
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="follow_up_date" className={labelClass}>Follow-up Date</label>
          <input
            id="follow_up_date"
            name="follow_up_date"
            type="date"
            value={form.follow_up_date}
            onChange={handleChange}
            className={inputClass}
          />
        </div>
      </div>

      <div>
        <label htmlFor="notes" className={labelClass}>Notes</label>
        <textarea
          id="notes"
          name="notes"
          rows={4}
          value={form.notes}
          onChange={handleChange}
          placeholder="Add referral details, key requirements, or preparation notes..."
          className={inputClass}
        />
      </div>

      <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-200 dark:border-slate-800">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            disabled={submitting}
            className="rounded-xl border border-slate-300 dark:border-slate-700 px-4 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={submitting}
          className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white shadow-xs hover:bg-indigo-700 disabled:opacity-50"
        >
          {submitting ? 'Saving...' : submitLabel}
        </button>
      </div>
    </form>
  );
}
