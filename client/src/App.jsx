import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import { InterviewProvider } from './context/InterviewContext.jsx';
import { ThemeProvider } from './context/ThemeContext.jsx';

// Common Components
import Navbar from './components/common/Navbar.jsx';
import Footer from './components/common/Footer.jsx';
import IntroPortalOverlay from './components/common/IntroPortalOverlay.jsx';
import AmbientStarfieldCanvas from './components/common/AmbientStarfieldCanvas.jsx';

// Pages
import LandingPage from './pages/LandingPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import SignupPage from './pages/SignupPage.jsx';
import ForgotPasswordPage from './pages/ForgotPasswordPage.jsx';
import OnboardingPage from './pages/OnboardingPage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import InterviewSetupPage from './pages/InterviewSetupPage.jsx';
import ActiveInterviewPage from './pages/ActiveInterviewPage.jsx';
import InterviewResultsPage from './pages/InterviewResultsPage.jsx';
import JobDescriptionPage from './pages/JobDescriptionPage.jsx';
import CodingInterviewPage from './pages/CodingInterviewPage.jsx';
import PracticePage from './pages/PracticePage.jsx';
import QuestionBankPage from './pages/QuestionBankPage.jsx';
import ProgressPage from './pages/ProgressPage.jsx';
import PreparationPlanPage from './pages/PreparationPlanPage.jsx';
import ProfilePage from './pages/ProfilePage.jsx';
import SettingsPage from './pages/SettingsPage.jsx';

function ScrollAndRevealManager() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const id = hash.replace('#', '');
      const element = document.getElementById(id);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
      }
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [pathname, hash]);

  // Fallback for browsers without native CSS scroll-driven view() timelines
  useEffect(() => {
    const supportsScrollTimeline =
      typeof CSS !== 'undefined' &&
      CSS.supports('(animation-timeline: view()) and (animation-range: entry)');
    const prefersNoMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: no-preference)').matches;

    if (supportsScrollTimeline || !prefersNoMotion) return;

    const cards = Array.from(document.querySelectorAll('.scroll-reveal-card'));
    if (!cards.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.remove('scroll-reveal-fallback-pending');
            entry.target.classList.add('scroll-reveal-fallback-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );

    cards.forEach((card) => {
      const rect = card.getBoundingClientRect();
      if (rect.top > window.innerHeight * 0.95) {
        card.classList.add('scroll-reveal-fallback-pending');
      }
      observer.observe(card);
    });

    return () => observer.disconnect();
  }, [pathname]);

  return null;
}

function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#020510]">
        <div className="w-8 h-8 rounded-full border-4 border-sky-400 border-t-transparent animate-spin" />
      </div>
    );
  }
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

function AppShell({ introDone, setIntroDone }) {
  const { pathname } = useLocation();
  const isLanding = pathname === '/';
  const [motionPaused, setMotionPaused] = useState(false);

  return (
    <>
      {!introDone && (
        <IntroPortalOverlay onComplete={() => setIntroDone(true)} />
      )}

      <div className="min-h-screen flex flex-col bg-[#020510] text-slate-100 selection:bg-sky-500 selection:text-white relative">
        <AmbientStarfieldCanvas paused={motionPaused} />
        <Navbar />
        <main
          id="spa-main-content"
          tabIndex={-1}
          className={`relative z-10 flex-grow spa-page-view focus:outline-none ${isLanding ? '' : 'pt-16 sm:pt-[72px]'}`}
        >
                <Routes>
                  {/* Public Pages */}
                  <Route
                    path="/"
                    element={
                      <LandingPage
                        introReady={introDone}
                        motionPaused={motionPaused}
                        onToggleMotion={() => setMotionPaused((prev) => !prev)}
                      />
                    }
                  />
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/signup" element={<SignupPage />} />
                  <Route path="/forgot-password" element={<ForgotPasswordPage />} />

                  {/* Core Modules - Accessible to all (Guests & Authenticated) */}
                  <Route path="/questions" element={<QuestionBankPage />} />
                  <Route path="/coding" element={<CodingInterviewPage />} />
                  <Route path="/practice" element={<PracticePage />} />
                  <Route path="/job-description" element={<JobDescriptionPage />} />
                  <Route path="/resume" element={<Navigate to="/job-description" replace />} />
                  <Route path="/progress" element={<ProgressPage />} />
                  <Route path="/preparation-plan" element={<PreparationPlanPage />} />

                  {/* Onboarding & Dashboard */}
                  <Route
                    path="/onboarding"
                    element={
                      <ProtectedRoute>
                        <OnboardingPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/dashboard"
                    element={
                      <ProtectedRoute>
                        <DashboardPage />
                      </ProtectedRoute>
                    }
                  />

                  {/* Mock Interview Simulation Flow */}
                  <Route
                    path="/interview/setup"
                    element={
                      <ProtectedRoute>
                        <InterviewSetupPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/interview/:id"
                    element={
                      <ProtectedRoute>
                        <ActiveInterviewPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/interview/:id/results"
                    element={
                      <ProtectedRoute>
                        <InterviewResultsPage />
                      </ProtectedRoute>
                    }
                  />

                  {/* Profile & Settings */}
                  <Route
                    path="/profile"
                    element={
                      <ProtectedRoute>
                        <ProfilePage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/settings"
                    element={
                      <ProtectedRoute>
                        <SettingsPage />
                      </ProtectedRoute>
                    }
                  />

                  {/* Fallback */}
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </main>
              <Footer />
            </div>
    </>
  );
}

export default function App() {
  const [introDone, setIntroDone] = useState(() => {
    if (typeof window === 'undefined') return true;
    return window.location.pathname !== '/';
  });

  return (
    <Router>
      <ScrollAndRevealManager />
      <ThemeProvider>
        <AuthProvider>
          <InterviewProvider>
            <AppShell introDone={introDone} setIntroDone={setIntroDone} />
          </InterviewProvider>
        </AuthProvider>
      </ThemeProvider>
    </Router>
  );
}
