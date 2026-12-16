import React from 'react';
import SpaLink from './SpaLink.jsx';

export default function Footer() {
  return (
    <footer className="bg-[#02040b]/55 backdrop-blur-md border-t border-white/[0.06] pt-14 pb-10 relative z-10 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
          {/* Brand */}
          <div className="space-y-3 md:col-span-1">
            <SpaLink to="/" className="inline-flex items-center gap-2 group">
              <span className="text-sky-400 text-sm">✦</span>
              <span className="font-semibold text-[15px] text-white tracking-tight">AI Coach</span>
            </SpaLink>
            <p className="text-xs text-slate-400 leading-relaxed max-w-xs">
              Smart mock interviews, real-time feedback, and effortless preparation.
            </p>
          </div>

          {/* Core Modules */}
          <div>
            <h4 className="text-xs font-semibold text-slate-200 uppercase tracking-wider mb-4">
              Platform
            </h4>
            <ul className="space-y-2.5 text-xs text-slate-400">
              <li>
                <SpaLink to="/interview/setup" className="hover:text-white transition-colors">
                  Mock Interview
                </SpaLink>
              </li>
              <li>
                <SpaLink to="/coding" className="hover:text-white transition-colors">
                  Coding Studio
                </SpaLink>
              </li>
              <li>
                <SpaLink to="/practice" className="hover:text-white transition-colors">
                  Daily Practice
                </SpaLink>
              </li>
            </ul>
          </div>

          {/* Preparation */}
          <div>
            <h4 className="text-xs font-semibold text-slate-200 uppercase tracking-wider mb-4">
              Resources
            </h4>
            <ul className="space-y-2.5 text-xs text-slate-400">
              <li>
                <SpaLink to="/questions" className="hover:text-white transition-colors">
                  Question Bank
                </SpaLink>
              </li>
              <li>
                <SpaLink to="/progress" className="hover:text-white transition-colors">
                  Progress Overview
                </SpaLink>
              </li>
              <li>
                <SpaLink to="/settings" className="hover:text-white transition-colors">
                  Preferences
                </SpaLink>
              </li>
            </ul>
          </div>

          {/* Account */}
          <div>
            <h4 className="text-xs font-semibold text-slate-200 uppercase tracking-wider mb-4">
              Get Started
            </h4>
            <ul className="space-y-2.5 text-xs text-slate-400">
              <li>
                <SpaLink to="/login" className="hover:text-white transition-colors">
                  Sign In
                </SpaLink>
              </li>
              <li>
                <SpaLink to="/signup" className="hover:text-white transition-colors">
                  Create Account
                </SpaLink>
              </li>
              <li>
                <SpaLink to="/dashboard" className="hover:text-white transition-colors">
                  Candidate Workspace
                </SpaLink>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/[0.06] pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-4">
          <p>© 2026 AI Coach. All rights reserved.</p>
          <p className="text-slate-500">Calm, focused interview preparation.</p>
        </div>
      </div>
    </footer>
  );
}
