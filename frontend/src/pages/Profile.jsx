import { useEffect, useState } from 'react';
import { NavLink } from 'react-router';
import { useSelector } from 'react-redux';
import axiosClient from '../utils/axiosClient';
import Navbar from '../components/Navbar';
import {
  Mail, Calendar, Trophy, Target, Flame, Activity,
  CheckCircle2, Code2, TrendingUp, Award, Clock, Cpu, Zap, Star, Sparkles
} from 'lucide-react';

function Profile() {
  const { user } = useSelector((state) => state.auth);
  const [solvedProblems, setSolvedProblems] = useState([]);
  const [allProblems, setAllProblems] = useState([]);
  const [userStats, setUserStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [solvedRes, allRes, statsRes] = await Promise.all([
          axiosClient.get('/problem/problemSolvedByUser'),
          axiosClient.get('/problem/getAllProblem'),
          axiosClient.get('/problem/userStats')
        ]);
        setSolvedProblems(solvedRes.data || []);
        if (allRes.data.problems) {
          setAllProblems(allRes.data.problems);
        } else {
          setAllProblems(allRes.data || []);
        }
        setUserStats(statsRes.data || null);
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const stats = {
    total: allProblems.length,
    solved: solvedProblems.length,
    easy: {
      solved: solvedProblems.filter(p => p.difficulty === 'easy').length,
      total: allProblems.filter(p => p.difficulty === 'easy').length
    },
    medium: {
      solved: solvedProblems.filter(p => p.difficulty === 'medium').length,
      total: allProblems.filter(p => p.difficulty === 'medium').length
    },
    hard: {
      solved: solvedProblems.filter(p => p.difficulty === 'hard').length,
      total: allProblems.filter(p => p.difficulty === 'hard').length
    }
  };

  const progressPercentage = stats.total > 0 ? Math.round((stats.solved / stats.total) * 100) : 0;

  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'easy': return 'text-success';
      case 'medium': return 'text-warning';
      case 'hard': return 'text-error';
      default: return '';
    }
  };

  const getTagLabel = (tag) => {
    const labels = {
      array: 'Array',
      linkedList: 'Linked List',
      recursion: 'Recursion',
      basic: 'Basic'
    };
    return labels[tag] || tag;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-base-200">
        <Navbar />
        <div className="flex flex-col justify-center items-center h-[60vh] gap-4">
          <div className="relative">
            <div className="absolute inset-0 bg-primary/30 rounded-full blur-2xl animate-pulse"></div>
            <span className="loading loading-spinner loading-lg text-primary relative"></span>
          </div>
          <p className="text-base-content/60 animate-pulse">Loading your profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-base-200">
      <Navbar />

      {/* Hero Banner */}
      <div className="relative overflow-hidden bg-gradient-to-br from-primary/20 via-purple-500/10 to-secondary/20">
        <div className="absolute inset-0 opacity-30">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,_rgba(99,102,241,0.15)_1px,_transparent_0)] bg-[length:24px_24px]"></div>
        </div>
        <div className="container mx-auto px-4 py-12 relative">
          <div className="flex flex-col md:flex-row items-center gap-8">
            {/* Large Avatar */}
            <div className="relative group">
              <div className="absolute -inset-2 bg-gradient-to-r from-primary via-purple-500 to-secondary rounded-full blur-lg opacity-50 group-hover:opacity-75 transition-opacity animate-pulse"></div>
              <div className="relative bg-gradient-to-br from-primary to-purple-600 text-primary-content rounded-full w-32 h-32 flex items-center justify-center shadow-2xl ring-4 ring-base-100">
                <span className="text-5xl font-bold">{user?.firstName?.charAt(0).toUpperCase()}</span>
              </div>
              {user?.role === 'admin' && (
                <div className="absolute -bottom-2 -right-2 bg-gradient-to-r from-warning to-orange-500 rounded-full p-2 shadow-lg">
                  <Award className="h-5 w-5 text-white" />
                </div>
              )}
            </div>

            {/* User Info */}
            <div className="text-center md:text-left">
              <h1 className="text-4xl font-bold mb-2">
                <span className="bg-gradient-to-r from-primary via-purple-500 to-secondary bg-clip-text text-transparent">
                  {user?.firstName}
                </span>
              </h1>
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 text-base-content/70">
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4" />
                  <span>{user?.emailId}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  <span>Member since 2024</span>
                </div>
              </div>
              {user?.role === 'admin' && (
                <div className="mt-3">
                  <span className="inline-flex items-center gap-2 px-4 py-1.5 bg-gradient-to-r from-warning/20 to-orange-500/20 border border-warning/30 rounded-full text-warning text-sm font-medium">
                    <Sparkles className="h-4 w-4" />
                    Administrator
                  </span>
                </div>
              )}
            </div>

            {/* Quick Stats Cards */}
            <div className="flex-1 flex justify-end">
              <div className="grid grid-cols-3 gap-4">
                <div className="text-center p-4 bg-base-100/80 backdrop-blur-sm rounded-2xl shadow-xl border border-base-300">
                  <div className="text-3xl font-bold bg-gradient-to-r from-primary to-purple-500 bg-clip-text text-transparent">{stats.solved}</div>
                  <div className="text-xs text-base-content/60 mt-1">Solved</div>
                </div>
                <div className="text-center p-4 bg-base-100/80 backdrop-blur-sm rounded-2xl shadow-xl border border-base-300">
                  <div className="text-3xl font-bold bg-gradient-to-r from-success to-emerald-400 bg-clip-text text-transparent">{progressPercentage}%</div>
                  <div className="text-xs text-base-content/60 mt-1">Progress</div>
                </div>
                <div className="text-center p-4 bg-base-100/80 backdrop-blur-sm rounded-2xl shadow-xl border border-base-300">
                  <div className="text-3xl font-bold bg-gradient-to-r from-secondary to-pink-400 bg-clip-text text-transparent">{userStats?.acceptanceRate || 0}%</div>
                  <div className="text-xs text-base-content/60 mt-1">Accuracy</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Left Column */}
          <div className="space-y-6">
            {/* Circular Progress */}
            <div className="card bg-base-100 shadow-xl border border-base-300 overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-primary/20 to-transparent rounded-bl-full"></div>
              <div className="card-body items-center text-center relative">
                <h3 className="card-title gap-2 mb-4">
                  <Activity className="h-5 w-5 text-primary" />
                  Overall Progress
                </h3>

                {/* Circular Progress Ring */}
                <div className="relative w-40 h-40">
                  <svg className="w-full h-full transform -rotate-90">
                    <circle
                      cx="80"
                      cy="80"
                      r="70"
                      stroke="currentColor"
                      strokeWidth="12"
                      fill="none"
                      className="text-base-300"
                    />
                    <circle
                      cx="80"
                      cy="80"
                      r="70"
                      stroke="url(#progressGradient)"
                      strokeWidth="12"
                      fill="none"
                      strokeLinecap="round"
                      strokeDasharray={`${progressPercentage * 4.4} 440`}
                      className="transition-all duration-1000 ease-out"
                    />
                    <defs>
                      <linearGradient id="progressGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#6366f1" />
                        <stop offset="100%" stopColor="#a855f7" />
                      </linearGradient>
                    </defs>
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-4xl font-bold bg-gradient-to-r from-primary to-purple-500 bg-clip-text text-transparent">
                      {progressPercentage}%
                    </span>
                    <span className="text-sm text-base-content/60">{stats.solved}/{stats.total}</span>
                  </div>
                </div>

                {/* Difficulty Mini Stats */}
                <div className="w-full grid grid-cols-3 gap-2 mt-4">
                  <div className="p-2 bg-success/10 rounded-lg border border-success/20 text-center">
                    <div className="text-success font-bold">{stats.easy.solved}</div>
                    <div className="text-xs text-base-content/60">Easy</div>
                  </div>
                  <div className="p-2 bg-warning/10 rounded-lg border border-warning/20 text-center">
                    <div className="text-warning font-bold">{stats.medium.solved}</div>
                    <div className="text-xs text-base-content/60">Medium</div>
                  </div>
                  <div className="p-2 bg-error/10 rounded-lg border border-error/20 text-center">
                    <div className="text-error font-bold">{stats.hard.solved}</div>
                    <div className="text-xs text-base-content/60">Hard</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Achievements */}
            <div className="card bg-base-100 shadow-xl border border-base-300 overflow-hidden">
              <div className="absolute top-0 left-0 w-24 h-24 bg-gradient-to-br from-warning/20 to-transparent rounded-br-full"></div>
              <div className="card-body relative">
                <h3 className="card-title gap-2">
                  <div className="p-2 rounded-xl bg-gradient-to-br from-warning to-orange-500 shadow-lg shadow-warning/25">
                    <Trophy className="h-5 w-5 text-white" />
                  </div>
                  Achievements
                </h3>
                <div className="grid grid-cols-2 gap-3 mt-2">
                  {stats.solved >= 1 && (
                    <div className="group relative p-3 bg-gradient-to-br from-primary/10 to-purple-500/10 rounded-xl border border-primary/20 hover:scale-105 transition-all duration-300 cursor-default">
                      <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-purple-500/20 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity"></div>
                      <div className="relative flex flex-col items-center gap-2">
                        <div className="p-2 bg-primary/20 rounded-lg">
                          <Flame className="h-5 w-5 text-primary" />
                        </div>
                        <span className="text-xs font-medium text-center">First Problem</span>
                      </div>
                    </div>
                  )}
                  {stats.solved >= 5 && (
                    <div className="group relative p-3 bg-gradient-to-br from-warning/10 to-orange-500/10 rounded-xl border border-warning/20 hover:scale-105 transition-all duration-300 cursor-default">
                      <div className="absolute inset-0 bg-gradient-to-br from-warning/20 to-orange-500/20 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity"></div>
                      <div className="relative flex flex-col items-center gap-2">
                        <div className="p-2 bg-warning/20 rounded-lg">
                          <Star className="h-5 w-5 text-warning" />
                        </div>
                        <span className="text-xs font-medium text-center">5 Solved</span>
                      </div>
                    </div>
                  )}
                  {stats.solved >= 10 && (
                    <div className="group relative p-3 bg-gradient-to-br from-secondary/10 to-pink-500/10 rounded-xl border border-secondary/20 hover:scale-105 transition-all duration-300 cursor-default">
                      <div className="absolute inset-0 bg-gradient-to-br from-secondary/20 to-pink-500/20 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity"></div>
                      <div className="relative flex flex-col items-center gap-2">
                        <div className="p-2 bg-secondary/20 rounded-lg">
                          <Award className="h-5 w-5 text-secondary" />
                        </div>
                        <span className="text-xs font-medium text-center">10 Solved</span>
                      </div>
                    </div>
                  )}
                  {stats.easy.solved >= stats.easy.total && stats.easy.total > 0 && (
                    <div className="group relative p-3 bg-gradient-to-br from-success/10 to-emerald-500/10 rounded-xl border border-success/20 hover:scale-105 transition-all duration-300 cursor-default">
                      <div className="absolute inset-0 bg-gradient-to-br from-success/20 to-emerald-500/20 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity"></div>
                      <div className="relative flex flex-col items-center gap-2">
                        <div className="p-2 bg-success/20 rounded-lg">
                          <CheckCircle2 className="h-5 w-5 text-success" />
                        </div>
                        <span className="text-xs font-medium text-center">Easy Master</span>
                      </div>
                    </div>
                  )}
                  {stats.solved === 0 && (
                    <div className="col-span-2 text-center py-6">
                      <Target className="h-10 w-10 mx-auto text-base-content/20 mb-2" />
                      <p className="text-sm text-base-content/60">Solve problems to earn achievements!</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Right Column - Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Difficulty Progress */}
            <div className="card bg-base-100 shadow-xl border border-base-300 overflow-hidden">
              <div className="absolute top-0 right-0 w-40 h-40 bg-gradient-to-bl from-primary/10 to-transparent"></div>
              <div className="card-body relative">
                <h3 className="card-title gap-2 mb-4">
                  <div className="p-2 rounded-xl bg-gradient-to-br from-primary to-purple-600 shadow-lg shadow-primary/25">
                    <TrendingUp className="h-5 w-5 text-white" />
                  </div>
                  Progress by Difficulty
                </h3>

                <div className="space-y-6">
                  {/* Easy */}
                  <div className="group">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-3">
                        <div className="w-3 h-3 rounded-full bg-success shadow-lg shadow-success/50"></div>
                        <span className="font-medium">Easy</span>
                      </div>
                      <span className="text-sm font-semibold text-success">{stats.easy.solved}/{stats.easy.total}</span>
                    </div>
                    <div className="relative h-4 bg-base-200 rounded-full overflow-hidden">
                      <div
                        className="absolute inset-y-0 left-0 bg-gradient-to-r from-success to-emerald-400 rounded-full transition-all duration-1000 ease-out"
                        style={{ width: `${stats.easy.total > 0 ? (stats.easy.solved / stats.easy.total) * 100 : 0}%` }}
                      >
                        <div className="absolute inset-0 bg-white/20 animate-pulse"></div>
                      </div>
                    </div>
                  </div>

                  {/* Medium */}
                  <div className="group">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-3">
                        <div className="w-3 h-3 rounded-full bg-warning shadow-lg shadow-warning/50"></div>
                        <span className="font-medium">Medium</span>
                      </div>
                      <span className="text-sm font-semibold text-warning">{stats.medium.solved}/{stats.medium.total}</span>
                    </div>
                    <div className="relative h-4 bg-base-200 rounded-full overflow-hidden">
                      <div
                        className="absolute inset-y-0 left-0 bg-gradient-to-r from-warning to-amber-400 rounded-full transition-all duration-1000 ease-out"
                        style={{ width: `${stats.medium.total > 0 ? (stats.medium.solved / stats.medium.total) * 100 : 0}%` }}
                      >
                        <div className="absolute inset-0 bg-white/20 animate-pulse"></div>
                      </div>
                    </div>
                  </div>

                  {/* Hard */}
                  <div className="group">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-3">
                        <div className="w-3 h-3 rounded-full bg-error shadow-lg shadow-error/50"></div>
                        <span className="font-medium">Hard</span>
                      </div>
                      <span className="text-sm font-semibold text-error">{stats.hard.solved}/{stats.hard.total}</span>
                    </div>
                    <div className="relative h-4 bg-base-200 rounded-full overflow-hidden">
                      <div
                        className="absolute inset-y-0 left-0 bg-gradient-to-r from-error to-rose-400 rounded-full transition-all duration-1000 ease-out"
                        style={{ width: `${stats.hard.total > 0 ? (stats.hard.solved / stats.hard.total) * 100 : 0}%` }}
                      >
                        <div className="absolute inset-0 bg-white/20 animate-pulse"></div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Submission Statistics */}
            {userStats && (
              <div className="card bg-base-100 shadow-xl border border-base-300 overflow-hidden">
                <div className="absolute top-0 left-0 w-32 h-32 bg-gradient-to-br from-cyan-500/10 to-transparent rounded-br-full"></div>
                <div className="card-body relative">
                  <h3 className="card-title gap-2 mb-4">
                    <div className="p-2 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 shadow-lg shadow-cyan-500/25">
                      <Zap className="h-5 w-5 text-white" />
                    </div>
                    Submission Statistics
                  </h3>

                  {/* Stats Grid */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                    <div className="group relative p-4 bg-gradient-to-br from-base-200 to-base-300/50 rounded-2xl border border-base-300 hover:scale-105 transition-all duration-300">
                      <div className="text-3xl font-bold bg-gradient-to-r from-primary to-purple-500 bg-clip-text text-transparent">{userStats.totalSubmissions}</div>
                      <div className="text-xs text-base-content/60 mt-1">Total Submissions</div>
                    </div>
                    <div className="group relative p-4 bg-gradient-to-br from-success/10 to-emerald-500/5 rounded-2xl border border-success/20 hover:scale-105 transition-all duration-300">
                      <div className="text-3xl font-bold text-success">{userStats.acceptedSubmissions}</div>
                      <div className="text-xs text-base-content/60 mt-1">Accepted</div>
                    </div>
                    <div className="group relative p-4 bg-gradient-to-br from-error/10 to-rose-500/5 rounded-2xl border border-error/20 hover:scale-105 transition-all duration-300">
                      <div className="text-3xl font-bold text-error">{userStats.wrongSubmissions}</div>
                      <div className="text-xs text-base-content/60 mt-1">Wrong Answer</div>
                    </div>
                    <div className="group relative p-4 bg-gradient-to-br from-warning/10 to-amber-500/5 rounded-2xl border border-warning/20 hover:scale-105 transition-all duration-300">
                      <div className="text-3xl font-bold text-warning">{userStats.acceptanceRate}%</div>
                      <div className="text-xs text-base-content/60 mt-1">Acceptance Rate</div>
                    </div>
                  </div>

                  {/* Performance & Languages */}
                  <div className="grid md:grid-cols-2 gap-4">
                    {/* Performance Metrics */}
                    {userStats.avgRuntime > 0 && (
                      <div className="p-4 bg-base-200/50 rounded-xl">
                        <h4 className="text-sm font-medium mb-3 text-base-content/70">Performance Metrics</h4>
                        <div className="space-y-3">
                          <div className="flex items-center gap-3">
                            <div className="p-2 bg-info/20 rounded-lg">
                              <Clock className="h-4 w-4 text-info" />
                            </div>
                            <div>
                              <div className="font-semibold">{userStats.avgRuntime} ms</div>
                              <div className="text-xs text-base-content/60">Avg Runtime</div>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            <div className="p-2 bg-secondary/20 rounded-lg">
                              <Cpu className="h-4 w-4 text-secondary" />
                            </div>
                            <div>
                              <div className="font-semibold">{userStats.avgMemory} KB</div>
                              <div className="text-xs text-base-content/60">Avg Memory</div>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Language Stats */}
                    {Object.keys(userStats.languageStats || {}).length > 0 && (
                      <div className="p-4 bg-base-200/50 rounded-xl">
                        <h4 className="text-sm font-medium mb-3 text-base-content/70">Languages Used</h4>
                        <div className="flex flex-wrap gap-2">
                          {Object.entries(userStats.languageStats).map(([lang, data]) => (
                            <div key={lang} className="flex items-center gap-2 px-3 py-2 bg-base-100 rounded-lg border border-base-300">
                              <Code2 className="h-4 w-4 text-primary" />
                              <span className="capitalize font-medium">{lang}</span>
                              <span className="text-xs px-2 py-0.5 bg-success/20 text-success rounded-full">{data.accepted}/{data.total}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Recent Solved Problems */}
            <div className="card bg-base-100 shadow-xl border border-base-300 overflow-hidden">
              <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-success/10 to-transparent rounded-bl-full"></div>
              <div className="card-body relative">
                <h3 className="card-title gap-2 mb-4">
                  <div className="p-2 rounded-xl bg-gradient-to-br from-success to-emerald-600 shadow-lg shadow-success/25">
                    <CheckCircle2 className="h-5 w-5 text-white" />
                  </div>
                  Solved Problems
                </h3>

                {solvedProblems.length === 0 ? (
                  <div className="text-center py-12">
                    <div className="relative inline-block mb-4">
                      <div className="absolute inset-0 bg-primary/20 rounded-full blur-xl animate-pulse"></div>
                      <Target className="h-16 w-16 mx-auto text-base-content/20 relative" />
                    </div>
                    <p className="text-base-content/60 mb-4">No problems solved yet</p>
                    <NavLink to="/problems" className="btn btn-primary gap-2">
                      <Code2 className="h-4 w-4" />
                      Start Solving
                    </NavLink>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {solvedProblems.slice(0, 8).map((problem, index) => (
                      <NavLink
                        key={problem._id}
                        to={`/problem/${problem._id}`}
                        className="group flex items-center justify-between p-3 rounded-xl hover:bg-base-200 transition-all duration-200"
                        style={{ animationDelay: `${index * 50}ms` }}
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-success/20 flex items-center justify-center text-success group-hover:scale-110 transition-transform">
                            <CheckCircle2 className="h-4 w-4" />
                          </div>
                          <div>
                            <span className="font-medium group-hover:text-primary transition-colors">{problem.title}</span>
                            <div className="flex items-center gap-2 mt-0.5">
                              <span className={`text-xs capitalize ${getDifficultyColor(problem.difficulty)}`}>
                                {problem.difficulty}
                              </span>
                              <span className="text-xs text-base-content/40">|</span>
                              <span className="text-xs text-base-content/60">{getTagLabel(problem.tags)}</span>
                            </div>
                          </div>
                        </div>
                        <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                          <span className="text-xs text-primary">View →</span>
                        </div>
                      </NavLink>
                    ))}
                    {solvedProblems.length > 8 && (
                      <div className="text-center pt-4">
                        <span className="text-sm text-base-content/60">
                          +{solvedProblems.length - 8} more problems solved
                        </span>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Profile;
