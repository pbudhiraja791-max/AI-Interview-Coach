import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { User, Briefcase, Check, Save } from 'lucide-react';

export default function ProfilePage() {
  const { user, updateUserProfile } = useAuth();

  const [formData, setFormData] = useState({
    name: user?.name || 'Parth',
    targetRole: user?.targetRole || 'Full Stack Developer',
    experienceLevel: user?.experienceLevel || '1-3 years',
    skills: user?.skills?.join(', ') || 'React, Node.js, Java, SQL, TypeScript, System Design',
    interviewGoals:
      user?.interviewGoals?.join(', ') ||
      'Master System Design, Improve STAR behavioral stories',
  });

  const [isSaved, setIsSaved] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await updateUserProfile({
        name: formData.name,
        targetRole: formData.targetRole,
        experienceLevel: formData.experienceLevel,
        skills: formData.skills
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        interviewGoals: formData.interviewGoals
          .split(',')
          .map((g) => g.trim())
          .filter(Boolean),
      });
      setIsSaved(true);
      setTimeout(() => setIsSaved(false), 3000);
    } catch (err) {
      alert(err.message || 'Profile update failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-5 sm:px-8 py-10 sm:py-12 space-y-8 relative">
      <div className="pointer-events-none absolute -top-10 left-1/2 -translate-x-1/2 w-[680px] h-[220px] bg-sky-500/[0.06] blur-[110px]" />

      <section className="hero-reveal-item space-y-2">
        <p className="text-xs font-medium text-sky-300/85">Profile</p>
        <h1 className="display-headline text-3xl sm:text-4xl font-bold text-white">
          Your Profile
        </h1>
        <p className="text-sm text-slate-400">
          Keep your target role, skills, and goals up to date for tailored mock interviews.
        </p>
      </section>

      <form
        onSubmit={handleSubmit}
        className="hero-reveal-item p-6 sm:p-8 rounded-3xl bg-white/[0.025] border border-white/[0.07] backdrop-blur-xl space-y-6"
      >
        {isSaved && (
          <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-400/20 text-emerald-300 text-xs font-medium flex items-center gap-2">
            <Check className="w-4 h-4 text-emerald-400" />
            Profile saved. Upcoming interviews will adapt to these details.
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-300">Full Name</label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/[0.03] border border-white/[0.08] text-slate-100 text-xs sm:text-sm focus:outline-none focus:border-sky-400/50"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-300">Target Role</label>
            <div className="relative">
              <Briefcase className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
              <input
                type="text"
                required
                value={formData.targetRole}
                onChange={(e) => setFormData({ ...formData, targetRole: e.target.value })}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/[0.03] border border-white/[0.08] text-slate-100 text-xs sm:text-sm focus:outline-none focus:border-sky-400/50"
              />
            </div>
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-medium text-slate-300">Experience Level</label>
          <select
            value={formData.experienceLevel}
            onChange={(e) => setFormData({ ...formData, experienceLevel: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#070d20] border border-white/[0.08] text-slate-100 text-xs sm:text-sm focus:outline-none focus:border-sky-400/50"
          >
            <option value="Student">Student</option>
            <option value="Fresher">Fresher (0 exp)</option>
            <option value="0-1 years">0-1 years</option>
            <option value="1-3 years">1-3 years</option>
            <option value="3+ years">3+ years (Senior)</option>
          </select>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-medium text-slate-300">Skills (comma separated)</label>
          <input
            type="text"
            value={formData.skills}
            onChange={(e) => setFormData({ ...formData, skills: e.target.value })}
            placeholder="React, Node.js, Java, SQL, System Design..."
            className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.03] border border-white/[0.08] text-slate-100 text-xs sm:text-sm focus:outline-none focus:border-sky-400/50"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-medium text-slate-300">Focus Goals</label>
          <textarea
            rows={3}
            value={formData.interviewGoals}
            onChange={(e) => setFormData({ ...formData, interviewGoals: e.target.value })}
            placeholder="e.g. Master System Design, improve STAR stories..."
            className="w-full p-3.5 rounded-xl bg-white/[0.03] border border-white/[0.08] text-slate-100 text-xs sm:text-sm focus:outline-none focus:border-sky-400/50 leading-relaxed"
          />
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            disabled={loading}
            className="lumine-pill-primary px-6 py-2.5 text-xs sm:text-sm inline-flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <Save className="w-3.5 h-3.5" />
            {loading ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  );
}
