import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowLeft } from 'lucide-react';
import { applicationsApi } from '../api/applications';
import ApplicationForm from '../components/applications/ApplicationForm';
import { getApiError } from '../utils/formatters';

export default function AddApplicationPage() {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (payload) => {
    setSubmitting(true);
    try {
      const created = await applicationsApi.create(payload);
      toast.success('Application added successfully!');
      navigate(`/applications/${created.id}`);
    } catch (err) {
      toast.error(getApiError(err, 'Failed to add application.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <Link
          to="/applications"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-indigo-600 mb-2"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Applications
        </Link>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Add Job Application
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Duplicate entries for the same company and role are automatically prevented.
        </p>
      </div>

      <ApplicationForm
        onSubmit={handleSubmit}
        onCancel={() => navigate('/applications')}
        submitLabel="Create Application"
        submitting={submitting}
      />
    </div>
  );
}
