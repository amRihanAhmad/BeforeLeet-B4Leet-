import { useState, useEffect, useRef } from 'react';
import Editor from '@monaco-editor/react';
import { useParams, useNavigate, NavLink } from 'react-router';
import axiosClient from "../utils/axiosClient"
import SubmissionHistory from "../components/SubmissionHistory"
import ChatAi from '../components/ChatAi';
import Editorial from '../components/Editorial';
import { ArrowRight, PartyPopper, RotateCcw, ChevronLeft, Home, ChevronRight, Code2, Copy, Check, Lock, Sparkles } from 'lucide-react';

const langMap = {
        cpp: 'C++',
        java: 'Java',
        javascript: 'JavaScript'
};

// Solutions Tab Component
const SolutionsTab = ({ problem }) => {
  const [copiedIndex, setCopiedIndex] = useState(null);
  const [activeLanguage, setActiveLanguage] = useState(null);

  const copyCode = async (code, index) => {
    await navigator.clipboard.writeText(code);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const getLanguageConfig = (lang) => {
    const configs = {
      'JavaScript': { color: 'text-yellow-500', bg: 'bg-yellow-500/10', border: 'border-yellow-500/30', icon: 'JS' },
      'C++': { color: 'text-blue-500', bg: 'bg-blue-500/10', border: 'border-blue-500/30', icon: 'C++' },
      'Java': { color: 'text-orange-500', bg: 'bg-orange-500/10', border: 'border-orange-500/30', icon: 'JV' }
    };
    return configs[lang] || { color: 'text-base-content', bg: 'bg-base-200', border: 'border-base-300', icon: lang?.slice(0,2) };
  };

  if (!problem?.referenceSolution || problem.referenceSolution.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="relative mb-6">
          <div className="absolute inset-0 bg-gradient-to-r from-primary/30 to-purple-500/30 rounded-full blur-2xl animate-pulse"></div>
          <div className="relative p-8 bg-gradient-to-br from-base-200 to-base-300 rounded-3xl border border-base-300 shadow-xl">
            <Lock className="h-16 w-16 text-primary/40" />
          </div>
        </div>
        <h3 className="text-2xl font-bold text-base-content mb-2">Solutions Locked</h3>
        <p className="text-base-content/60 max-w-md mb-6">
          Solve this problem first to unlock the reference solutions and see different approaches.
        </p>
        <div className="flex items-center gap-2 px-4 py-2 bg-primary/10 rounded-xl text-sm text-primary">
          <Sparkles className="h-4 w-4" />
          <span>Complete the challenge to unlock</span>
        </div>
      </div>
    );
  }

  const solutions = problem.referenceSolution;
  const currentLang = activeLanguage || solutions[0]?.language;
  const currentSolution = solutions.find(s => s.language === currentLang) || solutions[0];
  const currentIndex = solutions.findIndex(s => s.language === currentLang);

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-gradient-to-br from-primary/20 to-purple-500/20 rounded-xl border border-primary/20">
            <Code2 className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-base-content">Reference Solutions</h2>
            <p className="text-sm text-base-content/60">{solutions.length} solution{solutions.length > 1 ? 's' : ''} available</p>
          </div>
        </div>
      </div>

      {/* Language Tabs */}
      <div className="flex gap-2 mb-4 flex-wrap">
        {solutions.map((solution) => {
          const config = getLanguageConfig(solution.language);
          const isActive = solution.language === currentLang;
          return (
            <button
              key={solution.language}
              onClick={() => setActiveLanguage(solution.language)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
                isActive
                  ? `${config.bg} ${config.color} ${config.border} border shadow-lg`
                  : 'bg-base-200 text-base-content/60 hover:bg-base-300 hover:text-base-content border border-transparent'
              }`}
            >
              <span className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold ${
                isActive ? 'bg-white/20' : 'bg-base-300'
              }`}>
                {config.icon}
              </span>
              {solution.language}
            </button>
          );
        })}
      </div>

      {/* Solution Card */}
      <div className="bg-base-100 border border-base-300 rounded-2xl overflow-hidden shadow-xl">
        {/* Card Header */}
        <div className="flex items-center justify-between px-4 py-3 bg-gradient-to-r from-base-200 to-base-200/50 border-b border-base-300">
          <div className="flex items-center gap-3">
            <div className={`px-3 py-1 rounded-lg text-sm font-semibold ${getLanguageConfig(currentSolution?.language).bg} ${getLanguageConfig(currentSolution?.language).color}`}>
              {currentSolution?.language}
            </div>
            <span className="text-sm text-base-content/50">•</span>
            <span className="text-sm text-base-content/60">{problem?.title}</span>
          </div>
          <button
            onClick={() => copyCode(currentSolution?.completeCode, currentIndex)}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
              copiedIndex === currentIndex
                ? 'bg-success/20 text-success'
                : 'bg-base-300 text-base-content/70 hover:bg-base-300/80 hover:text-base-content'
            }`}
          >
            {copiedIndex === currentIndex ? (
              <>
                <Check className="h-4 w-4" />
                Copied!
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" />
                Copy Code
              </>
            )}
          </button>
        </div>

        {/* Code Block */}
        <div className="relative">
          <pre className="p-4 bg-gray-900 text-gray-100 overflow-x-auto max-h-[500px]">
            <code className="text-sm font-mono leading-relaxed">{currentSolution?.completeCode}</code>
          </pre>

          {/* Line numbers overlay effect */}
          <div className="absolute top-0 left-0 w-12 h-full bg-gradient-to-r from-gray-900/50 to-transparent pointer-events-none"></div>
        </div>

        {/* Card Footer */}
        <div className="px-4 py-3 bg-gradient-to-r from-primary/5 to-purple-500/5 border-t border-base-300">
          <div className="flex items-start gap-3">
            <div className="p-1.5 bg-primary/15 rounded-lg shrink-0 mt-0.5">
              <Sparkles className="h-3.5 w-3.5 text-primary" />
            </div>
            <p className="text-xs text-base-content/60">
              This is a reference solution. Try to understand the approach and implement your own version before looking at the code.
            </p>
          </div>
        </div>
      </div>

      {/* Additional Solutions Info */}
      {solutions.length > 1 && (
        <div className="mt-4 p-4 bg-base-200/50 rounded-xl border border-base-300">
          <h4 className="text-sm font-semibold text-base-content mb-2">Available in {solutions.length} languages</h4>
          <div className="flex flex-wrap gap-2">
            {solutions.map((sol) => {
              const config = getLanguageConfig(sol.language);
              return (
                <span
                  key={sol.language}
                  className={`px-2 py-1 rounded-md text-xs font-medium ${config.bg} ${config.color}`}
                >
                  {sol.language}
                </span>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

const ProblemPage = () => {
  const [problem, setProblem] = useState(null);
  const [selectedLanguage, setSelectedLanguage] = useState('javascript');
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [runResult, setRunResult] = useState(null);
  const [submitResult, setSubmitResult] = useState(null);
  const [activeLeftTab, setActiveLeftTab] = useState('description');
  const [activeRightTab, setActiveRightTab] = useState('code');
  const [nextProblem, setNextProblem] = useState(null);
  const editorRef = useRef(null);
  const navigate = useNavigate();
  let {problemId}  = useParams();

  


 useEffect(() => {
    const fetchProblem = async () => {
      setLoading(true);
      try {

        const response = await axiosClient.get(`/problem/problemById/${problemId}`);


        const initialCode = response.data.startCode.find(sc => sc.language === langMap[selectedLanguage]).initialCode;

        setProblem(response.data);

        setCode(initialCode);
        setLoading(false);

      } catch (error) {
        console.error('Error fetching problem:', error);
        setLoading(false);
      }
    };

    fetchProblem();
  }, [problemId]);

  // Fetch all problems to find next problem
  useEffect(() => {
    const fetchAllProblems = async () => {
      try {
        const response = await axiosClient.get('/problem/getAllProblem');
        if (Array.isArray(response.data)) {
          // Find current problem index and set next problem
          const currentIndex = response.data.findIndex(p => p._id === problemId);
          if (currentIndex !== -1 && currentIndex < response.data.length - 1) {
            setNextProblem(response.data[currentIndex + 1]);
          } else if (response.data.length > 0) {
            // If last problem, loop back to first (or set to null)
            setNextProblem(response.data[0]._id !== problemId ? response.data[0] : null);
          }
        }
      } catch (error) {
        console.error('Error fetching all problems:', error);
      }
    };

    fetchAllProblems();
  }, [problemId]);

  // Update code when language changes
  useEffect(() => {
    if (problem) {
      const initialCode = problem.startCode.find(sc => sc.language === langMap[selectedLanguage]).initialCode;
      setCode(initialCode);
    }
  }, [selectedLanguage, problem]);

  const handleEditorChange = (value) => {
    setCode(value || '');
  };

  const handleEditorDidMount = (editor) => {
    editorRef.current = editor;
  };

  const handleLanguageChange = (language) => {
    setSelectedLanguage(language);
  };

  const handleRun = async () => {
    setLoading(true);
    setRunResult(null);
    
    try {
      const response = await axiosClient.post(`/submission/run/${problemId}`, {
        code,
        language: selectedLanguage
      });

      setRunResult(response.data);
      setLoading(false);
      setActiveRightTab('testcase');
      
    } catch (error) {
      console.error('Error running code:', error);
      setRunResult({
        success: false,
        error: 'Internal server error'
      });
      setLoading(false);
      setActiveRightTab('testcase');
    }
  };

  const handleSubmitCode = async () => {
    setLoading(true);
    setSubmitResult(null);
    
    try {
        const response = await axiosClient.post(`/submission/submit/${problemId}`, {
        code:code,
        language: selectedLanguage
      });

       setSubmitResult(response.data);
       setLoading(false);
       setActiveRightTab('result');
      
    } catch (error) {
      console.error('Error submitting code:', error);
      setSubmitResult(null);
      setLoading(false);
      setActiveRightTab('result');
    }
  };

  const getLanguageForMonaco = (lang) => {
    switch (lang) {
      case 'javascript': return 'javascript';
      case 'java': return 'java';
      case 'cpp': return 'cpp';
      default: return 'javascript';
    }
  };


  if (loading && !problem) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <span className="loading loading-spinner loading-lg"></span>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-base-100">
      {/* Breadcrumb Navigation */}
      <div className="bg-base-200 border-b border-base-300 px-4 py-2 flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm">
          <button
            onClick={() => navigate('/problems')}
            className="btn btn-ghost btn-sm gap-1 hover:bg-primary/10 hover:text-primary"
          >
            <ChevronLeft className="h-4 w-4" />
            Back
          </button>
          <div className="flex items-center gap-1 text-base-content/60">
            <NavLink to="/" className="hover:text-primary transition-colors">
              <Home className="h-4 w-4" />
            </NavLink>
            <ChevronRight className="h-3 w-3" />
            <NavLink to="/problems" className="hover:text-primary transition-colors">
              Problems
            </NavLink>
            <ChevronRight className="h-3 w-3" />
            <span className="text-base-content font-medium truncate max-w-[200px]">
              {problem?.title || 'Loading...'}
            </span>
          </div>
        </div>
        {problem && (
          <div className="flex items-center gap-2">
            <span className={`badge badge-sm ${
              problem.difficulty === 'easy' ? 'badge-success' :
              problem.difficulty === 'medium' ? 'badge-warning' : 'badge-error'
            }`}>
              {problem.difficulty}
            </span>
            <span className="badge badge-sm badge-outline">{problem.tags}</span>
          </div>
        )}
      </div>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
      {/* Left Panel */}
      <div className="w-1/2 flex flex-col border-r border-base-300">
        {/* Left Tabs */}
        <div className="flex gap-1 bg-base-200 px-4 py-2 border-b border-base-300">
          {[
            { id: 'description', label: 'Description' },
            { id: 'editorial', label: 'Editorial' },
            { id: 'solutions', label: 'Solutions' },
            { id: 'submissions', label: 'Submissions' },
            { id: 'chatAI', label: 'ChatAI' }
          ].map((tab) => (
            <button
              key={tab.id}
              className={`px-4 py-2 text-sm font-medium rounded-lg transition-all duration-200 ${
                activeLeftTab === tab.id
                  ? 'bg-primary text-primary-content shadow-[0_4px_15px_-4px_rgba(99,102,241,0.5)]'
                  : 'text-base-content/70 hover:bg-base-300 hover:text-base-content'
              }`}
              onClick={() => setActiveLeftTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Left Content */}
        <div className="flex-1 overflow-y-auto p-6">
          {problem && (
            <>
              {activeLeftTab === 'description' && (
                <div>
                  <div className="flex items-center gap-3 mb-6 flex-wrap">
                    <h1 className="text-2xl font-bold bg-gradient-to-r from-base-content to-base-content/70 bg-clip-text">{problem.title}</h1>
                    <div className={`badge ${
                      problem.difficulty === 'easy' ? 'bg-emerald-500/20 border-emerald-500/30 text-emerald-500' :
                      problem.difficulty === 'medium' ? 'bg-yellow-500/20 border-yellow-500/30 text-yellow-500' :
                      'bg-red-500/20 border-red-500/30 text-red-500'
                    } shadow-sm`}>
                      {problem.difficulty.charAt(0).toUpperCase() + problem.difficulty.slice(1)}
                    </div>
                    <div className="badge bg-primary/20 border-primary/30 text-primary shadow-sm">{problem.tags}</div>
                  </div>

                  <div className="prose max-w-none">
                    <div className="whitespace-pre-wrap text-sm leading-relaxed text-base-content/80">
                      {problem.description}
                    </div>
                  </div>

                  <div className="mt-8">
                    <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                      <svg className="w-5 h-5 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                      </svg>
                      Examples:
                    </h3>
                    <div className="space-y-4">
                      {problem.visibleTestCases.map((example, index) => (
                        <div key={index} className="bg-base-200/50 p-4 rounded-xl border border-base-300 shadow-sm hover:shadow-md transition-shadow">
                          <h4 className="font-semibold mb-3 text-primary">Example {index + 1}:</h4>
                          <div className="space-y-2 text-sm font-mono bg-base-300/50 p-3 rounded-lg">
                            <div className="flex gap-2"><span className="text-base-content/50 w-24">Input:</span> <span className="text-cyan-400">{example.input}</span></div>
                            <div className="flex gap-2"><span className="text-base-content/50 w-24">Output:</span> <span className="text-emerald-400">{example.output}</span></div>
                            <div className="flex gap-2"><span className="text-base-content/50 w-24">Explanation:</span> <span className="text-base-content/70">{example.explanation}</span></div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {activeLeftTab === 'editorial' && (
                <div className="prose max-w-none">
                  <h2 className="text-xl font-bold mb-4">Editorial</h2>
                  <div className="whitespace-pre-wrap text-sm leading-relaxed">
                    <Editorial secureUrl={problem.secureUrl} thumbnailUrl={problem.thumbnailUrl} duration={problem.duration}/>
                  </div>
                </div>
              )}

              {activeLeftTab === 'solutions' && (
                <SolutionsTab problem={problem} />
              )}

              {activeLeftTab === 'submissions' && (
                <div>
                  <h2 className="text-xl font-bold mb-4">My Submissions</h2>
                  <div className="text-gray-500">
                    <SubmissionHistory problemId={problemId} />
                  </div>
                </div>
              )}

              {activeLeftTab === 'chatAI' && (
                <div className="prose max-w-none">
                  <h2 className="text-xl font-bold mb-4">CHAT with AI</h2>
                  <div className="whitespace-pre-wrap text-sm leading-relaxed">
                    <ChatAi problem={problem}></ChatAi>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Right Panel */}
      <div className="w-1/2 flex flex-col">
        {/* Right Tabs */}
        <div className="flex gap-1 bg-base-200 px-4 py-2 border-b border-base-300">
          {[
            { id: 'code', label: 'Code' },
            { id: 'testcase', label: 'Testcase' },
            { id: 'result', label: 'Result' }
          ].map((tab) => (
            <button
              key={tab.id}
              className={`px-4 py-2 text-sm font-medium rounded-lg transition-all duration-200 ${
                activeRightTab === tab.id
                  ? 'bg-primary text-primary-content shadow-[0_4px_15px_-4px_rgba(99,102,241,0.5)]'
                  : 'text-base-content/70 hover:bg-base-300 hover:text-base-content'
              }`}
              onClick={() => setActiveRightTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Right Content */}
        <div className="flex-1 flex flex-col">
          {activeRightTab === 'code' && (
            <div className="flex-1 flex flex-col">
              {/* Language Selector */}
              <div className="flex justify-between items-center px-4 py-3 border-b border-base-300 bg-base-200/30">
                <div className="flex gap-2">
                  {[
                    { id: 'javascript', label: 'JavaScript', icon: 'JS', color: 'from-yellow-500 to-yellow-600' },
                    { id: 'java', label: 'Java', icon: 'JV', color: 'from-orange-500 to-red-500' },
                    { id: 'cpp', label: 'C++', icon: 'C+', color: 'from-blue-500 to-cyan-500' }
                  ].map((lang) => (
                    <button
                      key={lang.id}
                      className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                        selectedLanguage === lang.id
                          ? `bg-gradient-to-r ${lang.color} text-white shadow-lg hover:-translate-y-0.5`
                          : 'bg-base-200 text-base-content/70 hover:bg-base-300 hover:text-base-content'
                      }`}
                      onClick={() => handleLanguageChange(lang.id)}
                    >
                      <span className={`w-6 h-6 rounded flex items-center justify-center text-xs font-bold ${
                        selectedLanguage === lang.id ? 'bg-white/20' : 'bg-base-300'
                      }`}>
                        {lang.icon}
                      </span>
                      {lang.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Monaco Editor */}
              <div className="flex-1">
                <Editor
                  height="100%"
                  language={getLanguageForMonaco(selectedLanguage)}
                  value={code}
                  onChange={handleEditorChange}
                  onMount={handleEditorDidMount}
                  theme="vs-dark"
                  options={{
                    fontSize: 14,
                    minimap: { enabled: false },
                    scrollBeyondLastLine: false,
                    automaticLayout: true,
                    tabSize: 2,
                    insertSpaces: true,
                    wordWrap: 'on',
                    lineNumbers: 'on',
                    glyphMargin: false,
                    folding: true,
                    lineDecorationsWidth: 10,
                    lineNumbersMinChars: 3,
                    renderLineHighlight: 'line',
                    selectOnLineNumbers: true,
                    roundedSelection: false,
                    readOnly: false,
                    cursorStyle: 'line',
                    mouseWheelZoom: true,
                  }}
                />
              </div>

              {/* Action Buttons */}
              <div className="p-4 border-t border-base-300 bg-base-200/50 flex justify-between items-center">
                <div className="flex gap-2">
                  <button
                    className="btn btn-ghost btn-sm gap-2 hover:bg-base-300"
                    onClick={() => setActiveRightTab('testcase')}
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 9l3 3-3 3m5 0h3M5 20h14a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    Console
                  </button>
                </div>
                <div className="flex gap-3">
                  <button
                    className={`btn btn-sm px-6 bg-base-100 border-2 border-emerald-500 text-emerald-500 hover:bg-emerald-500 hover:text-white hover:border-emerald-500 shadow-[0_4px_15px_-4px_rgba(16,185,129,0.4)] hover:shadow-[0_6px_20px_-4px_rgba(16,185,129,0.6)] hover:-translate-y-0.5 transition-all duration-300 ${loading ? 'loading' : ''}`}
                    onClick={handleRun}
                    disabled={loading}
                  >
                    {!loading && (
                      <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    )}
                    Run
                  </button>
                  <button
                    className={`btn btn-sm px-6 bg-gradient-to-r from-primary to-purple-600 border-0 text-white shadow-[0_4px_20px_-4px_rgba(99,102,241,0.5)] hover:shadow-[0_6px_25px_-4px_rgba(99,102,241,0.7)] hover:-translate-y-0.5 transition-all duration-300 ${loading ? 'loading' : ''}`}
                    onClick={handleSubmitCode}
                    disabled={loading}
                  >
                    {!loading && (
                      <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    )}
                    Submit
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeRightTab === 'testcase' && (
            <div className="flex-1 p-6 overflow-y-auto bg-base-100">
              <h3 className="font-semibold mb-4 text-lg">Test Results</h3>
              {runResult ? (
                <div className={`rounded-xl border-2 p-5 ${
                  runResult.success
                    ? 'bg-gradient-to-br from-emerald-500/10 to-green-500/5 border-emerald-500/30 shadow-[0_4px_20px_-4px_rgba(16,185,129,0.3)]'
                    : 'bg-gradient-to-br from-red-500/10 to-orange-500/5 border-red-500/30 shadow-[0_4px_20px_-4px_rgba(239,68,68,0.3)]'
                }`}>
                  {runResult.success ? (
                    <div>
                      <div className="flex items-center gap-3 mb-4">
                        <div className="p-2 rounded-lg bg-emerald-500 shadow-[0_4px_15px_-4px_rgba(16,185,129,0.5)]">
                          <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                        </div>
                        <h4 className="font-bold text-xl text-emerald-500">All test cases passed!</h4>
                      </div>
                      <div className="flex gap-6 mb-4 text-sm">
                        <div className="flex items-center gap-2">
                          <svg className="w-4 h-4 text-base-content/60" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          <span className="text-base-content/70">Runtime:</span>
                          <span className="font-semibold text-emerald-500">{runResult.runtime} sec</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <svg className="w-4 h-4 text-base-content/60" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2z" />
                          </svg>
                          <span className="text-base-content/70">Memory:</span>
                          <span className="font-semibold text-emerald-500">{runResult.memory} KB</span>
                        </div>
                      </div>

                      <div className="space-y-3">
                        {runResult.testCases.map((tc, i) => (
                          <div key={i} className="bg-base-200/80 backdrop-blur-sm p-4 rounded-xl border border-base-300 shadow-sm hover:shadow-md transition-shadow">
                            <div className="font-mono text-sm space-y-2">
                              <div className="flex gap-2"><span className="text-base-content/50 w-20">Input:</span> <span className="text-cyan-400">{tc.stdin}</span></div>
                              <div className="flex gap-2"><span className="text-base-content/50 w-20">Expected:</span> <span className="text-yellow-400">{tc.expected_output}</span></div>
                              <div className="flex gap-2"><span className="text-base-content/50 w-20">Output:</span> <span className="text-emerald-400">{tc.stdout}</span></div>
                              <div className="flex items-center gap-2 pt-2 border-t border-base-300">
                                <svg className="w-4 h-4 text-emerald-500" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                </svg>
                                <span className="text-emerald-500 font-medium">Passed</span>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div>
                      <div className="flex items-center gap-3 mb-4">
                        <div className="p-2 rounded-lg bg-red-500 shadow-[0_4px_15px_-4px_rgba(239,68,68,0.5)]">
                          <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </div>
                        <h4 className="font-bold text-xl text-red-500">Some test cases failed</h4>
                      </div>
                      <div className="space-y-3">
                        {runResult.testCases.map((tc, i) => (
                          <div key={i} className={`p-4 rounded-xl border shadow-sm hover:shadow-md transition-shadow ${
                            tc.status_id === 3
                              ? 'bg-emerald-500/5 border-emerald-500/20'
                              : 'bg-red-500/5 border-red-500/20'
                          }`}>
                            <div className="font-mono text-sm space-y-2">
                              <div className="flex gap-2"><span className="text-base-content/50 w-20">Input:</span> <span className="text-cyan-400">{tc.stdin}</span></div>
                              <div className="flex gap-2"><span className="text-base-content/50 w-20">Expected:</span> <span className="text-yellow-400">{tc.expected_output}</span></div>
                              <div className="flex gap-2"><span className="text-base-content/50 w-20">Output:</span> <span className={tc.status_id === 3 ? 'text-emerald-400' : 'text-red-400'}>{tc.stdout}</span></div>
                              <div className="flex items-center gap-2 pt-2 border-t border-base-300">
                                {tc.status_id === 3 ? (
                                  <>
                                    <svg className="w-4 h-4 text-emerald-500" fill="currentColor" viewBox="0 0 20 20">
                                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                    </svg>
                                    <span className="text-emerald-500 font-medium">Passed</span>
                                  </>
                                ) : (
                                  <>
                                    <svg className="w-4 h-4 text-red-500" fill="currentColor" viewBox="0 0 20 20">
                                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                                    </svg>
                                    <span className="text-red-500 font-medium">Failed</span>
                                  </>
                                )}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-12 text-base-content/50">
                  <svg className="w-16 h-16 mb-4 opacity-30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <p className="text-lg">Click "Run" to test your code</p>
                  <p className="text-sm mt-1">Test with example test cases before submitting</p>
                </div>
              )}
            </div>
          )}

          {activeRightTab === 'result' && (
            <div className="flex-1 p-6 overflow-y-auto bg-base-100">
              <h3 className="font-semibold mb-4 text-lg">Submission Result</h3>
              {submitResult ? (
                <div className={`rounded-xl border-2 p-6 ${
                  submitResult.accepted
                    ? 'bg-gradient-to-br from-emerald-500/10 to-green-500/5 border-emerald-500/30 shadow-[0_8px_30px_-4px_rgba(16,185,129,0.3)]'
                    : 'bg-gradient-to-br from-red-500/10 to-orange-500/5 border-red-500/30 shadow-[0_8px_30px_-4px_rgba(239,68,68,0.3)]'
                }`}>
                  {submitResult.accepted ? (
                    <div>
                      <div className="flex items-center gap-4 mb-6">
                        <div className="relative">
                          <div className="absolute inset-0 bg-emerald-500/30 rounded-full blur-xl"></div>
                          <div className="relative p-4 rounded-full bg-gradient-to-br from-emerald-500 to-green-600 shadow-[0_8px_25px_-4px_rgba(16,185,129,0.6)]">
                            <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                            </svg>
                          </div>
                        </div>
                        <div>
                          <h4 className="font-bold text-3xl text-emerald-500">Accepted!</h4>
                          <p className="text-base-content/60 mt-1">Congratulations! Your solution passed all test cases.</p>
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-4 mb-6">
                        <div className="bg-base-200/80 backdrop-blur-sm rounded-xl p-4 border border-base-300 text-center">
                          <div className="text-2xl font-bold text-emerald-500">{submitResult.passedTestCases}/{submitResult.totalTestCases}</div>
                          <div className="text-xs text-base-content/60 mt-1">Test Cases</div>
                        </div>
                        <div className="bg-base-200/80 backdrop-blur-sm rounded-xl p-4 border border-base-300 text-center">
                          <div className="text-2xl font-bold text-cyan-500">{submitResult.runtime} sec</div>
                          <div className="text-xs text-base-content/60 mt-1">Runtime</div>
                        </div>
                        <div className="bg-base-200/80 backdrop-blur-sm rounded-xl p-4 border border-base-300 text-center">
                          <div className="text-2xl font-bold text-purple-500">{submitResult.memory} KB</div>
                          <div className="text-xs text-base-content/60 mt-1">Memory</div>
                        </div>
                      </div>

                      <div className="flex justify-center mb-6">
                        <div className="badge badge-lg bg-emerald-500/20 border-emerald-500/30 text-emerald-500 gap-2 p-4">
                          <PartyPopper className="w-5 h-5" />
                          Solution Accepted
                        </div>
                      </div>

                      {/* Next Problem Section */}
                      <div className="mt-6 pt-6 border-t border-emerald-500/20">
                        <p className="text-center text-base-content/60 mb-4">Ready for the next challenge?</p>
                        <div className="flex justify-center gap-3">
                          <button
                            onClick={() => {
                              setSubmitResult(null);
                              setRunResult(null);
                              setActiveRightTab('code');
                            }}
                            className="btn btn-outline btn-sm gap-2"
                          >
                            <RotateCcw className="w-4 h-4" />
                            Solve Again
                          </button>
                          {nextProblem ? (
                            <button
                              onClick={() => navigate(`/problem/${nextProblem._id}`)}
                              className="btn btn-sm bg-gradient-to-r from-primary to-purple-600 border-0 text-white shadow-[0_4px_20px_-4px_rgba(99,102,241,0.5)] hover:shadow-[0_6px_25px_-4px_rgba(99,102,241,0.7)] hover:-translate-y-0.5 transition-all duration-300 gap-2"
                            >
                              Next Problem
                              <ArrowRight className="w-4 h-4" />
                            </button>
                          ) : (
                            <button
                              onClick={() => navigate('/problems')}
                              className="btn btn-sm bg-gradient-to-r from-primary to-purple-600 border-0 text-white shadow-[0_4px_20px_-4px_rgba(99,102,241,0.5)] hover:shadow-[0_6px_25px_-4px_rgba(99,102,241,0.7)] hover:-translate-y-0.5 transition-all duration-300 gap-2"
                            >
                              All Problems
                              <ArrowRight className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                        {nextProblem && (
                          <div className="mt-4 p-3 bg-base-200/50 rounded-lg border border-base-300 text-center">
                            <p className="text-xs text-base-content/50 mb-1">Up Next:</p>
                            <p className="font-medium text-primary">{nextProblem.title}</p>
                            <span className={`badge badge-sm mt-1 ${
                              nextProblem.difficulty === 'easy' ? 'badge-success' :
                              nextProblem.difficulty === 'medium' ? 'badge-warning' : 'badge-error'
                            }`}>
                              {nextProblem.difficulty}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div>
                      <div className="flex items-center gap-4 mb-6">
                        <div className="relative">
                          <div className="absolute inset-0 bg-red-500/30 rounded-full blur-xl"></div>
                          <div className="relative p-4 rounded-full bg-gradient-to-br from-red-500 to-orange-600 shadow-[0_8px_25px_-4px_rgba(239,68,68,0.6)]">
                            <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                          </div>
                        </div>
                        <div>
                          <h4 className="font-bold text-3xl text-red-500">{submitResult.error || 'Wrong Answer'}</h4>
                          <p className="text-base-content/60 mt-1">Some test cases failed. Try again!</p>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="bg-base-200/80 backdrop-blur-sm rounded-xl p-4 border border-base-300 text-center">
                          <div className="text-2xl font-bold">
                            <span className="text-emerald-500">{submitResult.passedTestCases}</span>
                            <span className="text-base-content/40"> / </span>
                            <span className="text-red-500">{submitResult.totalTestCases}</span>
                          </div>
                          <div className="text-xs text-base-content/60 mt-1">Test Cases Passed</div>
                        </div>
                        <div className="bg-base-200/80 backdrop-blur-sm rounded-xl p-4 border border-base-300 text-center">
                          <div className="w-full bg-base-300 rounded-full h-3 mt-2">
                            <div
                              className="bg-gradient-to-r from-red-500 to-orange-500 h-3 rounded-full transition-all"
                              style={{ width: `${(submitResult.passedTestCases / submitResult.totalTestCases) * 100}%` }}
                            ></div>
                          </div>
                          <div className="text-xs text-base-content/60 mt-2">Progress</div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-12 text-base-content/50">
                  <svg className="w-16 h-16 mb-4 opacity-30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <p className="text-lg">Click "Submit" to evaluate your solution</p>
                  <p className="text-sm mt-1">Your code will be tested against all test cases</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
      </div>
    </div>
  );
};

export default ProblemPage;