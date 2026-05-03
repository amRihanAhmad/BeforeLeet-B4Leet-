import { useState, useEffect } from 'react';
import { History, Code2, CheckCircle2, XCircle, AlertTriangle, Clock, Cpu, HardDrive, X, Copy, Check, ChevronDown, ChevronUp, Zap } from 'lucide-react';
import axiosClient from '../utils/axiosClient';

const SubmissionHistory = ({ problemId }) => {
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedSubmission, setSelectedSubmission] = useState(null);
  const [expandedRow, setExpandedRow] = useState(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const fetchSubmissions = async () => {
      try {
        setLoading(true);
        const response = await axiosClient.get(`/problem/submittedProblem/${problemId}`);
        setSubmissions(Array.isArray(response.data) ? response.data : []);
        setError(null);
      } catch (err) {
        if (err.response?.status === 404 || err.response?.status === 401) {
          setSubmissions([]);
          setError(null);
        } else {
          setError('Failed to fetch submission history');
        }
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchSubmissions();
  }, [problemId]);

  const getStatusConfig = (status) => {
    switch (status) {
      case 'accepted':
        return {
          icon: CheckCircle2,
          color: 'text-success',
          bg: 'bg-success/15',
          border: 'border-success/30',
          label: 'Accepted'
        };
      case 'wrong':
        return {
          icon: XCircle,
          color: 'text-error',
          bg: 'bg-error/15',
          border: 'border-error/30',
          label: 'Wrong Answer'
        };
      case 'error':
        return {
          icon: AlertTriangle,
          color: 'text-warning',
          bg: 'bg-warning/15',
          border: 'border-warning/30',
          label: 'Error'
        };
      case 'pending':
        return {
          icon: Clock,
          color: 'text-info',
          bg: 'bg-info/15',
          border: 'border-info/30',
          label: 'Pending'
        };
      default:
        return {
          icon: Clock,
          color: 'text-base-content/60',
          bg: 'bg-base-200',
          border: 'border-base-300',
          label: status
        };
    }
  };

  const getLanguageConfig = (lang) => {
    const configs = {
      javascript: { label: 'JavaScript', color: 'text-yellow-500', bg: 'bg-yellow-500/10' },
      cpp: { label: 'C++', color: 'text-blue-500', bg: 'bg-blue-500/10' },
      java: { label: 'Java', color: 'text-orange-500', bg: 'bg-orange-500/10' },
      python: { label: 'Python', color: 'text-green-500', bg: 'bg-green-500/10' }
    };
    return configs[lang?.toLowerCase()] || { label: lang, color: 'text-base-content', bg: 'bg-base-200' };
  };

  const formatMemory = (memory) => {
    if (!memory) return '-';
    if (memory < 1024) return `${memory} KB`;
    return `${(memory / 1024).toFixed(1)} MB`;
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now - date;

    // Less than 1 minute
    if (diff < 60000) return 'Just now';
    // Less than 1 hour
    if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
    // Less than 24 hours
    if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
    // Less than 7 days
    if (diff < 604800000) return `${Math.floor(diff / 86400000)}d ago`;

    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const copyCode = async (code) => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) {
    return (
      <div className="flex flex-col justify-center items-center py-16 gap-4">
        <div className="relative">
          <div className="absolute inset-0 bg-primary/30 rounded-full blur-2xl animate-pulse"></div>
          <span className="loading loading-spinner loading-lg text-primary relative"></span>
        </div>
        <p className="text-base-content/60 animate-pulse">Loading submissions...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6">
        <div className="flex items-center gap-3 p-4 bg-error/10 border border-error/30 rounded-xl">
          <XCircle className="h-5 w-5 text-error shrink-0" />
          <span className="text-error">{error}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-primary/15 rounded-xl">
            <History className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-base-content">Submission History</h2>
            <p className="text-sm text-base-content/60">
              {submissions.length > 0 ? `${submissions.length} submission${submissions.length > 1 ? 's' : ''}` : 'No submissions yet'}
            </p>
          </div>
        </div>

        {submissions.length > 0 && (
          <div className="flex items-center gap-2 px-3 py-1.5 bg-base-200 rounded-lg">
            <Zap className="h-4 w-4 text-success" />
            <span className="text-sm font-medium">
              {submissions.filter(s => s.status === 'accepted').length} Accepted
            </span>
          </div>
        )}
      </div>

      {submissions.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="relative mb-6">
            <div className="absolute inset-0 bg-gradient-to-r from-primary/30 to-purple-500/30 rounded-full blur-2xl animate-pulse"></div>
            <div className="relative p-8 bg-gradient-to-br from-base-200 to-base-300 rounded-3xl border border-base-300 shadow-xl">
              <Code2 className="h-16 w-16 text-primary/40" />
            </div>
          </div>
          <h3 className="text-2xl font-bold text-base-content mb-2">No Submissions Yet</h3>
          <p className="text-base-content/60 max-w-md mb-6">
            You haven't submitted any solutions for this problem yet. Write your code and click "Submit" to see your submissions here!
          </p>
          <div className="flex items-center gap-2 px-4 py-2 bg-base-200 rounded-xl text-sm text-base-content/50">
            <Clock className="h-4 w-4" />
            <span>Your submission history will appear here</span>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {submissions.map((sub, index) => {
            const statusConfig = getStatusConfig(sub.status);
            const langConfig = getLanguageConfig(sub.language);
            const StatusIcon = statusConfig.icon;
            const isExpanded = expandedRow === sub._id;

            return (
              <div
                key={sub._id}
                className={`bg-base-100 border rounded-xl overflow-hidden transition-all hover:shadow-lg ${
                  sub.status === 'accepted' ? 'border-success/20 hover:border-success/40' : 'border-base-300 hover:border-primary/30'
                }`}
              >
                {/* Main Row */}
                <div
                  className="flex items-center gap-4 p-4 cursor-pointer"
                  onClick={() => setExpandedRow(isExpanded ? null : sub._id)}
                >
                  {/* Index */}
                  <div className="w-8 text-center">
                    <span className="text-lg font-bold text-base-content/30">#{index + 1}</span>
                  </div>

                  {/* Status Icon */}
                  <div className={`p-2.5 rounded-xl ${statusConfig.bg} border ${statusConfig.border}`}>
                    <StatusIcon className={`h-5 w-5 ${statusConfig.color}`} />
                  </div>

                  {/* Status & Language */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`font-semibold ${statusConfig.color}`}>{statusConfig.label}</span>
                      <span className={`px-2 py-0.5 rounded-md text-xs font-medium ${langConfig.bg} ${langConfig.color}`}>
                        {langConfig.label}
                      </span>
                    </div>
                    <div className="text-sm text-base-content/50">{formatDate(sub.createdAt)}</div>
                  </div>

                  {/* Stats */}
                  <div className="hidden md:flex items-center gap-4">
                    <div className="flex items-center gap-1.5 text-sm">
                      <Cpu className="h-4 w-4 text-base-content/40" />
                      <span className="font-mono text-base-content/70">{sub.runtime}s</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-sm">
                      <HardDrive className="h-4 w-4 text-base-content/40" />
                      <span className="font-mono text-base-content/70">{formatMemory(sub.memory)}</span>
                    </div>
                    <div className="px-3 py-1 bg-base-200 rounded-lg">
                      <span className={`font-mono text-sm ${sub.testCasesPassed === sub.testCasesTotal ? 'text-success' : 'text-base-content/70'}`}>
                        {sub.testCasesPassed}/{sub.testCasesTotal}
                      </span>
                    </div>
                  </div>

                  {/* View Code Button */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedSubmission(sub);
                    }}
                    className="btn btn-sm btn-ghost gap-1.5 text-primary hover:bg-primary/10"
                  >
                    <Code2 className="h-4 w-4" />
                    <span className="hidden sm:inline">Code</span>
                  </button>

                  {/* Expand Icon */}
                  <div className="text-base-content/40">
                    {isExpanded ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
                  </div>
                </div>

                {/* Expanded Details */}
                {isExpanded && (
                  <div className="px-4 pb-4 pt-0 border-t border-base-200">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-4">
                      <div className="p-3 bg-base-200/50 rounded-xl">
                        <div className="text-xs text-base-content/50 mb-1">Runtime</div>
                        <div className="font-mono font-semibold text-base-content">{sub.runtime}s</div>
                      </div>
                      <div className="p-3 bg-base-200/50 rounded-xl">
                        <div className="text-xs text-base-content/50 mb-1">Memory</div>
                        <div className="font-mono font-semibold text-base-content">{formatMemory(sub.memory)}</div>
                      </div>
                      <div className="p-3 bg-base-200/50 rounded-xl">
                        <div className="text-xs text-base-content/50 mb-1">Test Cases</div>
                        <div className={`font-mono font-semibold ${sub.testCasesPassed === sub.testCasesTotal ? 'text-success' : 'text-error'}`}>
                          {sub.testCasesPassed} / {sub.testCasesTotal}
                        </div>
                      </div>
                      <div className="p-3 bg-base-200/50 rounded-xl">
                        <div className="text-xs text-base-content/50 mb-1">Submitted</div>
                        <div className="font-semibold text-base-content text-sm">
                          {new Date(sub.createdAt).toLocaleString()}
                        </div>
                      </div>
                    </div>

                    {sub.errorMessage && (
                      <div className="mt-3 p-3 bg-error/10 border border-error/20 rounded-xl">
                        <div className="flex items-center gap-2 text-error text-sm font-medium mb-1">
                          <AlertTriangle className="h-4 w-4" />
                          Error Message
                        </div>
                        <p className="text-sm text-error/80 font-mono">{sub.errorMessage}</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Code View Modal */}
      {selectedSubmission && (
        <div className="modal modal-open">
          <div
            className="modal-backdrop bg-black/60 backdrop-blur-sm"
            onClick={() => setSelectedSubmission(null)}
          ></div>
          <div className="modal-box w-11/12 max-w-4xl bg-base-100 border border-base-300 shadow-2xl">
            {/* Modal Header */}
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className={`p-2.5 rounded-xl ${getStatusConfig(selectedSubmission.status).bg}`}>
                  {(() => {
                    const StatusIcon = getStatusConfig(selectedSubmission.status).icon;
                    return <StatusIcon className={`h-5 w-5 ${getStatusConfig(selectedSubmission.status).color}`} />;
                  })()}
                </div>
                <div>
                  <h3 className="font-bold text-lg text-base-content">Submission Details</h3>
                  <p className="text-sm text-base-content/60">
                    {getLanguageConfig(selectedSubmission.language).label} • {formatDate(selectedSubmission.createdAt)}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedSubmission(null)}
                className="btn btn-ghost btn-sm btn-circle"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-4 gap-3 mb-6">
              <div className={`p-3 rounded-xl ${getStatusConfig(selectedSubmission.status).bg} border ${getStatusConfig(selectedSubmission.status).border}`}>
                <div className="text-xs text-base-content/60 mb-1">Status</div>
                <div className={`font-semibold ${getStatusConfig(selectedSubmission.status).color}`}>
                  {getStatusConfig(selectedSubmission.status).label}
                </div>
              </div>
              <div className="p-3 bg-base-200/80 rounded-xl">
                <div className="text-xs text-base-content/60 mb-1">Runtime</div>
                <div className="font-mono font-semibold text-base-content">{selectedSubmission.runtime}s</div>
              </div>
              <div className="p-3 bg-base-200/80 rounded-xl">
                <div className="text-xs text-base-content/60 mb-1">Memory</div>
                <div className="font-mono font-semibold text-base-content">{formatMemory(selectedSubmission.memory)}</div>
              </div>
              <div className="p-3 bg-base-200/80 rounded-xl">
                <div className="text-xs text-base-content/60 mb-1">Test Cases</div>
                <div className={`font-mono font-semibold ${selectedSubmission.testCasesPassed === selectedSubmission.testCasesTotal ? 'text-success' : 'text-error'}`}>
                  {selectedSubmission.testCasesPassed}/{selectedSubmission.testCasesTotal}
                </div>
              </div>
            </div>

            {selectedSubmission.errorMessage && (
              <div className="mb-6 p-4 bg-error/10 border border-error/20 rounded-xl">
                <div className="flex items-center gap-2 text-error font-medium mb-2">
                  <AlertTriangle className="h-4 w-4" />
                  Error Message
                </div>
                <p className="text-sm text-error/80 font-mono">{selectedSubmission.errorMessage}</p>
              </div>
            )}

            {/* Code Block */}
            <div className="relative">
              <div className="flex items-center justify-between px-4 py-2 bg-gray-900 rounded-t-xl border-b border-gray-700">
                <span className="text-sm text-gray-400 font-mono">{selectedSubmission.language}</span>
                <button
                  onClick={() => copyCode(selectedSubmission.code)}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-sm text-gray-400 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
                >
                  {copied ? (
                    <>
                      <Check className="h-4 w-4 text-success" />
                      <span className="text-success">Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
              <pre className="p-4 bg-gray-900 text-gray-100 rounded-b-xl overflow-x-auto max-h-96">
                <code className="text-sm font-mono">{selectedSubmission.code}</code>
              </pre>
            </div>

            <div className="modal-action mt-6">
              <button
                className="btn btn-primary"
                onClick={() => setSelectedSubmission(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SubmissionHistory;
