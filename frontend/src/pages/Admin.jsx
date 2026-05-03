import { useEffect, useState } from 'react';
import { NavLink } from 'react-router';
import { Plus, Trash2, Video, BarChart3, FileText, Users, Settings } from 'lucide-react';
import Navbar from '../components/Navbar';
import axiosClient from '../utils/axiosClient';

function Admin() {
  const [stats, setStats] = useState({
    totalProblems: 0,
    easy: 0,
    medium: 0,
    hard: 0
  });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const { data } = await axiosClient.get('/problem/getAllProblem?limit=100');
        // Handle paginated response format: { problems: [...], pagination: {...} }
        const problems = data.problems || data || [];
        if (Array.isArray(problems)) {
          setStats({
            totalProblems: problems.length,
            easy: problems.filter(p => p.difficulty === 'easy').length,
            medium: problems.filter(p => p.difficulty === 'medium').length,
            hard: problems.filter(p => p.difficulty === 'hard').length
          });
        }
      } catch (error) {
        console.error('Error fetching stats:', error);
      }
    };
    fetchStats();
  }, []);

  const adminOptions = [
    {
      id: 'create',
      title: 'Add Question',
      description: 'Create a new coding challenge with test cases and solutions',
      icon: Plus,
      color: 'text-success',
      bgColor: 'bg-success/10',
      borderColor: 'border-success/30',
      route: '/admin/create'
    },
    {
      id: 'delete',
      title: 'Manage Questions',
      description: 'View, edit, or delete existing questions',
      icon: Trash2,
      color: 'text-error',
      bgColor: 'bg-error/10',
      borderColor: 'border-error/30',
      route: '/admin/delete'
    },
    {
      id: 'video',
      title: 'Editorial Videos',
      description: 'Upload and manage solution videos for questions',
      icon: Video,
      color: 'text-info',
      bgColor: 'bg-info/10',
      borderColor: 'border-info/30',
      route: '/admin/video'
    }
  ];

  return (
    <div className="min-h-screen bg-base-200">
      <Navbar />

      <div className="container mx-auto px-4 py-8">
        {/* Header with subtle 3D effect */}
        <div className="mb-8">
          <div className="flex items-center gap-4 mb-2">
            <div className="relative">
              <div className="absolute inset-0 bg-primary/20 rounded-xl blur-lg"></div>
              <div className="relative p-3 bg-gradient-to-br from-primary to-purple-600 rounded-xl shadow-lg">
                <Settings className="h-7 w-7 text-white" />
              </div>
            </div>
            <div>
              <h1 className="text-3xl font-bold">Admin Dashboard</h1>
              <p className="text-base-content/60">
                Manage questions, videos, and platform content
              </p>
            </div>
          </div>
        </div>

        {/* Stats Cards with subtle 3D */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {/* Total Problems */}
          <div className="stat bg-base-100 rounded-xl shadow-[0_4px_20px_-4px_rgba(99,102,241,0.15)] border border-primary/10 hover:shadow-[0_6px_25px_-4px_rgba(99,102,241,0.25)] hover:-translate-y-0.5 transition-all duration-300">
            <div className="stat-figure">
              <div className="p-2 bg-gradient-to-br from-primary/20 to-purple-500/20 rounded-lg">
                <FileText className="h-6 w-6 text-primary" />
              </div>
            </div>
            <div className="stat-title">Total Questions</div>
            <div className="stat-value text-primary">{stats.totalProblems}</div>
          </div>

          {/* Easy */}
          <div className="stat bg-base-100 rounded-xl shadow-[0_4px_20px_-4px_rgba(34,197,94,0.15)] border border-success/10 hover:shadow-[0_6px_25px_-4px_rgba(34,197,94,0.25)] hover:-translate-y-0.5 transition-all duration-300">
            <div className="stat-figure">
              <div className="p-2 bg-gradient-to-br from-success/20 to-emerald-500/20 rounded-lg">
                <BarChart3 className="h-6 w-6 text-success" />
              </div>
            </div>
            <div className="stat-title">Easy</div>
            <div className="stat-value text-success">{stats.easy}</div>
          </div>

          {/* Medium */}
          <div className="stat bg-base-100 rounded-xl shadow-[0_4px_20px_-4px_rgba(234,179,8,0.15)] border border-warning/10 hover:shadow-[0_6px_25px_-4px_rgba(234,179,8,0.25)] hover:-translate-y-0.5 transition-all duration-300">
            <div className="stat-figure">
              <div className="p-2 bg-gradient-to-br from-warning/20 to-amber-500/20 rounded-lg">
                <BarChart3 className="h-6 w-6 text-warning" />
              </div>
            </div>
            <div className="stat-title">Medium</div>
            <div className="stat-value text-warning">{stats.medium}</div>
          </div>

          {/* Hard */}
          <div className="stat bg-base-100 rounded-xl shadow-[0_4px_20px_-4px_rgba(239,68,68,0.15)] border border-error/10 hover:shadow-[0_6px_25px_-4px_rgba(239,68,68,0.25)] hover:-translate-y-0.5 transition-all duration-300">
            <div className="stat-figure">
              <div className="p-2 bg-gradient-to-br from-error/20 to-rose-500/20 rounded-lg">
                <BarChart3 className="h-6 w-6 text-error" />
              </div>
            </div>
            <div className="stat-title">Hard</div>
            <div className="stat-value text-error">{stats.hard}</div>
          </div>
        </div>

        {/* Quick Actions with subtle 3D */}
        <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          {adminOptions.map((option) => {
            const IconComponent = option.icon;
            const shadowColor = option.id === 'create' ? 'rgba(34,197,94,0.15)' : option.id === 'delete' ? 'rgba(239,68,68,0.15)' : 'rgba(56,189,248,0.15)';
            const hoverShadowColor = option.id === 'create' ? 'rgba(34,197,94,0.25)' : option.id === 'delete' ? 'rgba(239,68,68,0.25)' : 'rgba(56,189,248,0.25)';
            return (
              <NavLink
                key={option.id}
                to={option.route}
                className="group card bg-base-100 rounded-xl border hover:-translate-y-1 transition-all duration-300 overflow-hidden"
                style={{
                  boxShadow: `0 4px 20px -4px ${shadowColor}`,
                  borderColor: option.id === 'create' ? 'rgba(34,197,94,0.1)' : option.id === 'delete' ? 'rgba(239,68,68,0.1)' : 'rgba(56,189,248,0.1)'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.boxShadow = `0 8px 30px -4px ${hoverShadowColor}`;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.boxShadow = `0 4px 20px -4px ${shadowColor}`;
                }}
              >
                <div className="card-body">
                  <div className={`p-3 rounded-xl w-fit group-hover:scale-110 transition-transform duration-200`}
                    style={{
                      background: option.id === 'create'
                        ? 'linear-gradient(to bottom right, rgba(34,197,94,0.2), rgba(16,185,129,0.2))'
                        : option.id === 'delete'
                        ? 'linear-gradient(to bottom right, rgba(239,68,68,0.2), rgba(244,63,94,0.2))'
                        : 'linear-gradient(to bottom right, rgba(56,189,248,0.2), rgba(14,165,233,0.2))'
                    }}
                  >
                    <IconComponent className={`h-6 w-6 ${option.color}`} />
                  </div>
                  <h3 className="card-title text-lg mt-3">{option.title}</h3>
                  <p className="text-base-content/60 text-sm">{option.description}</p>
                  <div className="card-actions justify-end mt-4">
                    <span className={`${option.color} text-sm font-medium group-hover:underline`}>
                      Go to {option.title} →
                    </span>
                  </div>
                </div>
              </NavLink>
            );
          })}
        </div>

        {/* Platform Overview with subtle 3D */}
        <div className="card bg-base-100 shadow-lg border border-base-300">
          <div className="card-body">
            <h2 className="card-title gap-2">
              <div className="p-2 bg-secondary/10 rounded-lg">
                <Users className="h-5 w-5 text-secondary" />
              </div>
              Platform Overview
            </h2>
            <div className="grid md:grid-cols-3 gap-4 mt-4">
              <div className="text-center p-5 bg-gradient-to-br from-primary/5 to-purple-500/5 rounded-xl border border-primary/10 hover:-translate-y-0.5 transition-all duration-200">
                <div className="text-3xl font-bold text-primary mb-1">{stats.totalProblems}</div>
                <div className="text-sm text-base-content/60">Total Questions</div>
              </div>
              <div className="text-center p-5 bg-gradient-to-br from-secondary/5 to-pink-500/5 rounded-xl border border-secondary/10 hover:-translate-y-0.5 transition-all duration-200">
                <div className="text-3xl font-bold text-secondary mb-1">3</div>
                <div className="text-sm text-base-content/60">Languages Supported</div>
              </div>
              <div className="text-center p-5 bg-gradient-to-br from-accent/5 to-cyan-500/5 rounded-xl border border-accent/10 hover:-translate-y-0.5 transition-all duration-200">
                <div className="text-3xl font-bold text-accent mb-1">4</div>
                <div className="text-sm text-base-content/60">Question Categories</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Admin;
