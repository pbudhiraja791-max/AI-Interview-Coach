import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { useInterview } from '../context/InterviewContext.jsx';
import { useSpaNavigate } from '../utils/useSpaNavigate.js';
import { Check, ChevronRight } from 'lucide-react';

export default function InterviewSetupPage() {
  const { user } = useAuth();
  const { startInterview, isAiThinking } = useInterview();
  const spaNavigate = useSpaNavigate();

  const [role, setRole] = useState(user?.targetRole || 'Full Stack Developer');
  const [interviewType, setInterviewType] = useState('Technical');
  const [difficulty, setDifficulty] = useState('Adaptive');
  const [personality, setPersonality] = useState('Professional');
  const [rigor, setRigor] = useState('Standard');
  const [durationMinutes, setDurationMinutes] = useState(20);
  const [totalQuestions, setTotalQuestions] = useState(5);

  const interviewTypes = [
    { id: 'Technical', title: 'Technical Round', desc: 'Languages, data structures, SQL, and architecture.' },
    { id: 'Behavioral', title: 'Behavioral (STAR)', desc: 'Ownership, teamwork, conflict resolution, and growth.' },
    { id: 'HR', title: 'HR & Fit', desc: 'Background, motivation, and role alignment.' },
    { id: 'Mixed', title: 'Mixed Round', desc: 'Balanced technical and behavioral practice.' },
  ];

  const difficulties = [
    { id: 'Adaptive', title: 'Adaptive (Recommended)', desc: 'Adjusts naturally based on your answers.' },
    { id: 'Easy', title: 'Foundations', desc: 'Core concepts and straightforward prompts.' },
    { id: 'Medium', title: 'Standard', desc: 'Typical mid-level interview depth.' },
    { id: 'Hard', title: 'Deep Dive', desc: 'Edge cases, trade-offs, and scale.' },
  ];

  const personalities = [
    { id: 'Professional', title: 'Balanced', desc: 'Clear, realistic interview tone.' },
    { id: 'Friendly', title: 'Supportive', desc: 'Warm guidance and helpful hints.' },
    { id: 'Strict', title: 'Direct', desc: 'Concise probing with high expectations.' },
  ];

  const handleStart = async (e) => {
    e.preventDefault();
    const interview = await startInterview({
      role,
      interviewType,
      difficulty,
      personality,
      rigor,
      durationMinutes,
      totalQuestions,
    });
    spaNavigate(`/interview/${interview._id}`);
  };

  return (
    <div className="max-w-4xl mx-auto px-5 sm:px-8 py-10 sm:py-12 space-y-8 relative">
      <div className="pointer-events-none absolute -top-10 left-1/2 -translate-x-1/2 w-[680px] h-[220px] bg-sky-500/[0.06] blur-[110px]" />

      {/* Clean Header */}
      <section className="hero-reveal-item space-y-2">
        <p className="text-xs font-medium text-sky-300/85">Mock Interview</p>
        <h1 className="display-headline text-3xl sm:text-4xl font-bold text-white">
          Set Up Your Session
        </h1>
        <p className="text-sm text-slate-400">
          Choose your role, round style, and pace before starting.
        </p>
      </section>

      <form onSubmit={handleStart} className="space-y-6">
        {/* Target Role */}
        <section className="hero-reveal-item p-6 sm:p-7 rounded-3xl bg-white/[0.025] border border-white/[0.07] backdrop-blur-xl space-y-3">
          <label className="text-sm font-medium text-slate-200 block">Target Role</label>
          <input
            type="text"
            required
            value={role}
            onChange={(e) => setRole(e.target.value)}
            placeholder="e.g. Full Stack Developer, Backend Engineer, Product Manager"
            className="w-full px-4 py-3 rounded-2xl bg-white/[0.03] border border-white/[0.08] text-slate-100 text-xs sm:text-sm focus:outline-none focus:border-sky-400/50"
          />
        </section>

        {/* Round Type */}
        <section className="hero-reveal-item p-6 sm:p-7 rounded-3xl bg-white/[0.025] border border-white/[0.07] backdrop-blur-xl space-y-4">
          <p className="text-sm font-medium text-slate-200">Round Type</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {interviewTypes.map((t) => {
              const active = interviewType === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setInterviewType(t.id)}
                  className={`p-4 rounded-2xl text-left border transition-all cursor-pointer ${
                    active
                      ? 'bg-sky-500/[0.12] border-sky-400/35 text-white'
                      : 'bg-white/[0.02] border-white/[0.06] text-slate-300 hover:bg-white/[0.05]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-xs sm:text-sm text-white">{t.title}</span>
                    {active && <Check className="w-4 h-4 text-sky-300 shrink-0" />}
                  </div>
                  <p className="text-xs text-slate-400 mt-1">{t.desc}</p>
                </button>
              );
            })}
          </div>
        </section>

        {/* Difficulty */}
        <section className="hero-reveal-item p-6 sm:p-7 rounded-3xl bg-white/[0.025] border border-white/[0.07] backdrop-blur-xl space-y-4">
          <p className="text-sm font-medium text-slate-200">Difficulty</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {difficulties.map((d) => {
              const active = difficulty === d.id;
              return (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => setDifficulty(d.id)}
                  className={`p-4 rounded-2xl text-left border transition-all flex items-center justify-between cursor-pointer ${
                    active
                      ? 'bg-sky-500/[0.12] border-sky-400/35 text-white'
                      : 'bg-white/[0.02] border-white/[0.06] text-slate-300 hover:bg-white/[0.05]'
                  }`}
                >
                  <div>
                    <span className="font-medium text-xs sm:text-sm text-white">{d.title}</span>
                    <p className="text-xs text-slate-400 mt-0.5">{d.desc}</p>
                  </div>
                  {active && <Check className="w-4 h-4 text-sky-300 shrink-0 ml-2" />}
                </button>
              );
            })}
          </div>
        </section>

        {/* Interviewer Style */}
        <section className="hero-reveal-item p-6 sm:p-7 rounded-3xl bg-white/[0.025] border border-white/[0.07] backdrop-blur-xl space-y-4">
          <p className="text-sm font-medium text-slate-200">Interviewer Tone</p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {personalities.map((p) => {
              const active = personality === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPersonality(p.id)}
                  className={`p-4 rounded-2xl text-left border transition-all cursor-pointer ${
                    active
                      ? 'bg-sky-500/[0.12] border-sky-400/35 text-white'
                      : 'bg-white/[0.02] border-white/[0.06] text-slate-300 hover:bg-white/[0.05]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-xs sm:text-sm text-white">{p.title}</span>
                    {active && <Check className="w-4 h-4 text-sky-300 shrink-0" />}
                  </div>
                  <p className="text-xs text-slate-400 mt-1">{p.desc}</p>
                </button>
              );
            })}
          </div>
        </section>

        {/* Duration, Questions & Rigor */}
        <section className="hero-reveal-item grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-5 rounded-3xl bg-white/[0.025] border border-white/[0.07] backdrop-blur-xl space-y-2">
            <label className="text-xs font-medium text-slate-300 block">Duration</label>
            <select
              value={durationMinutes}
              onChange={(e) => setDurationMinutes(Number(e.target.value))}
              className="w-full px-3 py-2.5 rounded-xl bg-[#070d20] border border-white/[0.08] text-slate-100 text-xs focus:outline-none focus:border-sky-400/50"
            >
              <option value={10}>10 Minutes</option>
              <option value={20}>20 Minutes</option>
              <option value={30}>30 Minutes</option>
              <option value={45}>45 Minutes</option>
            </select>
          </div>

          <div className="p-5 rounded-3xl bg-white/[0.025] border border-white/[0.07] backdrop-blur-xl space-y-2">
            <label className="text-xs font-medium text-slate-300 block">Questions</label>
            <select
              value={totalQuestions}
              onChange={(e) => setTotalQuestions(Number(e.target.value))}
              className="w-full px-3 py-2.5 rounded-xl bg-[#070d20] border border-white/[0.08] text-slate-100 text-xs focus:outline-none focus:border-sky-400/50"
            >
              <option value={5}>5 Questions</option>
              <option value={10}>10 Questions</option>
              <option value={15}>15 Questions</option>
            </select>
          </div>

          <div className="p-5 rounded-3xl bg-white/[0.025] border border-white/[0.07] backdrop-blur-xl space-y-2">
            <label className="text-xs font-medium text-slate-300 block">Evaluation Depth</label>
            <div className="grid grid-cols-2 gap-1.5">
              {['Standard', 'Bar Raiser'].map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRigor(r)}
                  className={`py-2 rounded-xl text-xs font-medium border transition-all cursor-pointer ${
                    rigor === r
                      ? 'bg-sky-500/15 text-sky-200 border-sky-400/35'
                      : 'bg-white/[0.02] border-white/[0.06] text-slate-400 hover:text-white'
                  }`}
                >
                  {r === 'Bar Raiser' ? 'Strict' : 'Standard'}
                </button>
              ))}
            </div>
          </div>
        </section>

        <div className="pt-2">
          <button
            type="submit"
            disabled={isAiThinking}
            className="w-full py-3.5 lumine-pill-primary text-sm font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            {isAiThinking ? 'Preparing Interview...' : 'Start Interview'}
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </form>
    </div>
  );
}
