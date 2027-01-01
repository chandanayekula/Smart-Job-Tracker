import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AlertCircle,
  Award,
  Briefcase,
  CalendarClock,
  CheckCircle2,
  Clock,
  TrendingUp,
  XCircle,
} from 'lucide-react';
import { dashboardApi } from '../api/dashboard';
import StatCard from '../components/dashboard/StatCard';
import StatusBadge from '../components/common/StatusBadge';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { STATUS_COLORS } from '../utils/constants';
import {
  formatDate,
  formatDateTime,
  formatMonthLabel,
  getApiError,
} from '../utils/formatters';

export default function DashboardPage() {
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState(null);
  const [statusData, setStatusData] = useState([]);
  const [companyData, setCompanyData] = useState([]);
  const [monthlyData, setMonthlyData] = useState([]);
  const [upcomingInterviews, setUpcomingInterviews] = useState([]);
  const [followUps, setFollowUps] = useState([]);

  useEffect(() => {
    let active = true;
    const loadDashboard = async () => {
      try {
        const [sum, statuses, companies, monthly, interviews, fups] = await Promise.all([
          dashboardApi.summary(),
          dashboardApi.statusDistribution(),
          dashboardApi.companyDistribution(8),
          dashboardApi.monthlyTrends(6),
          dashboardApi.upcomingInterviews(5),
          dashboardApi.followUps(6),
        ]);
        if (!active) return;
        setSummary(sum);
        setStatusData(statuses);
        setCompanyData(companies);
        setMonthlyData(monthly.map((m) => ({ ...m, label: formatMonthLabel(m.month) })));
        setUpcomingInterviews(interviews);
        setFollowUps(fups);
      } catch (err) {
        toast.error(getApiError(err, 'Failed to load dashboard data.'));
      } finally {
        if (active) setLoading(false);
      }
    };
    loadDashboard();
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return <LoadingSpinner label="Loading dashboard analytics..." />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Dashboard
          </h1>
          <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
            Real-time snapshot of your job search pipeline and upcoming milestones.
          </p>
        </div>
        <Link
          to="/applications"
          className="text-sm font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
        >
          View all applications →
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <StatCard
          title="Total Apps"
          value={summary?.total_applications ?? 0}
          icon={Briefcase}
          color="blue"
        />
        <StatCard
          title="Active"
          value={summary?.active_applications ?? 0}
          subtitle="In progress"
          icon={Clock}
          color="indigo"
        />
        <StatCard
          title="Interviews"
          value={summary?.upcoming_interviews ?? 0}
          subtitle="Upcoming"
          icon={CalendarClock}
          color="amber"
        />
        <StatCard
          title="Offers"
          value={summary?.offers_received ?? 0}
          subtitle="Offered / Accepted"
          icon={Award}
          color="emerald"
        />
        <StatCard
          title="Rejected"
          value={summary?.rejected_applications ?? 0}
          icon={XCircle}
          color="rose"
        />
        <StatCard
          title="Conversion"
          value={`${summary?.interview_conversion_rate ?? 0}%`}
          subtitle="Interview rate"
          icon={TrendingUp}
          color="indigo"
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-xs">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white mb-4">
            Applications by Status
          </h2>
          {statusData.length === 0 ? (
            <div className="flex h-64 items-center justify-center text-sm text-slate-400">
              Add applications to see your status breakdown.
            </div>
          ) : (
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusData}
                    dataKey="count"
                    nameKey="status"
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={95}
                    paddingAngle={3}
                  >
                    {statusData.map((entry) => (
                      <Cell
                        key={entry.status}
                        fill={STATUS_COLORS[entry.status] || '#6366f1'}
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-xs">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white mb-4">
            Monthly Application Trends
          </h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="count" name="Applications" fill="#4f46e5" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Applications by Company */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-xs">
        <h2 className="text-base font-semibold text-slate-900 dark:text-white mb-4">
          Applications by Company
        </h2>
        {companyData.length === 0 ? (
          <div className="flex h-48 items-center justify-center text-sm text-slate-400">
            No company data yet.
          </div>
        ) : (
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={companyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="company_name" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="count" name="Applications" fill="#3b82f6" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Upcoming Interviews & Follow-ups */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Upcoming Interviews
            </h2>
            <Link
              to="/interviews"
              className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              Manage →
            </Link>
          </div>
          {upcomingInterviews.length === 0 ? (
            <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400 py-6">
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
              No upcoming interviews scheduled.
            </div>
          ) : (
            <ul className="divide-y divide-slate-100 dark:divide-slate-800">
              {upcomingInterviews.map((iv) => (
                <li key={iv.id} className="py-3 flex items-start justify-between gap-3">
                  <div>
                    <Link
                      to={`/applications/${iv.application_id}`}
                      className="text-sm font-semibold text-slate-900 dark:text-white hover:text-indigo-600"
                    >
                      {iv.company_name} — {iv.job_title}
                    </Link>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Round {iv.round_number} · {iv.interview_type} · {formatDateTime(iv.interview_date)}
                    </p>
                  </div>
                  <StatusBadge status={iv.status} />
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Follow-ups
            </h2>
            <Link
              to="/applications"
              className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
            >
              View apps →
            </Link>
          </div>
          {followUps.length === 0 ? (
            <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400 py-6">
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
              You&apos;re all caught up on follow-ups.
            </div>
          ) : (
            <ul className="divide-y divide-slate-100 dark:divide-slate-800">
              {followUps.map((item) => (
                <li key={item.id} className="py-3 flex items-start justify-between gap-3">
                  <div>
                    <Link
                      to={`/applications/${item.id}`}
                      className="text-sm font-semibold text-slate-900 dark:text-white hover:text-indigo-600"
                    >
                      {item.company_name} — {item.job_title}
                    </Link>
                    <p className="mt-0.5 flex items-center gap-1.5 text-xs">
                      {item.is_overdue ? (
                        <span className="inline-flex items-center gap-1 font-medium text-rose-600 dark:text-rose-400">
                          <AlertCircle className="h-3.5 w-3.5" />
                          Overdue: {formatDate(item.follow_up_date)}
                        </span>
                      ) : (
                        <span className="text-slate-500 dark:text-slate-400">
                          Due: {formatDate(item.follow_up_date)}
                        </span>
                      )}
                    </p>
                  </div>
                  <StatusBadge status={item.status} />
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
