import { useEffect, useState } from 'react';
import { NavLink } from 'react-router';
import { useSelector } from 'react-redux';
import axiosClient from '../utils/axiosClient';
import Navbar from '../components/Navbar';
import { Search, CheckCircle2, Circle, Code2, ChevronRight, ChevronLeft, Filter, Trophy, Zap, Target } from 'lucide-react';

function Problems() {
  const { user } = useSelector((state) => state.auth);
  const [problems, setProblems] = useState([]);
  const [solvedProblems, setSolvedProblems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({
    difficulty: 'all',
    tag: 'all',
    status: 'all'
  });
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalProblems: 0,
    hasNextPage: false,
    hasPrevPage: false
  });

  const fetchProblems = async (page = 1) => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: page.toString(),
        limit: '20'
      });

      if (filters.difficulty !== 'all') params.append('difficulty', filters.difficulty);
      if (filters.tag !== 'all') params.append('tag', filters.tag);
      if (searchTerm) params.append('search', searchTerm);

      const [problemsRes, solvedRes] = await Promise.all([
        axiosClient.get(`/problem/getAllProblem?${params.toString()}`),
        user ? axiosClient.get('/problem/problemSolvedByUser') : Promise.resolve({ data: [] })
      ]);

      if (problemsRes.data.problems) {
        setProblems(problemsRes.data.problems);
        setPagination(problemsRes.data.pagination);
      } else {
        setProblems(problemsRes.data);
      }
      setSolvedProblems(solvedRes.data || []);
    } catch (error) {
      console.error('Error fetching questions:', error);
      setProblems([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProblems(1);
  }, [user, filters.difficulty, filters.tag]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchProblems(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  const isSolved = (problemId) => solvedProblems.some(sp => sp._id === problemId);

  const filteredProblems = problems.filter(problem => {
    const matchesStatus = filters.status === 'all' ||
      (filters.status === 'solved' && isSolved(problem._id)) ||
      (filters.status === 'unsolved' && !isSolved(problem._id));
    return matchesStatus;
  });

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= pagination.totalPages) {
      fetchProblems(newPage);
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

  const getTagIcon = (tag) => {
    switch (tag) {
      case 'array': return '📊';
      case 'linkedList': return '🔗';
      case 'recursion': return '🔄';
      case 'basic': return '📝';
      default: return '💡';
    }
  };

  // Calculate stats
  const solvedCount = solvedProblems.length;
  const easyCount = solvedProblems.filter(p => p.difficulty === 'easy').length;
  const mediumCount = solvedProblems.filter(p => p.difficulty === 'medium').length;
  const hardCount = solvedProblems.filter(p => p.difficulty === 'hard').length;

  return (
    <div className="min-h-screen bg-base-200">
      <Navbar />

      {/* Hero Section */}
      <div className="relative overflow-hidden bg-gradient-to-br from-primary/10 via-purple-500/5 to-secondary/10">
        <div className="absolute inset-0 opacity-30">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(99,102,241,0.15)_1px,transparent_0)] bg-[length:32px_32px]"></div>
        </div>
        <div className="container mx-auto px-4 py-10 relative">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-8">
            {/* Left: Title and Description */}
            <div className="flex items-center gap-6">
              <div className="relative group">
                <div className="absolute -inset-2 bg-gradient-to-r from-primary via-purple-500 to-secondary rounded-2xl blur-lg opacity-40 group-hover:opacity-60 transition-opacity"></div>
                <div className="relative p-4 bg-gradient-to-br from-primary to-purple-600 rounded-2xl shadow-2xl">
                  <Code2 className="h-10 w-10 text-white" />
                </div>
              </div>
              <div>
                <h1 className="text-4xl font-bold mb-2">
                  <span className="bg-gradient-to-r from-primary via-purple-500 to-secondary bg-clip-text text-transparent">
                    Question Bank
                  </span>
                </h1>
                <p className="text-base-content/60 text-lg">Master algorithms and data structures</p>
              </div>
            </div>

            {/* Right: Quick Stats */}
            {user && (
              <div className="flex gap-4">
                <div className="flex items-center gap-3 px-5 py-3 bg-base-100/80 backdrop-blur-sm rounded-2xl shadow-xl border border-base-300">
                  <div className="p-2 bg-primary/20 rounded-xl">
                    <Trophy className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-primary">{solvedCount}</div>
                    <div className="text-xs text-base-content/60">Solved</div>
                  </div>
                </div>
                <div className="hidden sm:flex items-center gap-2 px-4 py-3 bg-base-100/80 backdrop-blur-sm rounded-2xl shadow-xl border border-base-300">
                  <span className="px-2 py-1 bg-success/20 text-success rounded-lg text-sm font-bold">{easyCount}</span>
                  <span className="px-2 py-1 bg-warning/20 text-warning rounded-lg text-sm font-bold">{mediumCount}</span>
                  <span className="px-2 py-1 bg-error/20 text-error rounded-lg text-sm font-bold">{hardCount}</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* Search and Filters */}
        <div className="card bg-base-100 shadow-xl border border-base-300 mb-6 overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-bl from-primary/5 to-transparent"></div>
          <div className="card-body p-5 relative">
            <div className="flex flex-col lg:flex-row gap-4">
              {/* Search */}
              <div className="relative flex-1">
                <div className="absolute left-4 top-1/2 -translate-y-1/2">
                  <Search className="h-5 w-5 text-primary" />
                </div>
                <input
                  type="text"
                  placeholder="Search questions by title..."
                  className="input input-bordered w-full pl-12 h-12 text-base bg-base-200/50 border-base-300 focus:border-primary focus:bg-base-100 transition-all"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>

              {/* Filters */}
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-2 text-base-content/60">
                  <Filter className="h-4 w-4" />
                  <span className="text-sm font-medium hidden sm:inline">Filters:</span>
                </div>

                <select
                  className="select select-bordered h-12 min-h-0 bg-base-200/50 border-base-300 focus:border-primary"
                  value={filters.status}
                  onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                >
                  <option value="all">All Status</option>
                  <option value="solved">Solved</option>
                  <option value="unsolved">Unsolved</option>
                </select>

                <select
                  className="select select-bordered h-12 min-h-0 bg-base-200/50 border-base-300 focus:border-primary"
                  value={filters.difficulty}
                  onChange={(e) => setFilters({ ...filters, difficulty: e.target.value })}
                >
                  <option value="all">All Difficulty</option>
                  <option value="easy">Easy</option>
                  <option value="medium">Medium</option>
                  <option value="hard">Hard</option>
                </select>

                <select
                  className="select select-bordered h-12 min-h-0 bg-base-200/50 border-base-300 focus:border-primary"
                  value={filters.tag}
                  onChange={(e) => setFilters({ ...filters, tag: e.target.value })}
                >
                  <option value="all">All Tags</option>
                  <option value="array">Array</option>
                  <option value="linkedList">Linked List</option>
                  <option value="recursion">Recursion</option>
                  <option value="basic">Basic</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Problems List */}
        <div className="card bg-base-100 shadow-xl border border-base-300 overflow-hidden">
          {loading ? (
            <div className="flex flex-col justify-center items-center p-16 gap-4">
              <div className="relative">
                <div className="absolute inset-0 bg-primary/30 rounded-full blur-2xl animate-pulse"></div>
                <span className="loading loading-spinner loading-lg text-primary relative"></span>
              </div>
              <p className="text-base-content/60 animate-pulse">Loading questions...</p>
            </div>
          ) : filteredProblems.length === 0 ? (
            <div className="text-center p-16">
              <div className="relative inline-block mb-6">
                <div className="absolute inset-0 bg-primary/20 rounded-full blur-2xl animate-pulse"></div>
                <div className="relative p-6 bg-base-200 rounded-full">
                  <Target className="h-12 w-12 text-base-content/30" />
                </div>
              </div>
              <h3 className="text-xl font-semibold mb-2">No questions found</h3>
              <p className="text-base-content/60 mb-6">Try adjusting your search or filters</p>
              <button
                onClick={() => {
                  setSearchTerm('');
                  setFilters({ difficulty: 'all', tag: 'all', status: 'all' });
                }}
                className="btn btn-primary btn-outline gap-2"
              >
                <Zap className="h-4 w-4" />
                Clear Filters
              </button>
            </div>
          ) : (
            <div className="divide-y divide-base-200">
              {filteredProblems.map((problem, index) => (
                <NavLink
                  key={problem._id}
                  to={`/problem/${problem._id}`}
                  className="group flex items-center gap-4 p-4 hover:bg-gradient-to-r hover:from-primary/5 hover:to-transparent transition-all duration-300"
                >
                  {/* Status Icon */}
                  <div className="flex-shrink-0">
                    {isSolved(problem._id) ? (
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-success/20 to-emerald-500/10 border border-success/30 flex items-center justify-center shadow-lg shadow-success/20 group-hover:scale-110 transition-transform">
                        <CheckCircle2 className="h-5 w-5 text-success" />
                      </div>
                    ) : (
                      <div className="w-10 h-10 rounded-xl bg-base-200 border border-base-300 flex items-center justify-center group-hover:border-primary/30 group-hover:bg-primary/5 transition-all">
                        <Circle className="h-5 w-5 text-base-content/30 group-hover:text-primary/50 transition-colors" />
                      </div>
                    )}
                  </div>

                  {/* Problem Number */}
                  <div className="w-12 text-center flex-shrink-0">
                    <span className="text-lg font-bold text-base-content/40 group-hover:text-primary transition-colors">
                      {((pagination.currentPage - 1) * 20) + index + 1}
                    </span>
                  </div>

                  {/* Problem Title */}
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-base-content group-hover:text-primary transition-colors truncate">
                      {problem.title}
                    </h3>
                  </div>

                  {/* Tag */}
                  <div className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-base-200/80 rounded-lg border border-base-300 group-hover:border-primary/20 transition-colors">
                    <span>{getTagIcon(problem.tags)}</span>
                    <span className="text-sm text-base-content/70">{getTagLabel(problem.tags)}</span>
                  </div>

                  {/* Difficulty Badge */}
                  <div className="flex-shrink-0">
                    <span className={`inline-flex items-center px-4 py-1.5 rounded-full text-sm font-semibold capitalize
                      ${problem.difficulty === 'easy' ? 'bg-success/15 text-success border border-success/30' : ''}
                      ${problem.difficulty === 'medium' ? 'bg-warning/15 text-warning border border-warning/30' : ''}
                      ${problem.difficulty === 'hard' ? 'bg-error/15 text-error border border-error/30' : ''}
                    `}>
                      {problem.difficulty}
                    </span>
                  </div>

                  {/* Arrow */}
                  <div className="flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                    <ChevronRight className="h-5 w-5 text-primary" />
                  </div>
                </NavLink>
              ))}
            </div>
          )}
        </div>

        {/* Pagination Controls */}
        {!loading && filteredProblems.length > 0 && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-8">
            <div className="px-4 py-2 bg-base-100 rounded-xl border border-base-300 shadow-sm">
              <span className="text-base-content/60">
                Showing <span className="font-semibold text-base-content">{((pagination.currentPage - 1) * 20) + 1}</span>
                {' - '}
                <span className="font-semibold text-base-content">{Math.min(pagination.currentPage * 20, pagination.totalProblems)}</span>
                {' of '}
                <span className="font-semibold text-primary">{pagination.totalProblems}</span> questions
              </span>
            </div>

            {pagination.totalPages > 1 && (
              <div className="flex items-center gap-2">
                <button
                  className="btn btn-ghost btn-sm gap-1"
                  onClick={() => handlePageChange(pagination.currentPage - 1)}
                  disabled={!pagination.hasPrevPage}
                >
                  <ChevronLeft className="h-4 w-4" />
                  Prev
                </button>

                <div className="join shadow-lg rounded-xl overflow-hidden">
                  {Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => {
                    let pageNum;
                    if (pagination.totalPages <= 5) {
                      pageNum = i + 1;
                    } else if (pagination.currentPage <= 3) {
                      pageNum = i + 1;
                    } else if (pagination.currentPage >= pagination.totalPages - 2) {
                      pageNum = pagination.totalPages - 4 + i;
                    } else {
                      pageNum = pagination.currentPage - 2 + i;
                    }
                    return (
                      <button
                        key={pageNum}
                        className={`join-item btn btn-sm ${pagination.currentPage === pageNum ? 'btn-primary' : 'btn-ghost'}`}
                        onClick={() => handlePageChange(pageNum)}
                      >
                        {pageNum}
                      </button>
                    );
                  })}
                </div>

                <button
                  className="btn btn-ghost btn-sm gap-1"
                  onClick={() => handlePageChange(pagination.currentPage + 1)}
                  disabled={!pagination.hasNextPage}
                >
                  Next
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default Problems;
