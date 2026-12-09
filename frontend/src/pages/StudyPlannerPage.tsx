import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { 
  Calendar, BookOpen, Target, Clock, Plus, Trash2, Edit3,
  TrendingUp, Award, ChevronRight,
  Lightbulb, BarChart3,
  Check, X, Save, Play, Pause, Bot, Flame, CalendarDays, AlertCircle
} from 'lucide-react';
import { getSEOMetadata, useSEO } from '../seo';
import { trackStudyPlanCreated } from '../utils/analytics';


interface StudyGoal {
  id: string;
  title: string;
  description: string;
  targetDate: string;
  category: string;
  priority: 'high' | 'medium' | 'low';
  progress: number;
  milestones: Milestone[];
  tasks: Task[];
  createdAt: string;
}

interface Milestone {
  id: string;
  title: string;
  dueDate: string;
  completed: boolean;
}

interface Task {
  id: string;
  title: string;
  duration: number; // in minutes
  completed: boolean;
  scheduledDate?: string;
}

interface StudySession {
  id: string;
  goalId: string;
  duration: number;
  date: string;
  notes: string;
}

// ─── AI Study Plan types (from RoadmapCard) ─────────────────────────────────
interface AIDailyTask {
  day: string;
  subject: string;
  topic: string;
  duration_min: number;
}

interface AIStudyWeek {
  week: number;
  theme: string;
  daily_tasks: AIDailyTask[];
}

interface AIStudyPlan {
  title: string;
  exam_date?: string;
  weeks: AIStudyWeek[];
}

