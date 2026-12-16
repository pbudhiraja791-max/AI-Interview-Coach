import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { api } from '../services/api.js';
import SpaLink from '../components/common/SpaLink.jsx';
import {
  TrendingUp,
  Award,
  Code,
  Target,
  Sparkles,
  CheckCircle2,
  ArrowRight,
  Clock,
  Zap,
  RefreshCw,
  Bot
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  Radar
} from 'recharts';

export default function ProgressPage() {
  const { isAuthenticated, demoLogin, loading: authLoading } = useAuth();
  const [progressData, setProgressData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadAnalytics = useCallback(async () => {
    if (!isAuthenticated) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const res = await api.progress.getAnalytics();
      setProgressData(res);
    } catch (err) {
      setError(err.message || 'Could not load progress data.');
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (!authLoading) {
      loadAnalytics();
    }
  }, [authLoading, loadAnalytics]);

  const handleDemoConnect = async () => {
    await demoLogin();
  };

  // Show clean sign-in / demo prompt instead of fake placeholder data for guests
  if (!authLoading && !isAuthenticated) {
    return (
      <div className="max-w-3xl mx-auto px-5 sm:px-8 py-20 text-center space-y-6">
        <div className="p-10 sm:p-12 rounded-3xl bg-white/[0.025] border border-white/[0.08] backdrop-blur-xl space-y-5">
          <div className="w-12 h-12 rounded-2xl bg-sky-500/10 border border-sky-400/25 flex items-center justify-center mx-auto text-sky-300">
            <TrendingUp className="w-5 h-5" />
          </div>
          <h1 className="display-headline text-3xl sm:text-4xl font-bold text-white">
            Track Your Real Progress
          </h1>
          <p className="text-sm text-slate-400 max-w-md mx-auto leading-relaxed">
            Sign in or open Parth&apos;s demo workspace to view live mock interview scores, coding submissions, and practice history.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={handleDemoConnect}
              className="lumine-pill-primary px-6 py-2.5 text-xs sm:text-sm cursor-pointer"
            >
              Open Demo Workspace
            </button>
            <SpaLink to="/login" className="lumine-pill-secondary px-6 py-2.5 text-xs sm:text-sm">
              Sign In
            </SpaLink>
          </div>
        </div>
      </div>
    );
  }

  const timelineData = progressData?.timelineData || [];
  const radarData = progressData?.radarData || [];
  const stats = progressData?.stats || {
    totalInterviewsCompleted: 0,
    bestScore: 0,
    averageScore: 0,
    netImprovement: 0,
    questionsPracticed: 0,
    codingSolved: 0,
    codingSubmissionsCount: 0,
    readinessScore: 0,
  };
  const milestones = progressData?.milestones || [];
  const recentSessions = progressData?.recentSessions || [];
  const recentActivity = progressData?.recentActivity || [];

  const unlockedCount = milestones.filter((m) => m.unlocked).length;

  const milestoneIcons = {
    first_session: Target,
    three_sessions: Sparkles,
    high_score: TrendingUp,
    coding_solved: Code,
    five_questions: Zap,
    offer_ready: Award,
  };

  return (
    <div className="max-w-6xl mx-auto px-5 sm:px-8 py-10 sm:py-12 space-y-8 relative">
      {/* Subtle Top Glow */}
      <div className="pointer-events-none absolute -top-10 left-1/2 -translate-x-1/2 w-[720px] h-[240px] bg-sky-500/[0.06] blur-[110px]" />

      {/* 1. CLEAN HEADER */}
      <section className="hero-reveal-item flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-2">
          <p className="text-xs font-medium text-sky-300/85">Progress</p>
          <h1 className="display-headline text-3xl sm:text-4xl font-bold text-white">
            Your Progress
          </h1>
          <p className="text-sm text-slate-400">
            Live metrics from your completed interviews, practice drills, and coding rounds.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={loadAnalytics}
            disabled={loading}
            aria-label="Refresh progress data"
            className="lumine-pill-secondary px-4 py-2 text-xs inline-flex items-center gap-1.5 disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <SpaLink
            to="/interview/setup"
            className="lumine-pill-primary px-5 py-2 text-xs font-semibold inline-flex items-center gap-1.5"
          >
            New Interview
            <ArrowRight className="w-3.5 h-3.5" />
          </SpaLink>
        </div>
      </section>

      {error && (
        <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-xs text-rose-300">
          {error}
        </div>
      )}

      {/* 2. 4 CLEAN LIVE METRIC CARDS (No XP / No Streak) */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4 stagger-group">
        <div className="hero-reveal-item p-6 rounded-3xl bg-white/[0.025] border border-white/[0.07] backdrop-blur-xl space-y-1.5">
          <span className="text-xs text-slate-400">Average Score</span>
          <p className="text-3xl font-bold tracking-tight text-white tabular-nums">
            {loading ? '—' : `${stats.averageScore}%`}
          </p>
          <p className="text-xs text-slate-500">
            {stats.totalInterviewsCompleted > 0
              ? `Across ${stats.totalInterviewsCompleted} round${stats.totalInterviewsCompleted > 1 ? 's' : ''}`
              : 'No rounds completed yet'}
          </p>
        </div>

        <div className="hero-reveal-item p-6 rounded-3xl bg-white/[0.025] border border-white/[0.07] backdrop-blur-xl space-y-1.5">
          <span className="text-xs text-slate-400">Best Score</span>
          <p className="text-3xl font-bold tracking-tight text-sky-300 tabular-nums">
            {loading ? '—' : `${stats.bestScore}%`}
          </p>
          <p className="text-xs text-emerald-300/90">
            {stats.netImprovement > 0
              ? `+${stats.netImprovement}% since Session 1`
              : stats.totalInterviewsCompleted === 1
              ? 'First session baseline'
              : 'Complete a mock round'}
          </p>
        </div>

        <div className="hero-reveal-item p-6 rounded-3xl bg-white/[0.025] border border-white/[0.07] backdrop-blur-xl space-y-1.5">
          <span className="text-xs text-slate-400">Mock Interviews</span>
          <p className="text-3xl font-bold tracking-tight text-white tabular-nums">
            {loading ? '—' : stats.totalInterviewsCompleted}
          </p>
          <p className="text-xs text-slate-500">Completed sessions</p>
        </div>

        <div className="hero-reveal-item p-6 rounded-3xl bg-white/[0.025] border border-white/[0.07] backdrop-blur-xl space-y-1.5">
          <span className="text-xs text-slate-400">Practice & Coding</span>
          <p className="text-3xl font-bold tracking-tight text-white tabular-nums">
            {loading ? '—' : stats.questionsPracticed}
          </p>
          <p className="text-xs text-slate-500">
            Questions answered · {stats.codingSolved} coding solved
          </p>
        </div>
      </section>

      {/* 3. SCORE OVER TIME & SKILL BALANCE */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 stagger-group">
        {/* Chronological Trajectory */}
        <div className="hero-reveal-item lg:col-span-7 p-6 sm:p-7 rounded-3xl bg-white/[0.025] border border-white/[0.07] backdrop-blur-xl space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-medium text-slate-200">Score Over Time</h2>
              <p className="text-xs text-slate-500 mt-0.5">Chronological session progression</p>
            </div>
            {stats.netImprovement !== 0 && timelineData.length >= 2 && (
              <span className="text-xs font-medium text-sky-300">
                {stats.netImprovement > 0 ? `+${stats.netImprovement}%` : `${stats.netImprovement}%`} overall
              </span>
            )}
          </div>

          {timelineData.length > 0 ? (
            <div className="w-full h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={timelineData} margin={{ top: 10, right: 12, left: -18, bottom: 0 }}>
                  <defs>
                    <linearGradient id="scoreFillGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#38BDF8" stopOpacity={0.32} />
                      <stop offset="95%" stopColor="#38BDF8" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" vertical={false} />
                  <XAxis
                    dataKey="name"
                    stroke="#64748B"
                    tick={{ fill: '#94A3B8', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    stroke="#64748B"
                    domain={[40, 100]}
                    tick={{ fill: '#94A3B8', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'rgba(6, 11, 28, 0.94)',
                      borderColor: 'rgba(147, 197, 253, 0.2)',
                      borderRadius: '14px',
                      fontSize: '12px',
                      color: '#F8FAFC',
                    }}
                    formatter={(value, name) => [`${value}%`, name]}
                    labelFormatter={(label, payload) => {
                      const item = payload?.[0]?.payload;
                      return item ? `${label} · ${item.date} (${item.interviewType})` : label;
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="score"
                    name="Overall Score"
                    stroke="#60A5FA"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#scoreFillGrad)"
                    dot={{ r: 4, fill: '#93C5FD', strokeWidth: 0 }}
                    activeDot={{ r: 6, fill: '#FFFFFF' }}
                  />
                  <Area
                    type="monotone"
                    dataKey="technical"
                    name="Technical"
                    stroke="#818CF8"
                    strokeWidth={1.75}
                    strokeDasharray="4 4"
                    fill="transparent"
                    dot={false}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-64 flex flex-col items-center justify-center text-center space-y-3">
              <Bot className="w-7 h-7 text-sky-300/60" />
              <p className="text-sm text-slate-400">
                Complete your first mock interview to chart your score over time.
              </p>
              <SpaLink to="/interview/setup" className="lumine-pill-secondary px-5 py-2 text-xs">
                Start Mock Interview
              </SpaLink>
            </div>
          )}
        </div>

        {/* Skill Balance Radar */}
        <div className="hero-reveal-item lg:col-span-5 p-6 sm:p-7 rounded-3xl bg-white/[0.025] border border-white/[0.07] backdrop-blur-xl space-y-5">
          <div>
            <h2 className="text-sm font-medium text-slate-200">Skill Balance</h2>
            <p className="text-xs text-slate-500 mt-0.5">Averaged across your completed rounds</p>
          </div>

          <div className="w-full h-64">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="72%" data={radarData}>
                <PolarGrid stroke="rgba(255,255,255,0.08)" />
                <PolarAngleAxis
                  dataKey="subject"
                  tick={{ fill: '#CBD5E1', fontSize: 11 }}
                />
                <Radar
                  name="Score"
                  dataKey="score"
                  stroke="#38BDF8"
                  strokeWidth={2}
                  fill="#38BDF8"
                  fillOpacity={0.22}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* 4. CONNECTED SESSIONS & RECENT ACTIVITY */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 stagger-group">
        {/* Completed Sessions (Clickable to view full report) */}
        <div className="hero-reveal-item lg:col-span-7 p-6 sm:p-7 rounded-3xl bg-white/[0.025] border border-white/[0.07] backdrop-blur-xl space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-medium text-slate-200 flex items-center gap-2">
              <Clock className="w-4 h-4 text-sky-300/80" />
              Completed Sessions
            </h2>
            <SpaLink to="/interview/setup" className="text-xs text-sky-300/90 hover:text-white">
              + New Session
            </SpaLink>
          </div>

          {recentSessions.length > 0 ? (
            <div className="divide-y divide-white/[0.06]">
              {recentSessions.map((session) => (
                <div
                  key={session._id}
                  className="py-3.5 first:pt-0 last:pb-0 flex items-center justify-between gap-4"
                >
                  <div className="space-y-0.5 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-white truncate">
                        {session.role}
                      </span>
                      <span className="text-[11px] text-slate-400">{session.interviewType}</span>
                    </div>
                    <p className="text-xs text-slate-500">
                      {session.questionsCount} questions ·{' '}
                      {new Date(session.date).toLocaleDateString()}
                    </p>
                  </div>

                  <div className="flex items-center gap-4 shrink-0">
                    <span className="text-sm font-semibold text-white tabular-nums">
                      {session.score}%
                    </span>
                    <SpaLink
                      to={`/interview/${session._id}/results`}
                      className="px-3.5 py-1.5 rounded-full lumine-pill-secondary text-xs"
                    >
                      Report
                    </SpaLink>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-400 py-6 text-center">
              No completed interviews recorded yet.
            </p>
          )}
        </div>

        {/* Coding & Practice Activity Log */}
        <div className="hero-reveal-item lg:col-span-5 p-6 sm:p-7 rounded-3xl bg-white/[0.025] border border-white/[0.07] backdrop-blur-xl space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-medium text-slate-200">Practice & Coding Log</h2>
            <SpaLink to="/practice" className="text-xs text-sky-300/90 hover:text-white">
              Practice →
            </SpaLink>
          </div>

          {recentActivity.length > 0 ? (
            <div className="space-y-3">
              {recentActivity.map((act) => (
                <div
                  key={act.id}
                  className="p-3.5 rounded-2xl bg-white/[0.02] border border-white/[0.05] flex items-start justify-between gap-3"
                >
                  <div className="flex items-start gap-2.5 min-w-0">
                    {act.kind === 'coding' ? (
                      <Code className="w-4 h-4 text-sky-300 shrink-0 mt-0.5" />
                    ) : (
                      <Zap className="w-4 h-4 text-indigo-300 shrink-0 mt-0.5" />
                    )}
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-white truncate">{act.title}</p>
                      <p className="text-[11px] text-slate-400 truncate mt-0.5">{act.detail}</p>
                    </div>
                  </div>
                  {act.scoreLabel && (
                    <span className="text-xs font-medium text-sky-300 shrink-0 tabular-nums">
                      {act.scoreLabel}
                    </span>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-400 py-6 text-center">
              Solve a coding problem or run a quick drill to log your activity here.
            </p>
          )}
        </div>
      </section>

      {/* 5. MILESTONES (Live Unlocked State) */}
      <section className="hero-reveal-item p-6 sm:p-7 rounded-3xl bg-white/[0.025] border border-white/[0.07] backdrop-blur-xl space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-medium text-slate-200">Milestones</h2>
          <span className="text-xs text-slate-400">
            {unlockedCount} of {milestones.length || 6} achieved
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {milestones.map((m) => {
            const Icon = milestoneIcons[m.id] || Award;
            return (
              <div
                key={m.id}
                className={`p-4 rounded-2xl border flex items-center gap-3.5 transition-colors ${
                  m.unlocked
                    ? 'bg-sky-500/[0.05] border-sky-400/20'
                    : 'bg-white/[0.015] border-white/[0.05] opacity-45'
                }`}
              >
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                    m.unlocked
                      ? 'bg-sky-500/15 text-sky-300'
                      : 'bg-white/[0.04] text-slate-500'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <h3 className="text-xs font-semibold text-white truncate">{m.title}</h3>
                    {m.unlocked && <CheckCircle2 className="w-3.5 h-3.5 text-sky-300 shrink-0" />}
                  </div>
                  <p className="text-[11px] text-slate-400 mt-0.5 line-clamp-1">{m.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
