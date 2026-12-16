import React, { useState, useEffect } from 'react';
import { api } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useSpaNavigate } from '../utils/useSpaNavigate.js';
import {
  Search,
  Bookmark,
  BookmarkCheck,
  ChevronDown,
  ChevronUp,
  Zap
} from 'lucide-react';

export default function QuestionBankPage() {
  const { isAuthenticated } = useAuth();
  const spaNavigate = useSpaNavigate();
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('All');
  const [topic, setTopic] = useState('All');
  const [difficulty, setDifficulty] = useState('All');
  const [search, setSearch] = useState('');
  const [showOnlyBookmarked, setShowOnlyBookmarked] = useState(false);
  const [expandedQuestion, setExpandedQuestion] = useState({});

  const categories = [
    { id: 'All', label: 'All' },
    { id: 'Technical', label: 'Technical' },
    { id: 'Behavioral', label: 'Behavioral' },
    { id: 'HR', label: 'HR & Fit' },
  ];

  const topics = [
    'All',
    'Java',
    'OOP',
    'JavaScript',
    'React',
    'Node.js',
    'DBMS & SQL',
    'System Design',
    'DSA',
    'Behavioral',
    'HR',
  ];

  useEffect(() => {
    async function loadQuestions() {
      setLoading(true);
      try {
        if (showOnlyBookmarked && isAuthenticated) {
          const res = await api.questions.getBookmarked();
          setQuestions(res.questions || []);
        } else {
          const res = await api.questions.getAll({
            category: category !== 'All' ? category : undefined,
            topic: topic !== 'All' ? topic : undefined,
            difficulty: difficulty !== 'All' ? difficulty : undefined,
            search: search.trim() || undefined,
          });
          const list = res.questions || [];
          setQuestions(showOnlyBookmarked ? list.filter((q) => q.isBookmarked) : list);
        }
      } catch (err) {
        console.error('Could not fetch questions:', err);
      } finally {
        setLoading(false);
      }
    }
    loadQuestions();
  }, [category, topic, difficulty, search, showOnlyBookmarked, isAuthenticated]);

  const handleToggleBookmark = async (id) => {
    if (!isAuthenticated) {
      setQuestions((prev) =>
        prev.map((q) => (q.id === id ? { ...q, isBookmarked: !q.isBookmarked } : q))
      );
      return;
    }
    try {
      const res = await api.questions.toggleBookmark(id);
      setQuestions((prev) =>
        prev.map((q) => (q.id === id ? { ...q, isBookmarked: res.bookmarked } : q))
      );
    } catch (err) {
      console.error('Bookmark toggle error:', err);
    }
  };

  const toggleExpand = (id) => {
    setExpandedQuestion((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handlePractice = (q) => {
    spaNavigate('/practice', {
      state: {
        customQuestion: q.question,
        customTopic: q.topic,
      },
    });
  };

  const resetFilters = () => {
    setCategory('All');
    setTopic('All');
    setDifficulty('All');
    setSearch('');
    setShowOnlyBookmarked(false);
  };

  return (
    <div className="max-w-6xl mx-auto px-5 sm:px-8 py-10 sm:py-12 space-y-8 relative">
      <div className="pointer-events-none absolute -top-10 left-1/2 -translate-x-1/2 w-[720px] h-[240px] bg-sky-500/[0.06] blur-[110px]" />

      {/* Clean Header */}
      <section className="hero-reveal-item flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-2">
          <p className="text-xs font-medium text-sky-300/85">Questions</p>
          <h1 className="display-headline text-3xl sm:text-4xl font-bold text-white">
            Question Bank
          </h1>
          <p className="text-sm text-slate-400">
            Browse Technical, Behavioral, and HR interview questions with clear model answers.
          </p>
        </div>

        <span className="text-xs text-slate-400 tabular-nums">
          {loading ? 'Loading...' : `${questions.length} question${questions.length === 1 ? '' : 's'}`}
        </span>
      </section>

      {/* Category Pills + Search & Filters */}
      <section className="hero-reveal-item p-5 sm:p-6 rounded-3xl bg-white/[0.025] border border-white/[0.07] backdrop-blur-xl space-y-4">
        {/* Category Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {categories.map((cat) => {
              const active = category === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    setCategory(cat.id);
                    if (cat.id !== 'All') setTopic('All');
                  }}
                  className={`px-4 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer ${
                    active
                      ? 'bg-white text-[#030712] font-semibold shadow-[0_0_20px_rgba(255,255,255,0.22)]'
                      : 'bg-white/[0.04] text-slate-300 border border-white/[0.08] hover:bg-white/[0.09] hover:text-white'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setShowOnlyBookmarked(!showOnlyBookmarked)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-medium border inline-flex items-center gap-1.5 transition-all cursor-pointer ${
              showOnlyBookmarked
                ? 'bg-sky-500/15 text-sky-200 border-sky-400/35'
                : 'bg-white/[0.03] border-white/[0.08] text-slate-300 hover:text-white'
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" />
            {showOnlyBookmarked ? 'Saved Only' : 'Saved'}
          </button>
        </div>

        {/* Search, Topic & Difficulty */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="lg:col-span-2 relative">
            <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-2.5" />
            <input
              type="text"
              placeholder="Search topics, concepts, or keywords..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-xl bg-white/[0.03] border border-white/[0.08] text-slate-100 placeholder:text-slate-500 text-xs focus:outline-none focus:border-sky-400/50 transition-colors"
            />
          </div>

          <select
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            aria-label="Filter by topic"
            className="w-full px-3.5 py-2 rounded-xl bg-[#070d20] border border-white/[0.08] text-slate-200 text-xs focus:outline-none focus:border-sky-400/50"
          >
            <option value="All">All Topics</option>
            {topics.slice(1).map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>

          <select
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value)}
            aria-label="Filter by difficulty"
            className="w-full px-3.5 py-2 rounded-xl bg-[#070d20] border border-white/[0.08] text-slate-200 text-xs focus:outline-none focus:border-sky-400/50"
          >
            <option value="All">All Levels</option>
            <option value="Easy">Easy</option>
            <option value="Medium">Medium</option>
            <option value="Hard">Hard</option>
          </select>
        </div>
      </section>

      {/* Questions Feed */}
      {loading ? (
        <div className="py-16 flex justify-center">
          <div className="w-7 h-7 rounded-full border-2 border-sky-400 border-t-transparent animate-spin" />
        </div>
      ) : questions.length > 0 ? (
        <section className="space-y-4">
          {questions.map((q) => {
            const isExpanded = Boolean(expandedQuestion[q.id]);
            return (
              <article
                key={q.id}
                className="p-6 rounded-3xl bg-white/[0.025] border border-white/[0.07] hover:border-white/[0.15] backdrop-blur-xl transition-all space-y-4"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="px-2.5 py-0.5 rounded-full bg-sky-500/10 border border-sky-400/20 text-sky-300 font-medium">
                      {q.topic}
                    </span>
                    <span className="text-slate-400">{q.category}</span>
                    <span className="text-slate-600">·</span>
                    <span className="text-slate-400">{q.difficulty}</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleToggleBookmark(q.id)}
                    className="p-1.5 text-slate-400 hover:text-sky-300 transition-colors cursor-pointer"
                    aria-label={q.isBookmarked ? 'Remove bookmark' : 'Save question'}
                  >
                    {q.isBookmarked ? (
                      <BookmarkCheck className="w-4 h-4 text-sky-300" />
                    ) : (
                      <Bookmark className="w-4 h-4" />
                    )}
                  </button>
                </div>

                <h2 className="text-sm sm:text-base font-semibold text-white leading-relaxed">
                  {q.question}
                </h2>

                {q.expectedConcepts && q.expectedConcepts.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {q.expectedConcepts.map((concept, idx) => (
                      <span
                        key={idx}
                        className="text-[11px] px-2.5 py-0.5 rounded-full bg-white/[0.03] border border-white/[0.06] text-slate-400"
                      >
                        {concept}
                      </span>
                    ))}
                  </div>
                )}

                {isExpanded && (
                  <div className="pt-3 border-t border-white/[0.06] space-y-3 text-xs sm:text-[13px]">
                    <div className="p-4 rounded-2xl bg-sky-500/[0.05] border border-sky-400/15 space-y-1.5">
                      <p className="text-[11px] font-medium text-sky-300">Example Answer</p>
                      <p className="text-slate-200 leading-relaxed">{q.sampleAnswer}</p>
                    </div>

                    {q.followUps && q.followUps.length > 0 && (
                      <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/[0.05] space-y-1.5">
                        <p className="text-[11px] font-medium text-slate-400">
                          Common Follow-Ups
                        </p>
                        <ul className="space-y-1 text-slate-300">
                          {q.followUps.map((fu, idx) => (
                            <li key={idx} className="flex items-start gap-2">
                              <span className="text-sky-400">·</span>
                              <span>{fu}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}

                <div className="flex items-center justify-between pt-2 border-t border-white/[0.05] text-xs">
                  <button
                    type="button"
                    onClick={() => toggleExpand(q.id)}
                    className="text-slate-400 hover:text-white inline-flex items-center gap-1.5 font-medium transition-colors cursor-pointer"
                  >
                    {isExpanded ? 'Hide Answer' : 'View Example Answer'}
                    {isExpanded ? (
                      <ChevronUp className="w-3.5 h-3.5" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => handlePractice(q)}
                    className="px-4 py-1.5 rounded-full lumine-pill-secondary text-xs inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Zap className="w-3.5 h-3.5 text-sky-300" />
                    Practice This
                  </button>
                </div>
              </article>
            );
          })}
        </section>
      ) : (
        <div className="p-12 rounded-3xl bg-white/[0.025] border border-white/[0.07] backdrop-blur-xl text-center space-y-3">
          <p className="text-sm text-slate-400">No questions matched your filters.</p>
          <button
            type="button"
            onClick={resetFilters}
            className="lumine-pill-secondary px-5 py-2 text-xs cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      )}
    </div>
  );
}
