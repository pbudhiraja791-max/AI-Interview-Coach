import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { useSpaNavigate } from '../utils/useSpaNavigate.js';
import SpaLink from '../components/common/SpaLink.jsx';
import HeroWaveCanvas from '../components/common/HeroWaveCanvas.jsx';
import {
  Bot,
  Sparkles,
  Zap,
  Target,
  Code,
  TrendingUp,
  CheckCircle2,
  ShieldCheck,
  Award,
  ChevronRight,
  Layers,
  Pause,
  Play,
  MessageSquare
} from 'lucide-react';

export default function LandingPage({
  introReady = true,
  motionPaused: controlledPaused,
  onToggleMotion,
}) {
  const { demoLogin } = useAuth();
  const spaNavigate = useSpaNavigate();
  const [localPaused, setLocalPaused] = useState(false);

  const motionPaused = controlledPaused ?? localPaused;
  const toggleMotion = onToggleMotion ?? (() => setLocalPaused((prev) => !prev));

  const handleDemoStart = async () => {
    await demoLogin();
    spaNavigate('/dashboard');
  };

  const scrollToHowItWorks = (e) => {
    e.preventDefault();
    const target = document.getElementById('how-it-works');
    target?.scrollIntoView({ behavior: 'smooth' });
  };

  const features = [
    {
      title: 'Realistic Rounds',
      desc: 'Practice conversations tailored to your role and experience.',
      icon: Bot,
      to: '/interview/setup',
    },
    {
      title: 'Coding Space',
      desc: 'Write and run solutions in a calm, distraction-free editor.',
      icon: Code,
      to: '/coding',
    },
    {
      title: 'Clear Feedback',
      desc: 'See what landed well and how to sharpen your answers.',
      icon: ShieldCheck,
      to: '/progress',
    },
    {
      title: 'Adaptive Pace',
      desc: 'Follow-ups adjust naturally as you build confidence.',
      icon: TrendingUp,
      to: '/interview/setup',
    },
    {
      title: 'Honest Perspective',
      desc: 'Understand how hiring managers hear your tone and clarity.',
      icon: Sparkles,
      to: '/questions',
    },
    {
      title: 'Focused Drills',
      desc: 'Short daily exercises to strengthen key interview topics.',
      icon: Zap,
      to: '/practice',
    },
  ];

  const steps = [
    {
      step: '01',
      title: 'Choose Your Role',
      desc: 'Pick the position you are preparing for in seconds.',
      icon: Target,
    },
    {
      step: '02',
      title: 'Practice Naturally',
      desc: 'Speak or write through guided mock questions at your pace.',
      icon: MessageSquare,
    },
    {
      step: '03',
      title: 'Walk In Ready',
      desc: 'Review clear notes and watch your confidence grow.',
      icon: Award,
    },
  ];

  return (
    <div className="min-h-screen bg-transparent text-slate-100 overflow-x-clip relative">
      {/* =========================================================================
          ANIMATED COSMIC WAVE HERO (Full-Bleed Under Transparent Navbar)
          ========================================================================= */}
      <section className="relative min-h-screen flex flex-col justify-between pt-28 pb-10 md:pt-36 md:pb-12 overflow-hidden">
        <HeroWaveCanvas paused={motionPaused} />

        {/* Ambient Motion Pause/Play Control (WCAG 2.2.2) */}
        <button
          type="button"
          onClick={toggleMotion}
          aria-label={motionPaused ? 'Play background animation' : 'Pause background animation'}
          className="absolute bottom-5 right-5 z-20 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-medium text-slate-300/80 bg-white/[0.05] border border-white/10 hover:bg-white/[0.12] hover:text-white transition-colors backdrop-blur-md"
        >
          {motionPaused ? <Play className="w-3 h-3" /> : <Pause className="w-3 h-3" />}
          <span className="hidden sm:inline">{motionPaused ? 'Play motion' : 'Pause motion'}</span>
        </button>

        {/* Center Hero Typography & CTAs */}
        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 text-center my-auto pb-28 sm:pb-32">
          {introReady && (
            <div className="space-y-6 stagger-group">
              <h1 className="hero-reveal-item display-headline text-[2.65rem] sm:text-6xl md:text-[4.5rem] font-bold text-white">
                Ace Your Next <br />
                Interview With AI.
              </h1>

              <p className="hero-reveal-item text-sm sm:text-base md:text-[17px] text-slate-300/90 leading-relaxed max-w-lg mx-auto font-normal">
                Smarter practice, realistic mock rounds, and instant feedback—effortlessly guided by AI.
              </p>

              <div className="hero-reveal-item flex flex-wrap items-center justify-center gap-3.5 pt-2">
                <a
                  href="#how-it-works"
                  onClick={scrollToHowItWorks}
                  className="lumine-pill-secondary px-6 py-3 text-xs sm:text-sm inline-flex items-center justify-center"
                >
                  See How It Works
                </a>
                <button
                  type="button"
                  onClick={handleDemoStart}
                  className="lumine-pill-primary px-6 py-3 text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 group cursor-pointer"
                >
                  Get Started For Free
                  <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Bottom Horizon Trust Strip (Matching Screenshot 2 Footer Anchor) */}
        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 w-full text-center space-y-4">
          <p className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-300/75">
            BUILT FOR EVERY INTERVIEW STAGE
          </p>
          <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-xs sm:text-sm font-medium text-slate-200/90">
            <span className="inline-flex items-center gap-2">
              <Bot className="w-4 h-4 text-sky-300" />
              Mock Rounds
            </span>
            <span className="inline-flex items-center gap-2">
              <Code className="w-4 h-4 text-sky-300" />
              Live Coding
            </span>
            <span className="inline-flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-sky-300" />
              Instant Feedback
            </span>
            <span className="inline-flex items-center gap-2">
              <Layers className="w-4 h-4 text-sky-300" />
              Question Bank
            </span>
          </div>
        </div>
      </section>

      {/* =========================================================================
          CALM INTERVIEW PREVIEW (Scroll-Driven Reveal)
          ========================================================================= */}
      <section className="py-20 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="scroll-reveal-card rounded-3xl lumine-preview-card p-5 sm:p-8 relative overflow-hidden">
          <div className="flex items-center justify-between border-b border-white/[0.08] pb-4 mb-6">
            <div className="flex items-center gap-2.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              <span className="text-xs font-medium text-slate-300">Live Practice Session</span>
            </div>
            <span className="text-[11px] font-medium text-sky-300 bg-sky-500/10 border border-sky-400/20 px-3 py-1 rounded-full">
              Product & Engineering
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
            <div className="p-5 rounded-2xl bg-white/[0.02] border border-white/[0.07] flex flex-col items-center text-center space-y-3">
              <div className="w-16 h-16 rounded-full bg-sky-500/10 border border-sky-400/30 flex items-center justify-center shadow-[0_0_24px_rgba(56,189,248,0.22)]">
                <Bot className="w-7 h-7 text-sky-300" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-white">Sarah Chen</h3>
                <p className="text-xs text-slate-400">AI Interviewer</p>
              </div>
            </div>

            <div className="md:col-span-2 space-y-3.5">
              <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/[0.08] space-y-1.5">
                <p className="text-[11px] font-medium text-sky-300">Question</p>
                <p className="text-sm text-slate-100 leading-relaxed">
                  "Tell me about a time you solved a difficult problem under a tight deadline."
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-emerald-950/20 border border-emerald-500/20 text-xs">
                <span className="text-emerald-300 font-medium flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  Clear structure and strong measurable outcome
                </span>
                <span className="text-sky-300 font-medium">9 / 10 Readiness</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          CLEAN METRICS STRIP
          ========================================================================= */}
      <section className="border-y border-white/[0.06] bg-[#02040b]/35 backdrop-blur-sm py-14 relative z-10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 text-center stagger-group">
            <div className="scroll-reveal-card space-y-1.5">
              <div className="text-3xl sm:text-4xl font-bold tracking-tight lumine-gradient-text">
                10K+
              </div>
              <p className="text-sm text-slate-300">Practice Questions</p>
            </div>
            <div className="scroll-reveal-card space-y-1.5">
              <div className="text-3xl sm:text-4xl font-bold tracking-tight lumine-gradient-text">
                95%
              </div>
              <p className="text-sm text-slate-300">Actionable Feedback</p>
            </div>
            <div className="scroll-reveal-card space-y-1.5">
              <div className="text-3xl sm:text-4xl font-bold tracking-tight lumine-gradient-text">
                24/7
              </div>
              <p className="text-sm text-slate-300">Always Ready</p>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================================
          FEATURES GRID (Clean & Concise)
          ========================================================================= */}
      <section id="features" className="py-24 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="scroll-reveal-card text-center max-w-xl mx-auto mb-14 space-y-3">
          <h2 className="display-headline text-3xl sm:text-4xl font-bold text-white">
            Built for confidence
          </h2>
          <p className="text-sm sm:text-base text-slate-400">
            Everything you need to practice naturally and walk in prepared.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 stagger-group">
          {features.map((item) => {
            const Icon = item.icon;
            return (
              <SpaLink
                key={item.title}
                to={item.to}
                className="scroll-reveal-card block p-6 rounded-2xl glass-card glass-card-hover space-y-3 group"
              >
                <div className="w-10 h-10 rounded-xl bg-sky-500/10 border border-sky-400/20 flex items-center justify-center text-sky-300 group-hover:scale-105 transition-transform">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-base font-semibold text-white">{item.title}</h3>
                <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">{item.desc}</p>
              </SpaLink>
            );
          })}
        </div>
      </section>

      {/* =========================================================================
          HOW IT WORKS (3 Clean Steps)
          ========================================================================= */}
      <section
        id="how-it-works"
        className="py-24 bg-[#030716]/35 backdrop-blur-sm border-t border-white/[0.06] relative z-10"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="scroll-reveal-card text-center max-w-xl mx-auto mb-14 space-y-3">
            <h2 className="display-headline text-3xl sm:text-4xl font-bold text-white">
              How it works
            </h2>
            <p className="text-sm sm:text-base text-slate-400">
              Three simple steps from preparation to offer.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 stagger-group">
            {steps.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="scroll-reveal-card p-7 rounded-2xl glass-card glass-card-hover space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-2xl font-bold text-sky-400/40 font-mono">
                      {item.step}
                    </span>
                    <Icon className="w-5 h-5 text-sky-300" />
                  </div>
                  <h3 className="text-lg font-semibold text-white">{item.title}</h3>
                  <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* =========================================================================
          FINAL CALL TO ACTION
          ========================================================================= */}
      <section className="py-24 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
        <div className="scroll-reveal-card p-10 sm:p-14 rounded-3xl bg-gradient-to-b from-sky-950/35 via-[#050a1e] to-[#020510] border border-sky-400/20 shadow-[0_0_50px_-12px_rgba(56,189,248,0.25)] space-y-5 relative overflow-hidden">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1/2 h-[1px] bg-gradient-to-r from-transparent via-sky-300/70 to-transparent" />

          <h2 className="display-headline text-3xl sm:text-4xl font-bold text-white">
            Ready when you are.
          </h2>
          <p className="text-sm sm:text-base text-slate-300 max-w-md mx-auto">
            Start practicing for free in less than a minute.
          </p>
          <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleDemoStart}
              className="lumine-pill-primary px-7 py-3 text-sm inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              Get Started For Free
              <ChevronRight className="w-4 h-4" />
            </button>
            <SpaLink to="/signup" className="lumine-pill-secondary px-6 py-3 text-sm">
              Create Account
            </SpaLink>
          </div>
        </div>
      </section>
    </div>
  );
}
