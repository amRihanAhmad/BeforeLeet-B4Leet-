import { useEffect, useState } from 'react';
import axiosClient from '../utils/axiosClient';
import { NavLink } from 'react-router';
import {
  Video,
  Upload,
  Trash2,
  Search,
  RefreshCw,
  CheckCircle2,
  XCircle,
  Loader2,
  FileX,
  Play,
  Film,
  ShieldAlert
} from 'lucide-react';

const AdminVideo = () => {
  const [problems, setProblems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [successMessage, setSuccessMessage] = useState('');

  useEffect(() => {
    fetchProblems();
  }, []);

  const fetchProblems = async () => {
    try {
      setLoading(true);
      setError(null);
      const { data } = await axiosClient.get('/problem/getAllProblem?limit=100');
      // Handle paginated response
      setProblems(data.problems || data || []);
    } catch (err) {
      if (err.response?.status === 404) {
        setProblems([]);
      } else {
        setError('Failed to fetch questions');
      }
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id, title) => {
    setDeleting(id);
    try {
      await axiosClient.delete(`/video/delete/${id}`);
      // Refresh the list to update video status
      await fetchProblems();
      setDeleteConfirm(null);
      setSuccessMessage(`Video for "${title}" has been deleted`);
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err) {
      const errorMsg = err.response?.data?.error || err.response?.data?.message || 'Failed to delete video';
      setError(errorMsg);
      setDeleteConfirm(null);
      console.error(err);
    } finally {
      setDeleting(null);
    }
  };

  const getDifficultyConfig = (difficulty) => {
    const configs = {
      easy: { color: 'text-success', bg: 'bg-success/10', border: 'border-success/30' },
      medium: { color: 'text-warning', bg: 'bg-warning/10', border: 'border-warning/30' },
      hard: { color: 'text-error', bg: 'bg-error/10', border: 'border-error/30' }
    };
    return configs[difficulty?.toLowerCase()] || configs.easy;
  };

  const filteredProblems = problems.filter(problem =>
    problem.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    problem.tags?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-base-100 flex flex-col items-center justify-center">
        <div className="relative">
          <div className="absolute inset-0 bg-primary/30 rounded-full blur-2xl animate-pulse"></div>
          <Loader2 className="h-12 w-12 text-primary animate-spin relative" />
        </div>
        <p className="mt-4 text-base-content/60">Loading questions...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-base-100">
      {/* Hero Header */}
      <div className="bg-gradient-to-br from-purple-500/10 via-primary/5 to-base-100 border-b border-base-300">
        <div className="container mx-auto px-6 py-8">
          <div className="flex items-center gap-4">
            <div className="relative">
              <div className="absolute inset-0 bg-purple-500/30 rounded-2xl blur-xl"></div>
              <div className="relative p-4 bg-gradient-to-br from-purple-500 to-primary rounded-2xl shadow-lg">
                <Video className="h-8 w-8 text-white" />
              </div>
            </div>
            <div>
              <h1 className="text-3xl font-bold text-base-content">Editorial Videos</h1>
              <p className="text-base-content/60 mt-1">Upload and manage editorial videos for questions</p>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-6 py-8">
        {/* Success Message */}
        {successMessage && (
          <div className="mb-6 flex items-center gap-3 p-4 bg-success/10 border border-success/30 rounded-xl">
            <CheckCircle2 className="h-5 w-5 text-success shrink-0" />
            <span className="text-success font-medium">{successMessage}</span>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="mb-6 flex items-center gap-3 p-4 bg-error/10 border border-error/30 rounded-xl">
            <XCircle className="h-5 w-5 text-error shrink-0" />
            <span className="text-error">{error}</span>
            <button
              onClick={() => setError(null)}
              className="ml-auto text-error hover:bg-error/10 p-1 rounded-lg"
            >
              <XCircle className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Search and Refresh */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-base-content/40" />
            <input
              type="text"
              placeholder="Search questions by title or tag..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-base-200/50 border border-base-300 rounded-xl text-base-content placeholder:text-base-content/40 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all"
            />
          </div>
          <button
            onClick={fetchProblems}
            className="flex items-center gap-2 px-5 py-3 bg-base-200 text-base-content rounded-xl hover:bg-base-300 transition-all font-medium"
          >
            <RefreshCw className="h-5 w-5" />
            Refresh
          </button>
        </div>

        {/* Stats Bar */}
        <div className="flex items-center gap-4 mb-6 p-4 bg-base-200/30 rounded-xl">
          <span className="text-sm text-base-content/60">
            Total: <span className="font-semibold text-base-content">{problems.length}</span> questions
          </span>
          {searchTerm && (
            <span className="text-sm text-base-content/60">
              Showing: <span className="font-semibold text-base-content">{filteredProblems.length}</span> results
            </span>
          )}
        </div>

        {/* Empty State */}
        {filteredProblems.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="relative mb-6">
              <div className="absolute inset-0 bg-base-300/50 rounded-full blur-2xl"></div>
              <div className="relative p-8 bg-gradient-to-br from-base-200 to-base-300 rounded-3xl border border-base-300 shadow-xl">
                <FileX className="h-16 w-16 text-base-content/30" />
              </div>
            </div>
            <h3 className="text-2xl font-bold text-base-content mb-2">
              {searchTerm ? 'No questions found' : 'No questions yet'}
            </h3>
            <p className="text-base-content/60 max-w-md">
              {searchTerm
                ? `No questions match "${searchTerm}". Try a different search term.`
                : 'There are no questions in the database. Create some questions first.'
              }
            </p>
          </div>
        ) : (
          /* Problems Grid */
          <div className="space-y-3">
            {filteredProblems.map((problem) => {
              const diffConfig = getDifficultyConfig(problem.difficulty);
              const hasVideo = problem.secureUrl; // Check if video exists

              return (
                <div
                  key={problem._id}
                  className={`bg-base-100 border rounded-xl p-4 hover:shadow-lg transition-all ${
                    hasVideo ? 'border-success/30 bg-success/5' : 'border-base-300'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    {/* Index with Video Indicator */}
                    <div className={`w-12 h-12 flex items-center justify-center rounded-xl ${
                      hasVideo ? 'bg-success/15' : 'bg-base-200'
                    }`}>
                      {hasVideo ? (
                        <Play className="h-5 w-5 text-success" />
                      ) : (
                        <Film className="h-5 w-5 text-base-content/40" />
                      )}
                    </div>

                    {/* Problem Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold text-base-content truncate">
                          {problem.title}
                        </h3>
                        {hasVideo && (
                          <span className="px-2 py-0.5 bg-success/10 text-success text-xs rounded-full font-medium">
                            Has Video
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2 mt-1">
                        <span className={`px-2 py-0.5 rounded-md text-xs font-medium ${diffConfig.bg} ${diffConfig.color}`}>
                          {problem.difficulty?.charAt(0).toUpperCase() + problem.difficulty?.slice(1)}
                        </span>
                        <span className="px-2 py-0.5 rounded-md text-xs font-medium bg-primary/10 text-primary">
                          {problem.tags}
                        </span>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2">
                      <NavLink
                        to={`/admin/upload/${problem._id}`}
                        className="flex items-center gap-2 px-4 py-2 bg-primary/10 text-primary rounded-xl hover:bg-primary/20 transition-all font-medium text-sm"
                      >
                        <Upload className="h-4 w-4" />
                        {hasVideo ? 'Replace' : 'Upload'}
                      </NavLink>

                      {hasVideo && (
                        <button
                          onClick={() => setDeleteConfirm(problem)}
                          className="flex items-center gap-2 px-4 py-2 bg-error/10 text-error rounded-xl hover:bg-error/20 transition-all font-medium text-sm"
                        >
                          <Trash2 className="h-4 w-4" />
                          Delete
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Legend */}
        <div className="mt-8 p-4 bg-base-200/30 rounded-xl">
          <h4 className="text-sm font-semibold text-base-content mb-3">Legend</h4>
          <div className="flex flex-wrap gap-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-success/15 rounded-lg flex items-center justify-center">
                <Play className="h-4 w-4 text-success" />
              </div>
              <span className="text-sm text-base-content/60">Has editorial video</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-base-200 rounded-lg flex items-center justify-center">
                <Film className="h-4 w-4 text-base-content/40" />
              </div>
              <span className="text-sm text-base-content/60">No video uploaded</span>
            </div>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {deleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => !deleting && setDeleteConfirm(null)}
          ></div>
          <div className="relative bg-base-100 rounded-2xl shadow-2xl border border-base-300 max-w-md w-full p-6">
            {/* Warning Icon */}
            <div className="flex justify-center mb-4">
              <div className="relative">
                <div className="absolute inset-0 bg-error/30 rounded-full blur-xl"></div>
                <div className="relative p-4 bg-error/10 rounded-full border border-error/30">
                  <ShieldAlert className="h-8 w-8 text-error" />
                </div>
              </div>
            </div>

            {/* Content */}
            <div className="text-center mb-6">
              <h3 className="text-xl font-bold text-base-content mb-2">
                Delete Video?
              </h3>
              <p className="text-base-content/60 mb-4">
                Are you sure you want to delete the editorial video for this question?
              </p>
              <div className="p-3 bg-base-200/50 rounded-xl">
                <p className="font-semibold text-base-content">{deleteConfirm.title}</p>
                <div className="flex items-center justify-center gap-2 mt-2">
                  <span className={`px-2 py-0.5 rounded-md text-xs font-medium ${getDifficultyConfig(deleteConfirm.difficulty).bg} ${getDifficultyConfig(deleteConfirm.difficulty).color}`}>
                    {deleteConfirm.difficulty}
                  </span>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteConfirm(null)}
                disabled={deleting}
                className="flex-1 px-4 py-3 bg-base-200 text-base-content rounded-xl hover:bg-base-300 transition-all font-medium disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(deleteConfirm._id, deleteConfirm.title)}
                disabled={deleting}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-3 bg-error text-white rounded-xl hover:bg-error/90 transition-all font-semibold disabled:opacity-50"
              >
                {deleting === deleteConfirm._id ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" />
                    Deleting...
                  </>
                ) : (
                  <>
                    <Trash2 className="h-5 w-5" />
                    Delete Video
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminVideo;
