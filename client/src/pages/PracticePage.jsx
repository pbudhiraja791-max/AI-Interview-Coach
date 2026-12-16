import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { api } from '../services/api.js';
import { Sparkles, Send } from 'lucide-react';

export default function PracticePage() {
  const location = useLocation();
  const [topic, setTopic] = useState('Java');
  const [difficulty, setDifficulty] = useState('Medium');
  const [questionText, setQuestionText] = useState(
    'What is the difference between abstraction and encapsulation in object-oriented programming?'
  );
  const [candidateAnswer, setCandidateAnswer] = useState('');
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [evaluation, setEvaluation] = useState(null);

  useEffect(() => {
    if (location.state?.customQuestion) {
      setQuestionText(location.state.customQuestion);
      if (location.state.customTopic) setTopic(location.state.customTopic);
      setEvaluation(null);
    }
  }, [location.state]);

  const sampleDrillQuestions = {
    Java: 'What is the internal working of HashMap in Java 8, and how does treeification handle hash collisions?',
    JavaScript: 'How does the JavaScript event loop prioritize microtasks versus macrotasks?',
    React: 'What is the difference between useMemo and useCallback, and when should you avoid using them?',
    'Node.js': 'How does Node.js handle high concurrency on a single thread, and when can it block?',
    'DBMS & SQL': 'Explain the difference between clustered and non-clustered indexes in SQL databases.',
    'System Design': 'How would you design a distributed rate limiter across multiple backend servers?',
    DSA: 'Compare BFS and DFS and explain when you would choose one over the other.',
    Behavioral: 'Tell me about a time you had to push back on unrealistic deadlines.',
    HR: 'Walk me through your background and what motivated you to pursue this role.',
  };

  const handleTopicChange = (newTopic) => {
    setTopic(newTopic);
    if (sampleDrillQuestions[newTopic]) {
      setQuestionText(sampleDrillQuestions[newTopic]);
    }
    setEvaluation(null);
  };

  const handleSubmitPractice = async (e) => {
    e.preventDefault();
    if (!candidateAnswer.trim()) return;

    setIsEvaluating(true);
    try {
      const res = await api.questions.practiceAnswer({
        questionText,
        candidateAnswer,
        topic,
        difficulty,
      });
      setEvaluation(res.evaluation);
    } catch (err) {
      alert(err.message || 'Evaluation error');
    } finally {
      setIsEvaluating(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-5 sm:px-8 py-10 sm:py-12 space-y-8 relative">
      <div className="pointer-events-none absolute -top-10 left-1/2 -translate-x-1/2 w-[680px] h-[220px] bg-sky-500/[0.06] blur-[110px]" />

      {/* Clean Header */}
      <section className="hero-reveal-item space-y-2">
        <p className="text-xs font-medium text-sky-300/85">Practice</p>
        <h1 className="display-headline text-3xl sm:text-4xl font-bold text-white">
          Topic Practice Drills
        </h1>
        <p className="text-sm text-slate-400">
          Practice individual Technical, Behavioral, or HR questions with instant AI feedback.
        </p>
      </section>

      {/* Drill Card */}
      <section className="hero-reveal-item p-6 sm:p-8 rounded-3xl bg-white/[0.025] border border-white/[0.07] backdrop-blur-xl space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-300">Topic</label>
            <select
              value={topic}
              onChange={(e) => handleTopicChange(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#070d20] border border-white/[0.08] text-slate-100 text-xs focus:outline-none focus:border-sky-400/50"
            >
              <option value="Java">Java & OOP</option>
              <option value="JavaScript">JavaScript</option>
              <option value="React">React & Frontend</option>
              <option value="Node.js">Node.js & APIs</option>
              <option value="DBMS & SQL">DBMS & SQL</option>
              <option value="System Design">System Design</option>
              <option value="DSA">Data Structures & Algorithms</option>
              <option value="Behavioral">Behavioral (STAR)</option>
              <option value="HR">HR & Fit</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-300">Difficulty</label>
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#070d20] border border-white/[0.08] text-slate-100 text-xs focus:outline-none focus:border-sky-400/50"
            >
              <option value="Easy">Easy</option>
              <option value="Medium">Medium</option>
              <option value="Hard">Hard</option>
            </select>
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-white/[0.03] border border-white/[0.06] space-y-1.5">
          <p className="text-[11px] font-medium text-sky-300">Question</p>
          <p className="text-sm sm:text-base font-medium text-white leading-relaxed">
            {questionText}
          </p>
        </div>

        <form onSubmit={handleSubmitPractice} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-300">Your Answer</label>
            <textarea
              rows={5}
              required
              value={candidateAnswer}
              onChange={(e) => setCandidateAnswer(e.target.value)}
              placeholder="Write your explanation, examples, and key trade-offs..."
              className="w-full p-4 rounded-2xl bg-white/[0.025] border border-white/[0.08] text-slate-100 placeholder:text-slate-500 text-xs sm:text-sm focus:outline-none focus:border-sky-400/50 leading-relaxed"
            />
          </div>

          <button
            type="submit"
            disabled={isEvaluating || !candidateAnswer.trim()}
            className="w-full py-3 lumine-pill-primary text-xs sm:text-sm inline-flex items-center justify-center gap-2 disabled:opacity-45 cursor-pointer"
          >
            {isEvaluating ? 'Evaluating...' : 'Get AI Feedback'}
            <Send className="w-3.5 h-3.5" />
          </button>
        </form>
      </section>

      {/* Evaluation Output */}
      {evaluation && (
        <section className="p-6 sm:p-8 rounded-3xl bg-white/[0.03] border border-sky-400/20 backdrop-blur-xl space-y-5">
          <div className="flex items-center justify-between pb-3 border-b border-white/[0.06]">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-sky-300" />
              <h2 className="text-sm font-medium text-white">Feedback</h2>
            </div>
            <span className="text-sm font-semibold text-sky-300 tabular-nums">
              {evaluation.score}/10
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-[13px]">
            <div className="p-4 rounded-2xl bg-emerald-500/[0.06] border border-emerald-400/15 space-y-1.5">
              <p className="font-medium text-emerald-300">What worked well</p>
              <ul className="space-y-1 text-slate-300">
                {evaluation.strengths?.map((s, i) => (
                  <li key={i}>· {s}</li>
                ))}
              </ul>
            </div>

            <div className="p-4 rounded-2xl bg-sky-500/[0.06] border border-sky-400/15 space-y-1.5">
              <p className="font-medium text-sky-300">Next to sharpen</p>
              <ul className="space-y-1 text-slate-300">
                {evaluation.improvements?.map((imp, i) => (
                  <li key={i}>· {imp}</li>
                ))}
              </ul>
            </div>
          </div>

          {evaluation.betterAnswer && (
            <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/[0.06] space-y-1.5 text-xs sm:text-[13px]">
              <p className="font-medium text-slate-200">Stronger Example Answer</p>
              <p className="text-slate-300 leading-relaxed">{evaluation.betterAnswer}</p>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
