import { Link, Navigate } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  Briefcase,
  CalendarClock,
  CheckCircle2,
  FileDown,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const features = [
  {
    icon: Briefcase,
    title: 'Centralized Applications',
    description:
      'Keep company details, job URLs, deadlines, salaries, and statuses organized in one clean workspace.',
  },
  {
    icon: CalendarClock,
    title: 'Interview Scheduler',
    description:
      'Link every interview round to its application, save meeting links, and capture post-interview feedback.',
  },
  {
    icon: BarChart3,
    title: 'Real-Time Analytics',
    description:
      'Track total applications, status breakdowns, monthly trends, and interview conversion rates visually.',
  },
  {
    icon: ShieldCheck,
    title: 'Duplicate Detection',
    description:
      'SQL-backed validation automatically warns you before applying twice to the same role at the same company.',
  },
  {
    icon: Sparkles,
    title: 'Smart Follow-up Alerts',
    description:
      'Instant overdue follow-up and upcoming 7-day deadline badges so you never miss an opportunity.',
  },
  {
    icon: FileDown,
    title: 'One-Click CSV Export',
    description:
      'Download your entire job search history as a clean CSV spreadsheet anytime for backup or sharing.',
  },
];

export default function LandingPage() {
  const { isAuthenticated, loading } = useAuth();

  if (!loading && isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <header className="border-b border-slate-200 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm sticky top-0 z-20">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white">
              <Briefcase className="h-5 w-5" />
            </div>
            <span className="text-base font-bold tracking-tight">Smart Job Tracker</span>
          </div>
          <div className="flex items-center gap-3">
            <Link
              to="/login"
              className="rounded-xl px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Sign in
            </Link>
            <Link
              to="/register"
              className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-xs hover:bg-indigo-700"
            >
              Get Started
            </Link>
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-4 sm:px-6 pt-16 pb-20 text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 dark:border-indigo-800 bg-indigo-50 dark:bg-indigo-950/60 px-4 py-1.5 text-xs font-medium text-indigo-700 dark:text-indigo-300 mb-6">
          <CheckCircle2 className="h-3.5 w-3.5" />
          Built for students & job seekers — no spreadsheets required
        </div>
        <h1 className="mx-auto max-w-3xl text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight">
          Manage every job application & interview in{' '}
          <span className="text-indigo-600 dark:text-indigo-400">one smart workspace</span>
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-base sm:text-lg text-slate-600 dark:text-slate-400">
          Track where you applied, avoid duplicate submissions, stay ahead of follow-ups, schedule
          interviews, and analyze your progress with clean interactive charts.
        </p>
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            to="/register"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 w-full sm:w-auto"
          >
            Create Free Account
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            to="/login"
            className="inline-flex items-center justify-center rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-6 py-3 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 w-full sm:w-auto"
          >
            I already have an account
          </Link>
        </div>
      </section>

      <section className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="text-center mb-12">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
              Everything you need to run a focused job search
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              Powered by React, FastAPI, SQLAlchemy, and deterministic SQL analytics.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map(({ icon: Icon, title, description }) => (
              <div
                key={title}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900 p-6"
              >
                <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-600/10 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-400">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="text-base font-semibold text-slate-900 dark:text-white">{title}</h3>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-200 dark:border-slate-800 py-8 text-center text-sm text-slate-500 dark:text-slate-400">
        Smart Job Application Tracker · React + FastAPI + SQLAlchemy
      </footer>
    </div>
  );
}
