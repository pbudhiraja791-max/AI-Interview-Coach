import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { useSpaNavigate } from '../../utils/useSpaNavigate.js';
import SpaLink from './SpaLink.jsx';
import {
  Zap,
  User,
  Settings,
  LogOut,
  ChevronDown,
  Menu,
  X,
  Bot,
  Layers,
  Code,
  TrendingUp
} from 'lucide-react';

export default function Navbar() {
  const { user, isAuthenticated, logout, demoLogin } = useAuth();
  const spaNavigate = useSpaNavigate();
  const location = useLocation();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLogout = () => {
    logout();
    spaNavigate('/login');
  };

  const workspaceLinks = [
    { name: 'Dashboard', path: '/dashboard', icon: Layers },
    { name: 'Mock Interview', path: '/interview/setup', icon: Bot },
    { name: 'Coding', path: '/coding', icon: Code },
    { name: 'Practice', path: '/practice', icon: Zap },
    { name: 'Questions', path: '/questions', icon: Layers },
    { name: 'Progress', path: '/progress', icon: TrendingUp }
  ];

  const isAuthPage = ['/login', '/signup', '/forgot-password'].includes(location.pathname);
  const isLanding = location.pathname === '/';

  // Transparent floating navbar over hero (matching reference image),
  // subtle dark glass when scrolled or inside workspace routes.
  const headerSurface =
    isLanding && !scrolled && !mobileMenuOpen
      ? 'bg-transparent border-transparent'
      : 'bg-[#020510]/80 backdrop-blur-xl border-b border-white/[0.06]';

  // On the landing page, keep the exact 4-link minimalist top bar from the reference image
  // regardless of demo sign-in state.
  const showWorkspaceNav = isAuthenticated && !isLanding;

  return (
    <header
      className={`spa-header-anchor fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${headerSurface}`}
    >
      <div className="max-w-[1380px] mx-auto px-6 sm:px-10 lg:px-12">
        <div className="flex items-center justify-between h-16 sm:h-[72px]">
          {/* Minimalist Brand Text — Always returns to Homepage */}
          <SpaLink
            to="/"
            className="text-[15px] font-semibold tracking-[-0.02em] text-white hover:text-sky-200 transition-colors shrink-0"
          >
            AI Coach
          </SpaLink>

          {/* Right-Aligned Navigation */}
          {showWorkspaceNav ? (
            <div className="flex items-center gap-6">
              <nav className="hidden lg:flex items-center gap-6 text-[13px]">
                {workspaceLinks.map((link) => {
                  const isActive =
                    location.pathname === link.path ||
                    location.pathname.startsWith(link.path + '/');
                  return (
                    <SpaLink
                      key={link.name}
                      to={link.path}
                      className={`transition-colors ${
                        isActive
                          ? 'text-white font-medium'
                          : 'text-slate-300/80 hover:text-white font-normal'
                      }`}
                    >
                      {link.name}
                    </SpaLink>
                  );
                })}
              </nav>

              {/* Clean Minimal Profile Trigger */}
              <div className="relative">
                <button
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="flex items-center gap-1.5 text-[13px] font-medium text-slate-200 hover:text-white transition-colors"
                >
                  <span className="w-6 h-6 rounded-full bg-white/10 border border-white/15 flex items-center justify-center text-[11px] font-semibold text-white">
                    {user?.name ? user.name.charAt(0).toUpperCase() : 'P'}
                  </span>
                  <span className="hidden sm:inline">{user?.name || 'Parth'}</span>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                </button>

                {dropdownOpen && (
                  <div
                    className="absolute right-0 mt-3 w-52 rounded-2xl bg-[#070c1e]/95 border border-white/10 shadow-2xl py-1 z-50 backdrop-blur-2xl"
                    onClick={() => setDropdownOpen(false)}
                  >
                    <div className="px-4 py-2.5 border-b border-white/[0.06]">
                      <p className="text-xs font-semibold text-white">{user?.name}</p>
                      <p className="text-[11px] text-slate-400 truncate">{user?.email}</p>
                    </div>
                    <SpaLink
                      to="/profile"
                      className="flex items-center gap-2 px-4 py-2 text-xs text-slate-300 hover:text-white hover:bg-white/[0.05] transition-colors"
                    >
                      <User className="w-3.5 h-3.5 text-sky-400" />
                      My Profile
                    </SpaLink>
                    <SpaLink
                      to="/settings"
                      className="flex items-center gap-2 px-4 py-2 text-xs text-slate-300 hover:text-white hover:bg-white/[0.05] transition-colors"
                    >
                      <Settings className="w-3.5 h-3.5 text-sky-400" />
                      Settings
                    </SpaLink>
                    <div className="border-t border-white/[0.06] my-1" />
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2 px-4 py-2 text-xs text-rose-400 hover:bg-rose-500/10 transition-colors text-left"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      Sign Out
                    </button>
                  </div>
                )}
              </div>

              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                aria-label="Toggle navigation menu"
                className="lg:hidden p-1.5 rounded-lg text-slate-300 hover:text-white"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-6">
              <nav className="hidden sm:flex items-center gap-7 md:gap-8 text-[13px] font-normal text-slate-200/85">
                <SpaLink to="/#features" className="hover:text-white transition-colors">
                  Features
                </SpaLink>
                <SpaLink to="/practice" className="hover:text-white transition-colors">
                  Practice
                </SpaLink>
                <SpaLink to="/questions" className="hover:text-white transition-colors">
                  Questions
                </SpaLink>
                {isAuthenticated ? (
                  <SpaLink
                    to="/dashboard"
                    className="text-slate-100 hover:text-white transition-colors font-medium"
                  >
                    Dashboard
                  </SpaLink>
                ) : (
                  !isAuthPage && (
                    <button
                      type="button"
                      onClick={async () => {
                        await demoLogin();
                        spaNavigate('/dashboard');
                      }}
                      className="text-slate-100 hover:text-white transition-colors font-normal cursor-pointer"
                    >
                      Get Started
                    </button>
                  )
                )}
              </nav>

              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                aria-label="Toggle navigation menu"
                className="sm:hidden p-1.5 rounded-lg text-slate-300 hover:text-white"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-[#04091b]/95 backdrop-blur-2xl border-b border-white/10 px-6 pt-3 pb-6 space-y-3">
          {isAuthenticated ? (
            <>
              <div className="grid grid-cols-2 gap-2 pb-3 border-b border-white/10">
                {workspaceLinks.map((link) => {
                  const Icon = link.icon;
                  return (
                    <SpaLink
                      key={link.name}
                      to={link.path}
                      onClick={() => setMobileMenuOpen(false)}
                      className="flex items-center gap-2 p-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs font-medium text-slate-200 hover:bg-white/[0.08]"
                    >
                      <Icon className="w-4 h-4 text-sky-400" />
                      {link.name}
                    </SpaLink>
                  );
                })}
              </div>
              <div className="pt-2 flex justify-between items-center text-xs text-slate-400">
                <span>
                  Signed in as <b>{user?.name}</b>
                </span>
                <button onClick={handleLogout} className="text-rose-400 font-semibold">
                  Sign Out
                </button>
              </div>
            </>
          ) : (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-2 pb-3 border-b border-white/10">
                <SpaLink
                  to="/#features"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2 p-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs font-medium text-slate-200"
                >
                  Features
                </SpaLink>
                <SpaLink
                  to="/questions"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2 p-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs font-medium text-slate-200"
                >
                  Questions
                </SpaLink>
                <SpaLink
                  to="/coding"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2 p-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs font-medium text-slate-200"
                >
                  Coding
                </SpaLink>
                <SpaLink
                  to="/practice"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2 p-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs font-medium text-slate-200"
                >
                  Practice
                </SpaLink>
              </div>
              <div className="flex flex-col gap-2 pt-1">
                <button
                  onClick={async () => {
                    setMobileMenuOpen(false);
                    await demoLogin();
                    spaNavigate('/dashboard');
                  }}
                  className="w-full text-center py-2.5 rounded-full lumine-pill-primary text-xs font-semibold"
                >
                  Get Started For Free
                </button>
                <SpaLink
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center py-2 rounded-full bg-white/[0.05] border border-white/10 text-slate-200 text-xs font-medium"
                >
                  Sign In
                </SpaLink>
              </div>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
