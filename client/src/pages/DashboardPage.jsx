import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { api } from '../services/api.js';
import SpaLink from '../components/common/SpaLink.jsx';
import CircularProgress from '../components/common/CircularProgress.jsx';
import {
  Bot,
  Sparkles,
  Zap,
  Clock,
  ArrowRight,
  Code,
  Play,
  Layers,
  ChevronRight
} from 'lucide-react';

export default function DashboardPage() {
  const { user } = useAuth();
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchDashboard() {
      try {
        const res = await api.progress.getDashboard();
        setDashboardData(res.dashboard);
      } catch (err) {
        console.warn('Failed to load live dashboard data:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchDashboard();
  }, []);

  const readiness = dashboardData?.user?.readinessScore || user?.readinessScore || 78;
  const breakdown = dashboardData?.user?.readinessBreakdown || user?.readinessBreakdown || {
    technical: 84,
    communication: 72,
    problemSolving: 81,
    confidence: 68,
    clarity: 79,
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  const skills = [
    { label: 'Technical Knowledge', value: breakdown.technical },
    { label: 'Communication', value: breakdown.communication },
    { label: 'Problem Solving', value: breakdown.problemSolving },
    { label: 'Confidence', value: breakdown.confidence },
    { label: 'Clarity', value: breakdown.clarity },
  ];

  const strengths = dashboardData?.strengths || ['Java', 'OOP', 'Problem Solving', 'React'];
  const weaknesses = dashboardData?.weaknesses || ['SQL Joins', 'STAR Stories', 'Time Complexity'];
  const recentInterviews = dashboardData?.recentInterviews || [];

  const quickLinks = [
    { label: 'Mock Interview', to: '/interview/setup', icon: Bot },
    { label: 'Daily Practice', to: '/practice', icon: Zap },
    { label: 'Coding Space', to: '/coding', icon: Code },
    { label: 'Question Bank', to: '/questions', icon: Layers },
  ];

  return (
    <div className="max-w-6xl mx-auto px-5 sm:px-8 py-10 sm:py-12 space-y-8 relative">
      {/* Subtle Top Atmospheric Wash */}
      <div className="pointer-events-none absolute -top-10 left-1/2 -translate-x-1/2 w-[720px] h-[240px] bg-sky-500/[0.06] blur-[110px]" />

      {/* 1. CLEAN WELCOME HEADER */}
      <section className="hero-reveal-item flex flex-col md:flex-row md:items-end justify-between gap-6 pb-2">
        <div className="space-y-2">
          <p className="text-xs font-medium text-sky-300/85">
            {user?.targetRole || 'Full Stack Developer'}
          </p>
          <h1 className="display-headline text-3xl sm:text-4xl font-bold text-white">
            {getGreeting()}, {user?.name || 'Parth'}
          </h1>
          <p className="text-sm text-slate-400">
            Pick up where you left off or jump into a quick session.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <SpaLink
            to="/practice"
            className="lumine-pill-secondary px-5 py-2.5 text-xs sm:text-sm inline-flex items-center gap-2"
          >
            Quick Drill
          </SpaLink>
          <SpaLink
            to="/interview/setup"
            className="lumine-pill-primary px-6 py-2.5 text-xs sm:text-sm inline-flex items-center gap-1.5 group"
          >
            Start Mock Interview
            <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
          </SpaLink>
        </div>
      </section>

      {/* 2. READINESS & SKILL OVERVIEW */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 stagger-group">
        {/* Overall Readiness Ring */}
        <div className="hero-reveal-item lg:col-span-4 p-7 rounded-3xl bg-white/[0.025] border border-white/[0.07] backdrop-blur-xl flex flex-col items-center justify-between text-center space-y-5">
          <div className="w-full flex items-center justify-between">
            <h2 className="text-sm font-medium text-slate-200">Overall Readiness</h2>
            <span className="text-xs text-slate-400">Target 85%</span>
          </div>

          <div className="py-2">
            <CircularProgress
              value={readiness}
              size={168}
              strokeWidth={9}
              label="Readiness"
              color={readiness >= 80 ? 'emerald' : 'cyan'}
            />
          </div>

          <p className="text-xs text-slate-400 leading-relaxed max-w-[230px]">
            Updates automatically as you finish mock rounds and practice drills.
          </p>
        </div>

        {/* Clean 5-Bar Breakdown */}
        <div className="hero-reveal-item lg:col-span-8 p-7 rounded-3xl bg-white/[0.025] border border-white/[0.07] backdrop-blur-xl flex flex-col justify-between space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-medium text-slate-200">Skill Overview</h2>
            <SpaLink
              to="/progress"
              className="text-xs text-sky-300/90 hover:text-white transition-colors inline-flex items-center gap-1"
            >
              Details <ArrowRight className="w-3.5 h-3.5" />
            </SpaLink>
          </div>

          <div className="space-y-4">
            {skills.map((metric) => (
              <div key={metric.label} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs sm:text-[13px]">
                  <span className="text-slate-200 font-medium">{metric.label}</span>
                  <span className="text-slate-300 font-medium tabular-nums">
                    {metric.value}%
                  </span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-white/[0.06] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-sky-400 to-indigo-400 transition-all duration-700"
                    style={{ width: `${Math.min(100, Math.max(0, metric.value))}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. TODAY'S FOCUS & STRENGTHS */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 stagger-group">
        {/* Today's Recommendation */}
        <div className="hero-reveal-item lg:col-span-7 p-7 rounded-3xl bg-gradient-to-br from-sky-500/[0.07] via-white/[0.025] to-transparent border border-white/[0.08] backdrop-blur-xl flex flex-col justify-between space-y-5">
          <div className="space-y-2.5">
            <div className="inline-flex items-center gap-2 text-xs font-medium text-sky-300">
              <Sparkles className="w-3.5 h-3.5" />
              Today&apos;s Focus
            </div>
            <h3 className="text-lg sm:text-xl font-semibold text-white leading-snug">
              {dashboardData?.dailyRecommendation?.title ||
                'Practice 5 SQL optimization questions today.'}
            </h3>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed max-w-xl">
              {dashboardData?.dailyRecommendation?.subtitle ||
                'A short focused drill to sharpen your query analysis and indexing clarity.'}
            </p>
          </div>

          <div>
            <SpaLink
              to="/practice"
              className="lumine-pill-primary px-5 py-2.5 text-xs font-semibold inline-flex items-center gap-2"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              Start 10-Min Drill
            </SpaLink>
          </div>
        </div>

        {/* Minimal Focus Tags */}
        <div className="hero-reveal-item lg:col-span-5 p-7 rounded-3xl bg-white/[0.025] border border-white/[0.07] backdrop-blur-xl space-y-5">
          <h2 className="text-sm font-medium text-slate-200">Focus Areas</h2>

          <div className="space-y-4">
            <div className="space-y-2">
              <p className="text-xs text-slate-400">Strengths</p>
              <div className="flex flex-wrap gap-2">
                {strengths.map((item, idx) => (
                  <span
                    key={idx}
                    className="px-3 py-1 rounded-full text-xs text-slate-200 bg-white/[0.05] border border-white/[0.08]"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs text-slate-400">To Improve</p>
              <div className="flex flex-wrap gap-2">
                {weaknesses.map((item, idx) => (
                  <span
                    key={idx}
                    className="px-3 py-1 rounded-full text-xs text-sky-200 bg-sky-500/[0.08] border border-sky-400/20"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. RECENT SESSIONS & QUICK ACCESS */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 stagger-group">
        {/* Recent Mock Sessions */}
        <div className="hero-reveal-item lg:col-span-8 p-7 rounded-3xl bg-white/[0.025] border border-white/[0.07] backdrop-blur-xl space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-medium text-slate-200 flex items-center gap-2">
              <Clock className="w-4 h-4 text-sky-300/80" />
              Recent Sessions
            </h2>
            <SpaLink
              to="/interview/setup"
              className="text-xs text-sky-300/90 hover:text-white transition-colors"
            >
              New Session
            </SpaLink>
          </div>

          {loading ? (
            <div className="py-10 text-center text-xs text-slate-400">Loading sessions...</div>
          ) : recentInterviews.length > 0 ? (
            <div className="divide-y divide-white/[0.06]">
              {recentInterviews.map((intv) => (
                <div
                  key={intv._id}
                  className="py-3.5 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2.5">
                      <span className="text-sm font-medium text-white">{intv.role}</span>
                      <span className="text-[11px] text-slate-400">{intv.interviewType}</span>
                    </div>
                    <p className="text-xs text-slate-500">
                      {intv.questions?.length || 0} questions ·{' '}
                      {new Date(intv.createdAt).toLocaleDateString()}
                    </p>
                  </div>

                  <div className="flex items-center gap-4">
                    <span className="text-sm font-semibold text-white tabular-nums">
                      {intv.overallEvaluation?.overallScore || 82}%
                    </span>
                    <SpaLink
                      to={`/interview/${intv._id}/results`}
                      className="px-4 py-1.5 rounded-full lumine-pill-secondary text-xs"
                    >
                      View Report
                    </SpaLink>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-10 text-center space-y-2">
              <p className="text-sm text-slate-400">No interview sessions completed yet.</p>
              <SpaLink
                to="/interview/setup"
                className="inline-block text-xs font-medium text-sky-300 hover:text-white transition-colors"
              >
                Start your first mock interview →
              </SpaLink>
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="hero-reveal-item lg:col-span-4 p-7 rounded-3xl bg-white/[0.025] border border-white/[0.07] backdrop-blur-xl space-y-4">
          <h2 className="text-sm font-medium text-slate-200">Quick Access</h2>
          <div className="space-y-2">
            {quickLinks.map((item) => {
              const Icon = item.icon;
              return (
                <SpaLink
                  key={item.label}
                  to={item.to}
                  className="p-3.5 rounded-2xl bg-white/[0.02] border border-white/[0.05] hover:bg-white/[0.06] hover:border-white/[0.14] transition-all flex items-center justify-between group"
                >
                  <span className="flex items-center gap-3 text-xs sm:text-sm font-medium text-slate-200 group-hover:text-white">
                    <Icon className="w-4 h-4 text-sky-300/85" />
                    {item.label}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-white group-hover:translate-x-0.5 transition-all" />
                </SpaLink>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
