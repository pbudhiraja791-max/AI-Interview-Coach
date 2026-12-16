import { db } from '../services/memoryDbService.js';
import { generateJSONWithGemini } from '../services/ai/geminiClient.js';

export async function getDashboardData(req, res) {
  try {
    const user = req.user;
    const interviews = await db.listUserInterviews(user._id);
    const job = await db.getJobDescriptionByUserId(user._id);
    const plan = await db.getPreparationPlan(user._id);

    // Compute aggregated weaknesses from all past interviews
    const allWeaknesses = new Set();
    const allStrengths = new Set();

    interviews.forEach(intv => {
      if (intv.overallEvaluation?.topWeaknesses) {
        intv.overallEvaluation.topWeaknesses.forEach(w => allWeaknesses.add(w));
      }
      if (intv.overallEvaluation?.topStrengths) {
        intv.overallEvaluation.topStrengths.forEach(s => allStrengths.add(s));
      }
    });

    // Default fallback strengths/weaknesses if fresh account
    if (allWeaknesses.size === 0) {
      allWeaknesses.add("SQL Joins & Index Optimization");
      allWeaknesses.add("Behavioral STAR Action Detailing");
      allWeaknesses.add("Distributed Cache Invalidation");
    }
    if (allStrengths.size === 0) {
      allStrengths.add("JavaScript & React Fundamentals");
      allStrengths.add("REST API Architecture");
      allStrengths.add("Algorithmic Problem Solving");
    }

    const recentInterviews = interviews.slice(0, 5);

    res.json({
      success: true,
      dashboard: {
        user: {
          name: user.name,
          email: user.email,
          targetRole: user.targetRole,
          experienceLevel: user.experienceLevel,
          readinessScore: user.readinessScore || 74,
          readinessBreakdown: user.readinessBreakdown || {
            technical: 82,
            communication: 71,
            problemSolving: 84,
            confidence: 63,
            clarity: 79
          },
          xp: user.xp || 100,
          streakDays: user.streakDays || 1,
          badges: user.badges || []
        },
        recentInterviews,
        strengths: Array.from(allStrengths).slice(0, 5),
        weaknesses: Array.from(allWeaknesses).slice(0, 5),
        hasJobDescription: Boolean(job),
        activePlan: plan,
        dailyRecommendation: {
          title: "Practice 5 SQL optimization questions today",
          subtitle: "Targeting your identified weakness in Database Indexing",
          category: "DBMS & SQL",
          estimatedMinutes: 15
        }
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

export async function getProgressAnalytics(req, res) {
  try {
    const user = req.user;
    const interviews = await db.listUserInterviews(user._id);
    const codingSubmissions = db.listUserCodingSubmissions(user._id);
    const practiceAttempts = db.listUserPracticeAttempts(user._id);

    // Completed interviews ordered chronologically (oldest -> newest) so Session 1..N climbs naturally forward
    const completedInterviews = interviews
      .filter((i) => i.status === 'completed')
      .sort(
        (a, b) =>
          new Date(a.completedAt || a.createdAt) -
          new Date(b.completedAt || b.createdAt)
      );

    const timelineData = completedInterviews.map((inv, idx) => ({
      id: inv._id,
      name: `Session ${idx + 1}`,
      role: inv.role,
      interviewType: inv.interviewType,
      date: new Date(inv.completedAt || inv.createdAt).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric'
      }),
      score: inv.overallEvaluation?.overallScore ?? 70,
      technical: inv.overallEvaluation?.technicalScore ?? 72,
      communication: inv.overallEvaluation?.communicationScore ?? 70,
      problemSolving: inv.overallEvaluation?.problemSolvingScore ?? 72
    }));

    // Compute Radar dimensions from actual completed sessions when present, falling back to user profile breakdown
    const avgOf = (arr, fallback) =>
      arr.length ? Math.round(arr.reduce((s, n) => s + n, 0) / arr.length) : fallback;

    const techAvg = avgOf(
      completedInterviews.map((i) => i.overallEvaluation?.technicalScore).filter(Number.isFinite),
      user.readinessBreakdown?.technical ?? 70
    );
    const commAvg = avgOf(
      completedInterviews.map((i) => i.overallEvaluation?.communicationScore).filter(Number.isFinite),
      user.readinessBreakdown?.communication ?? 68
    );
    const probAvg = avgOf(
      completedInterviews.map((i) => i.overallEvaluation?.problemSolvingScore).filter(Number.isFinite),
      user.readinessBreakdown?.problemSolving ?? 70
    );
    const clarityAvg = avgOf(
      completedInterviews.map((i) => i.overallEvaluation?.clarityScore).filter(Number.isFinite),
      user.readinessBreakdown?.clarity ?? 70
    );
    const confAvg = avgOf(
      completedInterviews.map((i) => i.overallEvaluation?.answerStructureScore).filter(Number.isFinite),
      user.readinessBreakdown?.confidence ?? 66
    );

    const radarData = [
      { subject: 'Technical', score: techAvg, fullMark: 100 },
      { subject: 'Communication', score: commAvg, fullMark: 100 },
      { subject: 'Problem Solving', score: probAvg, fullMark: 100 },
      { subject: 'Clarity', score: clarityAvg, fullMark: 100 },
      { subject: 'Structure', score: confAvg, fullMark: 100 }
    ];

    const interviewQuestionsAnswered = interviews.reduce(
      (acc, curr) => acc + (curr.questions?.filter((q) => Boolean(q.candidateAnswer)).length || 0),
      0
    );
    const questionsPracticed = interviewQuestionsAnswered + practiceAttempts.length;

    const passedCodingIds = new Set(
      codingSubmissions.filter((s) => s.status === 'passed').map((s) => s.problemId)
    );
    const codingSolved = passedCodingIds.size;

    const scores = timelineData.map((d) => d.score);
    const bestScore = scores.length ? Math.max(...scores) : 0;
    const averageScore = scores.length
      ? Math.round(scores.reduce((acc, s) => acc + s, 0) / scores.length)
      : 0;
    const netImprovement =
      timelineData.length >= 2
        ? timelineData[timelineData.length - 1].score - timelineData[0].score
        : 0;

    const stats = {
      totalInterviewsCompleted: completedInterviews.length,
      bestScore,
      averageScore,
      netImprovement,
      questionsPracticed,
      codingSolved,
      codingSubmissionsCount: codingSubmissions.length,
      readinessScore: user.readinessScore || averageScore || 0
    };

    const milestones = [
      {
        id: 'first_session',
        title: 'First Mock Completed',
        desc: 'Finish your first AI interview round',
        unlocked: completedInterviews.length >= 1
      },
      {
        id: 'three_sessions',
        title: 'Steady Momentum',
        desc: 'Complete 3 full mock interviews',
        unlocked: completedInterviews.length >= 3
      },
      {
        id: 'high_score',
        title: 'Strong Bar Performance',
        desc: 'Score 80% or higher in a session',
        unlocked: bestScore >= 80
      },
      {
        id: 'coding_solved',
        title: 'Problem Solver',
        desc: 'Pass a challenge in Coding Studio',
        unlocked: codingSolved >= 1
      },
      {
        id: 'five_questions',
        title: 'Active Practice',
        desc: 'Answer 5 or more interview questions',
        unlocked: questionsPracticed >= 5
      },
      {
        id: 'offer_ready',
        title: 'Offer Ready',
        desc: 'Reach an 85%+ overall readiness score',
        unlocked: (user.readinessScore || 0) >= 85 || bestScore >= 85
      }
    ];

    const recentSessions = completedInterviews
      .slice()
      .reverse()
      .slice(0, 5)
      .map((inv) => ({
        _id: inv._id,
        role: inv.role,
        interviewType: inv.interviewType,
        score: inv.overallEvaluation?.overallScore ?? 0,
        questionsCount: inv.questions?.filter((q) => Boolean(q.candidateAnswer)).length || 0,
        date: inv.completedAt || inv.createdAt
      }));

    const recentActivity = [
      ...codingSubmissions.slice(0, 4).map((s) => ({
        id: s._id,
        kind: 'coding',
        title: s.problemTitle || 'Coding Challenge',
        detail: `${s.language || 'js'} · ${s.status === 'passed' ? 'All tests passed' : 'Attempted'}`,
        scoreLabel: s.evaluation?.correctness ? `${s.evaluation.correctness}/10` : null,
        date: s.submittedAt
      })),
      ...practiceAttempts.slice(0, 4).map((p) => ({
        id: p._id,
        kind: 'practice',
        title: p.topic || 'Topic Drill',
        detail: p.questionText,
        scoreLabel: p.score ? `${p.score}/10` : null,
        date: p.createdAt
      }))
    ]
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, 5);

    res.json({
      success: true,
      timelineData,
      radarData,
      stats,
      milestones,
      recentSessions,
      recentActivity
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

export async function getPreparationPlan(req, res) {
  try {
    const plan = await db.getPreparationPlan(req.user._id);
    res.json({ success: true, plan });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

export async function updatePlanTask(req, res) {
  try {
    const { dayNumber, taskId, completed } = req.body;
    const plan = await db.updateTaskStatus(req.user._id, dayNumber, taskId, completed);
    res.json({ success: true, message: 'Task updated', plan });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}

export async function generatePreparationPlan(req, res) {
  try {
    const user = req.user;
    const { customApiKey } = req.body;
    const interviews = await db.listUserInterviews(user._id);

    const weaknesses = [];
    interviews.forEach(i => {
      if (i.overallEvaluation?.topWeaknesses) {
        weaknesses.push(...i.overallEvaluation.topWeaknesses);
      }
    });

    const uniqueWeaknesses = Array.from(new Set(weaknesses)).slice(0, 4);
    if (uniqueWeaknesses.length === 0) {
      uniqueWeaknesses.push("SQL Joins & Indexing", "STAR Behavioral Stories", "System Design Scalability");
    }

    const systemInstruction = `You are a Principal Engineering Career Coach. Generate a 7-day structured preparation roadmap based on candidate's detected weaknesses.

Strictly output JSON conforming to:
{
  "title": "string",
  "detectedWeaknesses": ["string"],
  "days": [
    {
      "dayNumber": number (1 to 7),
      "topic": "string",
      "description": "string",
      "completed": false,
      "tasks": [
        {
          "id": "string",
          "title": "string",
          "type": "practice" | "coding" | "interview" | "study",
          "completed": false
        }
      ]
    }
  ]
}`;

    const prompt = `Role: ${user.targetRole}
Detected Weaknesses: ${uniqueWeaknesses.join(', ')}
Generate a customized 7-day interview preparation roadmap.`;

    let generatedPlan = null;
    try {
      generatedPlan = await generateJSONWithGemini(prompt, systemInstruction, customApiKey);
    } catch (e) {
      console.warn("AI plan fallback:", e.message);
    }

    if (!generatedPlan || !generatedPlan.days) {
      generatedPlan = {
        title: `7-Day Personalized ${user.targetRole} Preparation Plan`,
        detectedWeaknesses: uniqueWeaknesses,
        days: [
          {
            dayNumber: 1,
            topic: uniqueWeaknesses[0] || "Core Data Structures & Complexity",
            description: "Review time and space complexity, arrays, hash tables, and pointers.",
            completed: false,
            tasks: [
              { id: "gen_t1_1", title: "Practice 5 algorithmic complexity questions", type: "practice", completed: false },
              { id: "gen_t1_2", title: "Solve Two Sum & Hash Map challenge", type: "coding", completed: false }
            ]
          },
          {
            dayNumber: 2,
            topic: uniqueWeaknesses[1] || "Database Indexing & Query Plans",
            description: "Master B-Tree index scan patterns and join performance.",
            completed: false,
            tasks: [
              { id: "gen_t2_1", title: "Review composite indexing and range scan caveats", type: "study", completed: false },
              { id: "gen_t2_2", title: "Answer 3 DBMS questions in Question Bank", type: "questions", completed: false }
            ]
          },
          {
            dayNumber: 3,
            topic: uniqueWeaknesses[2] || "Behavioral & STAR Method",
            description: "Frame personal experiences with concrete situations, tasks, actions, and quantifiable results.",
            completed: false,
            tasks: [
              { id: "gen_t3_1", title: "Conduct a 15-minute Behavioral Mock Interview in Voice Mode", type: "interview", completed: false }
            ]
          },
          {
            dayNumber: 4,
            topic: "System Architecture & Scalability",
            description: "Design high-throughput caches, rate limiters, and microservice communication.",
            completed: false,
            tasks: [
              { id: "gen_t4_1", title: "Review Redis cache-aside patterns and eviction policies", type: "study", completed: false }
            ]
          },
          {
            dayNumber: 5,
            topic: "Advanced Coding & Edge Cases",
            description: "Solve sliding window and stack-based parsing algorithms.",
            completed: false,
            tasks: [
              { id: "gen_t5_1", title: "Solve Valid Parentheses & Substring problems in Coding Studio", type: "coding", completed: false }
            ]
          },
          {
            dayNumber: 6,
            topic: "Stress & Strict Interview Simulation",
            description: "Build poise and sharp delivery under high-pressure interviewer personality.",
            completed: false,
            tasks: [
              { id: "gen_t6_1", title: "Complete a 20-minute Stress Interview session", type: "interview", completed: false }
            ]
          },
          {
            dayNumber: 7,
            topic: "Final Full-Length Mock Calibration",
            description: "Final comprehensive test to calibrate Readiness Score.",
            completed: false,
            tasks: [
              { id: "gen_t7_1", title: "Take 30-minute Adaptive Mock Interview", type: "interview", completed: false },
              { id: "gen_t7_2", title: "Review Interview Mirror feedback and final scores", type: "review", completed: false }
            ]
          }
        ]
      };
    }

    const savedPlan = await db.savePreparationPlan(user._id, generatedPlan);

    res.json({
      success: true,
      message: 'Personalized preparation plan generated successfully',
      plan: savedPlan
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
}
