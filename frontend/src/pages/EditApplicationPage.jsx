import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import { ArrowLeft } from 'lucide-react';
import { applicationsApi } from '../api/applications';
import ApplicationForm from '../components/applications/ApplicationForm';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { getApiError } from '../utils/formatters';

export default function EditApplicationPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [application, setApplication] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    applicationsApi
      .getById(id)
      .then(setApplication)
      .catch((err) => {
        toast.error(getApiError(err, 'Application not found.'));
        navigate('/applications');
      })
      .finally(() => setLoading(false));
  }, [id, navigate]);

  const handleSubmit = async (payload) => {
    setSubmitting(true);
    try {
      await applicationsApi.update(id, payload);
      toast.success('Application updated!');
      navigate(`/applications/${id}`);
    } catch (err) {
      toast.error(getApiError(err, 'Failed to update application.'));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading application..." />;

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <Link
          to={`/applications/${id}`}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-indigo-600 mb-2"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Details
        </Link>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Edit Application
        </h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          {application?.company_name} — {application?.job_title}
        </p>
      </div>

      <ApplicationForm
        defaultValues={application}
        onSubmit={handleSubmit}
        onCancel={() => navigate(`/applications/${id}`)}
        submitLabel="Save Changes"
        submitting={submitting}
      />
    </div>
  );
}