const StudyPlannerPage: React.FC = () => {
  useSEO(getSEOMetadata('/study-planner'));
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [goals, setGoals] = useState<StudyGoal[]>([]);
  const [sessions, setSessions] = useState<StudySession[]>([]);
  const [activeTab, setActiveTab] = useState<'goals' | 'schedule' | 'progress' | 'resources' | 'ai-plan'>('goals');
  const [showAddGoal, setShowAddGoal] = useState(false);
  const [selectedGoal, setSelectedGoal] = useState<StudyGoal | null>(null);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [timerGoalId, setTimerGoalId] = useState<string | null>(null);

  // ─── AI Study Plan state ─────────────────────────────────────────────────
  const [aiPlan, setAiPlan] = useState<AIStudyPlan | null>(null);
  const [aiPlanError, setAiPlanError] = useState<string | null>(null);
  const [selectedWeek, setSelectedWeek] = useState<number>(1);
  const [taskProgress, setTaskProgress] = useState<Record<string, boolean>>({});


  // Sample study templates
  const studyTemplates = [
    {
      id: '1',
      name: 'IIT JEE Preparation',
      duration: '2 Years',
      subjects: ['Physics', 'Chemistry', 'Mathematics'],
      icon: '🎯',
      color: 'from-orange-500 to-red-500',
      description: 'Complete preparation plan for IIT JEE Main & Advanced',
      milestones: [
        'Complete NCERT syllabus',
        'Practice previous year papers',
        'Mock test series',
        'Revision and final prep'
      ]
    },
    {
      id: '2',
      name: 'NEET Preparation',
      duration: '2 Years',
      subjects: ['Biology', 'Physics', 'Chemistry'],
      icon: '🏥',
      color: 'from-green-500 to-teal-500',
      description: 'Comprehensive NEET-UG preparation roadmap',
      milestones: [
        'Master NCERT Biology',
        'Complete Physics & Chemistry',
        'Solve NEET PYQs',
        'Full-length mock tests'
      ]
    },
    {
      id: '3',
      name: 'UPSC Civil Services',
      duration: '2-3 Years',
      subjects: ['History', 'Geography', 'Polity', 'Economics', 'Current Affairs'],
      icon: '🏛️',
      color: 'from-blue-500 to-indigo-500',
      description: 'Strategic preparation for UPSC CSE Prelims & Mains',
      milestones: [
        'Complete standard books',
        'Current affairs daily reading',
        'Answer writing practice',
        'Mock interviews'
      ]
    },
    {
      id: '4',
      name: 'CAT/MBA Preparation',
      duration: '1 Year',
      subjects: ['Quantitative Aptitude', 'Verbal Ability', 'Data Interpretation', 'Logical Reasoning'],
      icon: '📊',
      color: 'from-purple-500 to-pink-500',
      description: 'CAT exam preparation for top MBA colleges',
      milestones: [
        'Build fundamentals',
        'Sectional practice',
        'Mock CATs',
        'GD/PI preparation'
      ]
    },
    {
      id: '5',
      name: 'GRE/GMAT Preparation',
      duration: '6 Months',
      subjects: ['Verbal Reasoning', 'Quantitative Reasoning', 'Analytical Writing'],
      icon: '🌍',
      color: 'from-teal-500 to-cyan-500',
      description: 'Score 320+ on GRE or 700+ on GMAT',
      milestones: [
        'Vocabulary building',
        'Math concepts review',
        'AWA practice',
        'Full-length tests'
      ]
    },
    {
      id: '6',
      name: 'IELTS/TOEFL Preparation',
      duration: '3 Months',
      subjects: ['Reading', 'Writing', 'Listening', 'Speaking'],
      icon: '🗣️',
      color: 'from-yellow-500 to-orange-500',
      description: 'Achieve Band 7+ in IELTS or 100+ in TOEFL',
      milestones: [
        'Listening practice',
        'Reading strategies',
        'Writing templates',
        'Speaking mock tests'
      ]
    }
  ];

  // Study resources
  const studyResources = [
    {
      category: 'Online Courses',
      items: [
        { name: 'NPTEL', url: '#', description: 'Free courses from IITs', icon: '📚' },
        { name: 'Coursera', url: '#', description: 'World-class courses', icon: '🎓' },
        { name: 'Unacademy', url: '#', description: 'Competitive exam prep', icon: '🎯' },
        { name: 'Khan Academy', url: '#', description: 'Free learning resources', icon: '📖' }
      ]
    },
    {
      category: 'Books & Materials',
      items: [
        { name: 'NCERT Textbooks', url: '#', description: 'Foundation for all exams', icon: '📕' },
        { name: 'Previous Year Papers', url: '#', description: 'Practice with real questions', icon: '📝' },
        { name: 'Reference Books', url: '#', description: 'Subject-wise recommendations', icon: '📘' },
        { name: 'Study Notes', url: '#', description: 'Concise revision materials', icon: '📒' }
      ]
    },
    {
      category: 'Practice & Tests',
      items: [
        { name: 'Mock Test Series', url: '#', description: 'Simulate real exams', icon: '✍️' },
        { name: 'Daily Quizzes', url: '#', description: 'Test your knowledge daily', icon: '❓' },
        { name: 'Problem Sets', url: '#', description: 'Topic-wise practice', icon: '🧮' },
        { name: 'Analysis Tools', url: '#', description: 'Track your performance', icon: '📈' }
      ]
    }
  ];

  // Load data from localStorage
  useEffect(() => {
    const savedGoals = localStorage.getItem('studyGoals');
    const savedSessions = localStorage.getItem('studySessions');
    if (savedGoals) setGoals(JSON.parse(savedGoals));
    if (savedSessions) setSessions(JSON.parse(savedSessions));
  }, []);

  // ─── AI Plan: parse from URL ?plan= param or localStorage ─────────────────
  useEffect(() => {
    const planParam = searchParams.get('plan');
    const tabParam = searchParams.get('tab');

    let planData: AIStudyPlan | null = null;

    if (planParam) {
      try {
        const decoded = decodeURIComponent(escape(atob(planParam)));
        planData = JSON.parse(decoded) as AIStudyPlan;
        if (!planData.weeks || !Array.isArray(planData.weeks)) {
          throw new Error('Invalid plan structure');
        }
        localStorage.setItem('careerpilot_study_plan', JSON.stringify(planData));
        setAiPlanError(null);
      } catch {
        setAiPlanError('Could not read plan from URL. Please try again from the chat.');
      }
    } else {
      try {
        const stored = localStorage.getItem('careerpilot_study_plan');
        if (stored) {
          planData = JSON.parse(stored) as AIStudyPlan;
        }
      } catch { /* ignore */ }
    }

    if (planData) {
      setAiPlan(planData);
      setSelectedWeek(planData.weeks[0]?.week ?? 1);

      // Load saved task progress from localStorage
      const planId = planData.title.toLowerCase().replace(/[^a-z0-9]/g, '_').slice(0, 30);
      const savedProgress: Record<string, boolean> = {};
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith(`sp_progress_${planId}_`)) {
          savedProgress[key] = localStorage.getItem(key) === 'true';
        }
      }
      setTaskProgress(savedProgress);
    }

    if (tabParam === 'ai-plan') {
      setActiveTab('ai-plan');
    }
  }, [searchParams]);

  // Save data to localStorage
  useEffect(() => {
    localStorage.setItem('studyGoals', JSON.stringify(goals));
  }, [goals]);

  useEffect(() => {
    localStorage.setItem('studySessions', JSON.stringify(sessions));
  }, [sessions]);

  // Timer functionality
  useEffect(() => {
    let interval: ReturnType<typeof setTimeout>;
    if (isTimerRunning) {
      interval = setInterval(() => {
        setTimerSeconds(prev => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isTimerRunning]);

  const formatTime = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const startTimer = (goalId: string) => {
    setTimerGoalId(goalId);
    setTimerSeconds(0);
    setIsTimerRunning(true);
  };

  const stopTimer = () => {
    if (timerGoalId && timerSeconds > 60) {
      const newSession: StudySession = {
        id: Date.now().toString(),
        goalId: timerGoalId,
        duration: Math.floor(timerSeconds / 60),
        date: new Date().toISOString().split('T')[0],
        notes: ''
      };
      setSessions([...sessions, newSession]);
    }
    setIsTimerRunning(false);
    setTimerSeconds(0);
    setTimerGoalId(null);
  };

  const addGoalFromTemplate = (template: typeof studyTemplates[0]) => {
    const newGoal: StudyGoal = {
      id: Date.now().toString(),
      title: template.name,
      description: template.description,
      targetDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      category: template.subjects[0],
      priority: 'high',
      progress: 0,
      milestones: template.milestones.map((m, i) => ({
        id: `${Date.now()}-${i}`,
        title: m,
        dueDate: new Date(Date.now() + (i + 1) * 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        completed: false
      })),
      tasks: [],
      createdAt: new Date().toISOString()
    };
    setGoals([...goals, newGoal]);
  };

  const toggleMilestone = (goalId: string, milestoneId: string) => {
    setGoals(goals.map(goal => {
      if (goal.id === goalId) {
        const updatedMilestones = goal.milestones.map(m => 
          m.id === milestoneId ? { ...m, completed: !m.completed } : m
        );
        const completedCount = updatedMilestones.filter(m => m.completed).length;
        const progress = Math.round((completedCount / updatedMilestones.length) * 100);
        return { ...goal, milestones: updatedMilestones, progress };
      }
      return goal;
    }));
  };

  const deleteGoal = (goalId: string) => {
    setGoals(goals.filter(g => g.id !== goalId));
    setSessions(sessions.filter(s => s.goalId !== goalId));
  };

  const getTotalStudyTime = () => {
    return sessions.reduce((acc, s) => acc + s.duration, 0);
  };

  const getWeeklyStudyTime = () => {
    const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    return sessions.filter(s => s.date >= weekAgo).reduce((acc, s) => acc + s.duration, 0);
  };

  const getStreakDays = () => {
    if (sessions.length === 0) return 0;
    const dates = Array.from(new Set(sessions.map(s => s.date))).sort().reverse();
    let streak = 0;
    const today = new Date().toISOString().split('T')[0];
    let currentDate = today;
    
    for (const date of dates) {
      if (date === currentDate || date === new Date(new Date(currentDate).getTime() - 24 * 60 * 60 * 1000).toISOString().split('T')[0]) {
        streak++;
        currentDate = date;
      } else {
        break;
      }
    }
    return streak;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 dark:from-gray-900 dark:via-gray-900 dark:to-gray-800 pb-16">
      {/* Hero Section */}
      <section className="relative py-12 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-primary-600 to-accent-600 opacity-95"></div>
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4xIj48cGF0aCBkPSJNMzYgMzRjMC0yIDItNCAyLTRzLTIgMi0yIDR6Ii8+PC9nPjwvZz48L3N2Zz4=')] opacity-20"></div>
        
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center text-white"
          >
            <h1 className="text-4xl md:text-5xl font-display font-bold mb-4">
              📚 Study Planner & Career Roadmap
            </h1>
            <p className="text-xl text-white/90 max-w-3xl mx-auto">
              Plan your academic journey, track your progress, and achieve your career goals with our comprehensive study planner
            </p>
          </motion.div>

          {/* Stats Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
            {[
              { label: 'Active Goals', value: goals.length, icon: Target, color: 'from-blue-500 to-blue-600' },
              { label: 'Total Study Time', value: `${getTotalStudyTime()}m`, icon: Clock, color: 'from-green-500 to-green-600' },
              { label: 'This Week', value: `${getWeeklyStudyTime()}m`, icon: TrendingUp, color: 'from-purple-500 to-purple-600' },
              { label: 'Day Streak', value: getStreakDays(), icon: Award, color: 'from-orange-500 to-orange-600' }
            ].map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="bg-white dark:bg-gray-800/10 backdrop-blur-sm rounded-2xl p-4 border dark:border-gray-700 border-white/20"
              >
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-r ${stat.color} flex items-center justify-center mb-2`}>
                  <stat.icon className="w-5 h-5 text-white" />
                </div>
                <div className="text-2xl font-bold text-white">{stat.value}</div>
                <div className="text-white/70 text-sm">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Timer Bar (when active) */}
      <AnimatePresence>
        {isTimerRunning && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="sticky top-16 z-40 bg-gradient-to-r from-green-500 to-teal-500 text-white py-3 shadow-lg dark:shadow-gray-900/30"
          >
            <div className="max-w-7xl mx-auto px-4 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-3 h-3 bg-white dark:bg-gray-800 rounded-full animate-pulse"></div>
                <span className="font-medium">
                  Studying: {goals.find(g => g.id === timerGoalId)?.title}
                </span>
              </div>
              <div className="flex items-center gap-4">
                <span className="text-2xl font-mono font-bold">{formatTime(timerSeconds)}</span>
                <button
                  onClick={stopTimer}
                  className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-gray-800/20 hover:bg-white dark:bg-gray-800/30 rounded-lg transition-colors"
                >
                  <Pause className="w-4 h-4" />
                  Stop & Save
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Navigation Tabs */}
      <div className="sticky top-16 z-30 bg-white dark:bg-gray-800/80 backdrop-blur-sm border-b dark:border-gray-700 border-gray-200 dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex gap-1 py-2 overflow-x-auto">
            {[
              { id: 'goals', label: 'My Goals', icon: Target },
              { id: 'schedule', label: 'Study Templates', icon: Calendar },
              { id: 'progress', label: 'Progress', icon: BarChart3 },
              { id: 'resources', label: 'Resources', icon: BookOpen },
              { id: 'ai-plan', label: aiPlan ? '✨ AI Plan' : 'AI Plan', icon: Bot },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 px-4 py-2 min-h-[44px] rounded-lg font-medium whitespace-nowrap transition-all touch-manipulation ${
                  activeTab === tab.id
                    ? 'bg-primary-100 dark:bg-primary-900/40 text-primary-600 dark:text-primary-400'
                    : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700'
                }`}
              >
                <tab.icon className="w-4 h-4" />
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Goals Tab */}
        {activeTab === 'goals' && (
          <div className="space-y-6">
            {/* Quick Actions */}
            <div className="flex flex-wrap gap-4 items-center justify-between">
              <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Your Study Goals</h2>
              <button
                onClick={() => setShowAddGoal(true)}
                className="btn-primary flex items-center gap-2"
              >
                <Plus className="w-5 h-5" />
                Add Custom Goal
              </button>
            </div>

            {goals.length === 0 ? (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center py-16 bg-white dark:bg-gray-800 rounded-3xl shadow-soft"
              >
                <div className="w-20 h-20 mx-auto bg-primary-100 dark:bg-primary-900/40 rounded-full flex items-center justify-center mb-4">
                  <Target className="w-10 h-10 text-primary-500" />
                </div>
                <h3 className="text-xl font-bold text-gray-800 dark:text-gray-100 mb-2">No Goals Yet</h3>
                <p className="text-gray-600 dark:text-gray-400 mb-6 max-w-md mx-auto">
                  Start by choosing a study template or create your own custom goal to begin your journey
                </p>
                <button
                  onClick={() => setActiveTab('schedule')}
                  className="btn-primary"
                >
                  Browse Study Templates
                </button>
              </motion.div>
            ) : (
              <div className="grid md:grid-cols-2 gap-6">
                {goals.map((goal, index) => (
                  <motion.div
                    key={goal.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="bg-white dark:bg-gray-800 rounded-2xl shadow-soft overflow-hidden"
                  >
                    <div className="p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <h3 className="text-xl font-bold text-gray-800 dark:text-gray-100">{goal.title}</h3>
                          <p className="text-gray-600 dark:text-gray-400 text-sm mt-1">{goal.description}</p>
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => deleteGoal(goal.id)}
                            className="p-2 text-gray-400 dark:text-gray-500 dark:text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/30 dark:bg-red-900/30 rounded-lg transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {/* Progress Bar */}
                      <div className="mb-4">
                        <div className="flex items-center justify-between text-sm mb-2">
                          <span className="text-gray-600 dark:text-gray-300">Progress</span>
                          <span className="font-semibold text-primary-600 dark:text-primary-400">{goal.progress}%</span>
                        </div>
                        <div className="h-3 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${goal.progress}%` }}
                            className="h-full bg-gradient-to-r from-primary-500 to-accent-500 rounded-full"
                          />
                        </div>
                      </div>

                      {/* Milestones */}
                      <div className="space-y-2 mb-4">
                        <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300">Milestones</h4>
                        {goal.milestones.slice(0, 3).map((milestone) => (
                          <div
                            key={milestone.id}
                            onClick={() => toggleMilestone(goal.id, milestone.id)}
                            className={`flex items-center gap-3 p-2 rounded-lg cursor-pointer transition-colors ${
                              milestone.completed ? 'bg-green-50 dark:bg-green-900/30' : 'bg-gray-50 dark:bg-gray-900 hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700'
                            }`}
                          >
                            <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                              milestone.completed 
                                ? 'bg-green-500 border-green-500' 
                                : 'border-gray-300 dark:border-gray-600'
                            }`}>
                              {milestone.completed && <Check className="w-3 h-3 text-white" />}
                            </div>
                            <span className={`text-sm ${milestone.completed ? 'line-through text-gray-400' : 'text-gray-700 dark:text-gray-300'}`}>
                              {milestone.title}
                            </span>
                          </div>
                        ))}
                        {goal.milestones.length > 3 && (
                          <button
                            onClick={() => setSelectedGoal(goal)}
                            className="text-sm text-primary-600 dark:text-primary-400 hover:text-primary-700 dark:hover:text-primary-300 dark:text-primary-300"
                          >
                            +{goal.milestones.length - 3} more milestones
                          </button>
                        )}
                      </div>

                      {/* Actions */}
                      <div className="flex gap-2">
                        {!isTimerRunning && (
                          <button
                            onClick={() => startTimer(goal.id)}
                            className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-xl transition-colors"
                          >
                            <Play className="w-4 h-4" />
                            Start Studying
                          </button>
                        )}
                        <button
                          onClick={() => setSelectedGoal(goal)}
                          className="flex-1 flex items-center justify-center gap-2 px-4 py-2 border dark:border-gray-700 border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700 rounded-xl transition-colors"
                        >
                          <Edit3 className="w-4 h-4" />
                          View Details
                        </button>
                      </div>
                    </div>

                    {/* Footer Stats */}
                    <div className="px-6 py-3 bg-gray-50 dark:bg-gray-900 border-t dark:border-gray-700 border-gray-100 dark:border-gray-700 flex items-center justify-between text-sm">
                      <span className="text-gray-600 dark:text-gray-300">
                        <Calendar className="w-4 h-4 inline mr-1" />
                        Target: {new Date(goal.targetDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        goal.priority === 'high' ? 'bg-red-100 dark:bg-red-900/40 text-red-600 dark:text-red-400' :
                        goal.priority === 'medium' ? 'bg-yellow-100 dark:bg-yellow-900/40 text-yellow-600 dark:text-yellow-400' :
                        'bg-green-100 dark:bg-green-900/40 text-green-600 dark:text-green-400'
                      }`}>
                        {goal.priority.charAt(0).toUpperCase() + goal.priority.slice(1)} Priority
                      </span>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Study Templates Tab */}
        {activeTab === 'schedule' && (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100 mb-2">Study Templates</h2>
              <p className="text-gray-600 dark:text-gray-400">Choose a pre-built study plan for popular exams and courses</p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {studyTemplates.map((template, index) => (
                <motion.div
                  key={template.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-white dark:bg-gray-800 rounded-2xl shadow-soft overflow-hidden hover:shadow-lg dark:shadow-gray-900/30 transition-all group"
                >
                  <div className={`h-2 bg-gradient-to-r ${template.color}`}></div>
                  <div className="p-6">
                    <div className="flex items-center gap-3 mb-4">
                      <span className="text-3xl">{template.icon}</span>
                      <div>
                        <h3 className="font-bold text-gray-800 dark:text-gray-100">{template.name}</h3>
                        <span className="text-sm text-gray-500 dark:text-gray-400">{template.duration}</span>
                      </div>
                    </div>

                    <p className="text-gray-600 dark:text-gray-300 text-sm mb-4">{template.description}</p>

                    <div className="flex flex-wrap gap-2 mb-4">
                      {template.subjects.slice(0, 3).map((subject, i) => (
                        <span
                          key={i}
                          className="px-2 py-1 bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 text-xs rounded-lg"
                        >
                          {subject}
                        </span>
                      ))}
                    </div>

                    <div className="space-y-2 mb-4">
                      <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300">Key Milestones:</h4>
                      {template.milestones.map((milestone, i) => (
                        <div key={i} className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                          <ChevronRight className="w-4 h-4 text-primary-500" />
                          {milestone}
                        </div>
                      ))}
                    </div>

                    <button
                      onClick={() => addGoalFromTemplate(template)}
                      className={`w-full py-3 rounded-xl font-medium text-white bg-gradient-to-r ${template.color} hover:opacity-90 transition-opacity flex items-center justify-center gap-2`}
                    >
                      <Plus className="w-5 h-5" />
                      Add to My Goals
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Custom Goal Section */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-gradient-to-r from-gray-800 to-gray-900 rounded-3xl p-8 text-white mt-8"
            >
              <div className="flex flex-col md:flex-row items-center gap-6">
                <div className="w-20 h-20 bg-white dark:bg-gray-800/10 rounded-2xl flex items-center justify-center">
                  <Lightbulb className="w-10 h-10 text-yellow-400" />
                </div>
                <div className="flex-1 text-center md:text-left">
                  <h3 className="text-2xl font-bold mb-2">Create Custom Study Plan</h3>
                  <p className="text-gray-300">
                    Have a specific goal in mind? Create a personalized study plan with your own milestones and timeline
                  </p>
                </div>
                <button
                  onClick={() => setShowAddGoal(true)}
                  className="px-6 py-3 bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-100 rounded-xl font-medium hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 transition-colors flex items-center gap-2"
                >
                  <Plus className="w-5 h-5" />
                  Create Custom Goal
                </button>
              </div>
            </motion.div>
          </div>
        )}

        {/* Progress Tab */}
        {activeTab === 'progress' && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Your Progress</h2>

            {sessions.length === 0 ? (
              <div className="text-center py-16 bg-white dark:bg-gray-800 rounded-3xl shadow-soft">
                <div className="w-20 h-20 mx-auto bg-purple-100 dark:bg-purple-900/40 rounded-full flex items-center justify-center mb-4">
                  <BarChart3 className="w-10 h-10 text-purple-500" />
                </div>
                <h3 className="text-xl font-bold text-gray-800 dark:text-gray-100 mb-2">No Study Sessions Yet</h3>
                <p className="text-gray-600 dark:text-gray-400 mb-6">
                  Start a study session to track your progress
                </p>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {/* Weekly Summary */}
                <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-soft p-6 md:col-span-2 lg:col-span-3">
                  <h3 className="font-bold text-gray-800 dark:text-gray-100 mb-4">Weekly Activity</h3>
                  <div className="flex items-end gap-2 h-40">
                    {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, i) => {
                      const dayDate = new Date();
                      dayDate.setDate(dayDate.getDate() - dayDate.getDay() + i + 1);
                      const dateStr = dayDate.toISOString().split('T')[0];
                      const dayMinutes = sessions
                        .filter(s => s.date === dateStr)
                        .reduce((acc, s) => acc + s.duration, 0);
                      const maxMinutes = Math.max(...sessions.map(s => s.duration), 60);
                      const height = Math.max((dayMinutes / maxMinutes) * 100, 5);

                      return (
                        <div key={day} className="flex-1 flex flex-col items-center">
                          <div className="w-full flex flex-col items-center gap-1">
                            <span className="text-xs text-gray-500 dark:text-gray-400">{dayMinutes}m</span>
                            <div 
                              className="w-full bg-gradient-to-t from-primary-500 to-primary-400 rounded-t-lg transition-all"
                              style={{ height: `${height}px` }}
                            ></div>
                          </div>
                          <span className="text-xs text-gray-600 dark:text-gray-300 mt-2">{day}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Recent Sessions */}
                <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-soft p-6 md:col-span-2 lg:col-span-3">
                  <h3 className="font-bold text-gray-800 dark:text-gray-100 mb-4">Recent Study Sessions</h3>
                  <div className="space-y-3">
                    {sessions.slice(-10).reverse().map((session) => {
                      const goal = goals.find(g => g.id === session.goalId);
                      return (
                        <div
                          key={session.id}
                          className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-900 rounded-xl"
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-primary-100 dark:bg-primary-900/40 rounded-xl flex items-center justify-center">
                              <BookOpen className="w-5 h-5 text-primary-500" />
                            </div>
                            <div>
                              <h4 className="font-medium text-gray-800 dark:text-gray-100">{goal?.title || 'Study Session'}</h4>
                              <span className="text-sm text-gray-500 dark:text-gray-400">{session.date}</span>
                            </div>
                          </div>
                          <span className="font-medium text-gray-700 dark:text-gray-300">{session.duration} minutes</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Resources Tab */}
        {activeTab === 'resources' && (
          <div className="space-y-8">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100 mb-2">Study Resources</h2>
              <p className="text-gray-600 dark:text-gray-400">Curated learning materials to support your journey</p>
            </div>

            {studyResources.map((category, index) => (
              <motion.div
                key={category.category}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <h3 className="text-lg font-bold text-gray-800 dark:text-gray-100 mb-4">{category.category}</h3>
                <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {category.items.map((item) => (
                    <div
                      key={item.name}
                      className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-soft hover:shadow-lg dark:shadow-gray-900/30 transition-all cursor-pointer group"
                    >
                      <div className="flex items-center gap-3 mb-2">
                        <span className="text-2xl">{item.icon}</span>
                        <h4 className="font-medium text-gray-800 dark:text-gray-100 group-hover:text-primary-600 dark:hover:text-primary-300 dark:text-primary-400 transition-colors">
                          {item.name}
                        </h4>
                      </div>
                      <p className="text-sm text-gray-600 dark:text-gray-300">{item.description}</p>
                    </div>
                  ))}
                </div>
              </motion.div>
            ))}

            {/* Tips Section */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-gradient-to-r from-yellow-50 to-orange-50 rounded-3xl p-8 border dark:border-gray-700 border-yellow-200 dark:border-yellow-800"
            >
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-yellow-100 dark:bg-yellow-900/40 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Lightbulb className="w-6 h-6 text-yellow-600 dark:text-yellow-400" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-gray-800 dark:text-gray-100 mb-3">Study Tips for Success</h3>
                  <ul className="space-y-2 text-gray-600 dark:text-gray-400">
                    <li className="flex items-start gap-2">
                      <Check className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                      <span>Use the Pomodoro Technique: 25 minutes of focused study, 5 minutes break</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                      <span>Review notes within 24 hours to improve retention by 60%</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                      <span>Practice active recall instead of passive reading</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                      <span>Get 7-8 hours of sleep - it's crucial for memory consolidation</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <Check className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                      <span>Teach what you learn to reinforce understanding</span>
                    </li>
                  </ul>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </div>

      {/* ─── AI Study Plan Tab ─────────────────────────────────────────────── */}
      {activeTab === 'ai-plan' && (
        <div className="max-w-7xl mx-auto px-4 py-8">
          {aiPlanError && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-6 flex items-start gap-3 p-4 bg-red-50 dark:bg-red-900/20 border dark:border-gray-700 border-red-200 dark:border-red-800 rounded-xl text-red-700 dark:text-red-300"
            >
              <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
              <p className="text-sm">{aiPlanError}</p>
            </motion.div>
          )}

          {!aiPlan ? (
            /* ── State A: No plan ── */
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center py-20 bg-white dark:bg-gray-800 rounded-3xl shadow-soft"
            >
              <div className="w-24 h-24 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-violet-100 to-purple-100 dark:from-violet-900/30 dark:to-purple-900/30 flex items-center justify-center">
                <Bot className="w-12 h-12 text-violet-500" />
              </div>
              <h3 className="text-2xl font-bold text-gray-800 dark:text-gray-100 mb-3">
                No AI Study Plan Yet
              </h3>
              <p className="text-gray-500 dark:text-gray-400 max-w-md mx-auto mb-8 leading-relaxed">
                Ask CareerPilot AI to create a personalised study plan for you. It will appear here with week-by-week daily tasks, progress tracking, and a streak counter.
              </p>
              <button
                onClick={() => navigate('/ai-chat?q=Create+a+3-month+NEET+study+plan+for+me+with+weekly+breakdown+and+daily+tasks')}
                className="inline-flex items-center gap-2 px-8 py-3 bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-700 hover:to-purple-700 text-white font-semibold rounded-xl shadow-lg shadow-violet-500/25 transition-all"
              >
                <Bot className="w-5 h-5" />
                Ask AI for a Study Plan
              </button>
            </motion.div>
          ) : (() => {
            /* ── State B: Plan loaded ── */
            const planId = aiPlan.title.toLowerCase().replace(/[^a-z0-9]/g, '_').slice(0, 30);

            const daysRemaining = aiPlan.exam_date
              ? Math.max(0, Math.ceil((new Date(aiPlan.exam_date).getTime() - Date.now()) / 86_400_000))
              : null;

            const currentWeekData = aiPlan.weeks.find((w) => w.week === selectedWeek);

            const taskKey = (week: number, day: string, subject: string) =>
              `sp_progress_${planId}_${week}_${day}_${subject}`;

            const toggleTask = (week: number, day: string, subject: string) => {
              const key = taskKey(week, day, subject);
              const newVal = !taskProgress[key];
              setTaskProgress((prev) => ({ ...prev, [key]: newVal }));
              try { localStorage.setItem(key, String(newVal)); } catch { /* non-fatal */ }
            };

            const weekTasks = currentWeekData?.daily_tasks ?? [];
            const completedCount = weekTasks.filter((t) => taskProgress[taskKey(selectedWeek, t.day, t.subject)]).length;

            // Streak: count total unique days with any completed task
            const completedKeys = Object.keys(taskProgress).filter((k) => taskProgress[k] && k.startsWith(`sp_progress_${planId}_`));
            const streakDays = Math.min(new Set(completedKeys.map((k) => k.split('_').slice(3, 5).join('_'))).size, 99);

            return (
              <div className="space-y-6">
                {/* Plan Header */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-gradient-to-r from-violet-600 via-purple-600 to-fuchsia-600 rounded-2xl p-6 text-white shadow-lg shadow-violet-500/20"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center gap-4 justify-between">
                    <div>
                      <h2 className="text-2xl font-bold mb-1">{aiPlan.title}</h2>
                      {aiPlan.exam_date && (
                        <p className="text-white/80 text-sm flex items-center gap-1.5">
                          <CalendarDays className="w-4 h-4" />
                          Exam: {new Date(aiPlan.exam_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
                        </p>
                      )}
                    </div>
                    <div className="flex gap-6">
                      {daysRemaining !== null && (
                        <div className="text-center">
                          <div className="text-3xl font-bold">{daysRemaining}</div>
                          <div className="text-white/70 text-xs mt-0.5">Days Left</div>
                        </div>
                      )}
                      <div className="text-center">
                        <div className="text-3xl font-bold flex items-center gap-1">
                          {streakDays} <Flame className="w-6 h-6 text-orange-300" />
                        </div>
                        <div className="text-white/70 text-xs mt-0.5">Weeks Active</div>
                      </div>
                    </div>
                  </div>
                </motion.div>

                {/* Week Selector Pills */}
                <div className="flex gap-2 overflow-x-auto pb-2">
                  {aiPlan.weeks.map((w) => {
                    const wTasks = w.daily_tasks ?? [];
                    const wDone = wTasks.filter((t) => taskProgress[taskKey(w.week, t.day, t.subject)]).length;
                    const isActive = w.week === selectedWeek;
                    return (
                      <button
                        key={w.week}
                        onClick={() => setSelectedWeek(w.week)}
                        className={`flex-shrink-0 px-4 py-2 min-h-[44px] rounded-xl font-medium text-sm transition-all touch-manipulation ${
                          isActive
                            ? 'bg-violet-600 text-white shadow-md shadow-violet-500/30'
                            : 'bg-white dark:bg-gray-800 border dark:border-gray-700 border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:border-violet-400 hover:text-violet-600 dark:hover:text-violet-300 dark:text-violet-400'
                        }`}
                      >
                        Week {w.week}
                        {wDone > 0 && (
                          <span className={`ml-1.5 text-[10px] px-1.5 py-0.5 rounded-full ${
                            isActive ? 'bg-white dark:bg-gray-800/20 text-white' : 'bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300 dark:bg-green-900/30 dark:text-green-400'
                          }`}>
                            {wDone}/{wTasks.length}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Current Week Daily Tasks */}
                {currentWeekData && (
                  <motion.div
                    key={selectedWeek}
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="bg-white dark:bg-gray-800 rounded-2xl shadow-soft overflow-hidden"
                  >
                    {/* Week header */}
                    <div className="px-6 py-4 border-b dark:border-gray-700 border-gray-100 dark:border-gray-700 flex items-center justify-between">
                      <div>
                        <h3 className="font-bold text-gray-800 dark:text-gray-100 text-lg">Week {currentWeekData.week}</h3>
                        <p className="text-sm text-gray-500 dark:text-gray-400">{currentWeekData.theme}</p>
                      </div>
                      <div className="text-right">
                        <span className={`text-sm font-semibold ${
                          completedCount === weekTasks.length && weekTasks.length > 0 ? 'text-green-600 dark:text-green-400' : 'text-violet-600 dark:text-violet-400'
                        }`}>
                          {completedCount}/{weekTasks.length} tasks
                        </span>
                        <div className="mt-1.5 w-28 h-1.5 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-violet-500 to-purple-500 rounded-full transition-all duration-500"
                            style={{ width: weekTasks.length > 0 ? `${(completedCount / weekTasks.length) * 100}%` : '0%' }}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Task rows */}
                    <div className="divide-y divide-gray-50 dark:divide-gray-700/50">
                      {weekTasks.length === 0 ? (
                        <p className="px-6 py-8 text-center text-gray-400 text-sm">No tasks defined for this week.</p>
                      ) : (
                        weekTasks.map((task, idx) => {
                          const key = taskKey(selectedWeek, task.day, task.subject);
                          const done = !!taskProgress[key];
                          return (
                            <motion.div
                              key={idx}
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              transition={{ delay: idx * 0.04 }}
                              className={`flex items-start gap-4 px-6 py-4 transition-colors ${
                                done ? 'bg-green-50 dark:bg-green-900/30/60 dark:bg-green-900/10' : 'hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700/30'
                              }`}
                            >
                              <button
                                onClick={() => toggleTask(selectedWeek, task.day, task.subject)}
                                className={`mt-0.5 min-w-[44px] min-h-[44px] flex-shrink-0 flex items-center justify-center rounded-md transition-all touch-manipulation ${
                                  done
                                    ? 'text-green-500'
                                    : 'text-gray-300 dark:text-gray-600 dark:text-gray-400 hover:text-violet-500'
                                }`}
                                aria-label={done ? 'Mark incomplete' : 'Mark complete'}
                              >
                                <div className={`w-5 h-5 rounded-md border-2 flex items-center justify-center transition-all ${
                                  done
                                    ? 'bg-green-500 border-green-500 shadow-sm shadow-green-500/30'
                                    : 'border-gray-300 dark:border-gray-600 hover:border-violet-500'
                                }`}>
                                  {done && <Check className="w-3 h-3 text-white" />}
                                </div>
                              </button>

                              <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span className={`text-sm font-bold ${
                                    done ? 'text-gray-400 line-through' : 'text-gray-800 dark:text-gray-100'
                                  }`}>
                                    {task.day}
                                  </span>
                                  <span className="text-xs px-2 py-0.5 bg-violet-100 dark:bg-violet-900/30 text-violet-700 dark:text-violet-300 rounded-full font-medium">
                                    {task.subject}
                                  </span>
                                </div>
                                <p className={`text-sm mt-0.5 ${
                                  done ? 'text-gray-400 line-through' : 'text-gray-600 dark:text-gray-300'
                                }`}>
                                  {task.topic}
                                </p>
                              </div>

                              <span className="text-xs text-gray-400 dark:text-gray-500 dark:text-gray-400 flex items-center gap-1 flex-shrink-0">
                                <Clock className="w-3 h-3" />
                                {task.duration_min}m
                              </span>
                            </motion.div>
                          );
                        })
                      )}
                    </div>
                  </motion.div>
                )}

                {/* Replace plan CTA */}
                <div className="text-center pt-2">
                  <button
                    onClick={() => navigate('/ai-chat?q=Create+a+detailed+study+plan+for+me+with+weekly+tasks')}
                    className="text-sm text-violet-600 dark:text-violet-400 hover:text-violet-700 dark:hover:text-violet-300 dark:text-violet-400 font-medium underline underline-offset-2"
                  >
                    Ask AI for a new plan
                  </button>
                </div>
              </div>
            );
          })()}
        </div>
      )}


      <AnimatePresence>
        {showAddGoal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setShowAddGoal(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white dark:bg-gray-800 rounded-3xl max-w-lg w-full max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100">Create Study Goal</h2>
                  <button
                    onClick={() => setShowAddGoal(false)}
                    className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 rounded-full transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <form onSubmit={(e) => {
                  e.preventDefault();
                  const formData = new FormData(e.currentTarget);
                  const newGoal: StudyGoal = {
                    id: Date.now().toString(),
                    title: formData.get('title') as string,
                    description: formData.get('description') as string,
                    targetDate: formData.get('targetDate') as string,
                    category: formData.get('category') as string,
                    priority: formData.get('priority') as 'high' | 'medium' | 'low',
                    progress: 0,
                    milestones: [],
                    tasks: [],
                    createdAt: new Date().toISOString()
                  };
                  setGoals([...goals, newGoal]);
                  trackStudyPlanCreated(newGoal.category || 'general');
                  setShowAddGoal(false);
                }} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Goal Title</label>
                    <input
                      type="text"
                      name="title"
                      required
                      className="w-full px-4 py-2 text-base border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      placeholder="e.g., Complete JEE Preparation"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Description</label>
                    <textarea
                      name="description"
                      rows={3}
                      className="w-full px-4 py-2 text-base border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      placeholder="Describe your goal..."
                    ></textarea>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Target Date</label>
                      <input
                        type="date"
                        name="targetDate"
                        required
                        className="w-full px-4 py-2 text-base border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Category</label>
                      <select
                        name="category"
                        className="w-full px-4 py-2 text-base border dark:border-gray-700 border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                      >
                        <option value="Engineering">Engineering</option>
                        <option value="Medical">Medical</option>
                        <option value="Management">Management</option>
                        <option value="Civil Services">Civil Services</option>
                        <option value="Abroad Studies">Abroad Studies</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Priority</label>
                    <div className="flex gap-4">
                      {['high', 'medium', 'low'].map((priority) => (
                        <label key={priority} className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="radio"
                            name="priority"
                            value={priority}
                            defaultChecked={priority === 'medium'}
                            className="text-primary-600 dark:text-primary-400 focus:ring-primary-500"
                          />
                          <span className="capitalize">{priority}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div className="flex gap-3 pt-4">
                    <button
                      type="button"
                      onClick={() => setShowAddGoal(false)}
                      className="flex-1 px-4 py-2 border dark:border-gray-700 border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700 transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="flex-1 btn-primary flex items-center justify-center gap-2"
                    >
                      <Save className="w-4 h-4" />
                      Create Goal
                    </button>
                  </div>
                </form>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Goal Details Modal */}
      <AnimatePresence>
        {selectedGoal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setSelectedGoal(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white dark:bg-gray-800 rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100">{selectedGoal.title}</h2>
                  <button
                    onClick={() => setSelectedGoal(null)}
                    className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 rounded-full transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <p className="text-gray-600 dark:text-gray-300 mb-6">{selectedGoal.description}</p>

                {/* Progress */}
                <div className="mb-6">
                  <div className="flex items-center justify-between text-sm mb-2">
                    <span className="font-medium text-gray-700 dark:text-gray-300">Overall Progress</span>
                    <span className="font-bold text-primary-600 dark:text-primary-400">{selectedGoal.progress}%</span>
                  </div>
                  <div className="h-4 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-primary-500 to-accent-500 rounded-full"
                      style={{ width: `${selectedGoal.progress}%` }}
                    />
                  </div>
                </div>

                {/* All Milestones */}
                <div className="mb-6">
                  <h3 className="font-bold text-gray-800 dark:text-gray-100 mb-4">All Milestones</h3>
                  <div className="space-y-2">
                    {selectedGoal.milestones.map((milestone) => (
                      <div
                        key={milestone.id}
                        onClick={() => toggleMilestone(selectedGoal.id, milestone.id)}
                        className={`flex items-center gap-3 p-3 rounded-xl cursor-pointer transition-colors dark:hover:bg-gray-700 ${
                          milestone.completed ? 'bg-green-50 dark:bg-green-900/30' : 'bg-gray-50 dark:bg-gray-900 hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700'
                        }`}
                      >
                        <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                          milestone.completed 
                            ? 'bg-green-500 border-green-500' 
                            : 'border-gray-300 dark:border-gray-600'
                        }`}>
                          {milestone.completed && <Check className="w-4 h-4 text-white" />}
                        </div>
                        <div className="flex-1">
                          <span className={`${milestone.completed ? 'line-through text-gray-400' : 'text-gray-700 dark:text-gray-300'}`}>
                            {milestone.title}
                          </span>
                        </div>
                        <span className="text-sm text-gray-500 dark:text-gray-400">
                          Due: {new Date(milestone.dueDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-3">
                  {!isTimerRunning && (
                    <button
                      onClick={() => {
                        startTimer(selectedGoal.id);
                        setSelectedGoal(null);
                      }}
                      className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-green-500 hover:bg-green-600 text-white rounded-xl transition-colors"
                    >
                      <Play className="w-5 h-5" />
                      Start Studying
                    </button>
                  )}
                  <button
                    onClick={() => setSelectedGoal(null)}
                    className="flex-1 px-4 py-3 border dark:border-gray-700 border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700 rounded-xl transition-colors"
                  >
                    Close
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default StudyPlannerPage;
