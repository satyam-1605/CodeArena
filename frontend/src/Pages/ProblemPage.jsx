import { useState, useEffect, useRef } from 'react';
import Editor from '@monaco-editor/react';
import { useParams, useNavigate } from 'react-router';
import axiosClient from "../utils/axiosClient";
import SubmissionHistory from "../components/SubmissionHistory";
import ChatAi, { DEFAULT_MESSAGE } from '../components/ChatAi';
import Editorial from '../components/Editorial';
import {
  FileText, BookOpen, Code2, BarChart3, Brain, Terminal,
  Play, Send, CheckCircle2, XCircle, Clock, MemoryStick,
  Zap, Tag, Lightbulb, Loader2, Maximize2, Minimize2, RotateCcw, Home, Bookmark
} from 'lucide-react';
import { toast } from 'sonner';

const langMap = { cpp: 'C++', c: 'C', java: 'Java', javascript: 'JavaScript', python: 'Python', go: 'Go', rust: 'Rust', typescript: 'TypeScript' };

const DIFF_COLORS = {
  easy: { text: '#22c55e', bg: 'rgba(34,197,94,0.1)', border: 'rgba(34,197,94,0.2)' },
  medium: { text: '#f59e0b', bg: 'rgba(245,158,11,0.1)', border: 'rgba(245,158,11,0.2)' },
  hard: { text: '#ef4444', bg: 'rgba(239,68,68,0.1)', border: 'rgba(239,68,68,0.2)' }
};

const TabBtn = ({ active, onClick, icon: Icon, label, accent = '#6366f1' }) => (
  <button onClick={onClick}
    className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition-all duration-200 whitespace-nowrap"
    style={active
      ? { background: `${accent}18`, color: accent, border: `1px solid ${accent}30` }
      : { color: '#8888a0', border: '1px solid transparent' }
    }>
    <Icon size={14} /> {label}
  </button>
);

const ProblemPage = () => {
  const [problem, setProblem] = useState(null);
  const [selectedLanguage, setSelectedLanguage] = useState('javascript');
  const [code, setCode] = useState('');
  const codeMapRef = useRef({});
  const [runLoading, setRunLoading] = useState(false);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);
  const [bookmarked, setBookmarked] = useState(false);
  const [customInput, setCustomInput] = useState('');
  const [customResult, setCustomResult] = useState(null);
  const [customLoading, setCustomLoading] = useState(false);
  const [runResult, setRunResult] = useState(null);
  const [submitResult, setSubmitResult] = useState(null);
  const [leftTab, setLeftTab] = useState('description');
  const [rightTab, setRightTab] = useState('code');
  const [chatMessages, setChatMessages] = useState([DEFAULT_MESSAGE]);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const editorRef = useRef(null);
  const { problemId } = useParams();
  const navigate = useNavigate();

  const getInitialCode = (lang) => {
    if (!problem) return '';
    return problem.startCode?.find(sc => sc.language === langMap[lang])?.initialCode || '';
  };

  const handleResetCode = () => {
    const initial = getInitialCode(selectedLanguage);
    setCode(initial);
    codeMapRef.current[selectedLanguage] = initial;
  };

  const toggleFullscreen = () => setIsFullscreen(prev => !prev);

  const handleRunCustom = async () => {
    if (!customInput.trim()) {
      toast.error('Please provide custom input');
      return;
    }
    setCustomLoading(true); setCustomResult(null);
    try {
      const { data } = await axiosClient.post('/submission/run-custom', { code, language: selectedLanguage, input: customInput });
      setCustomResult(data);
    } catch (e) {
      setCustomResult({ success: false, stderr: e.response?.data || 'Execution failed' });
    } finally {
      setCustomLoading(false);
    }
  };

  const toggleBookmark = async () => {
    try {
      const { data } = await axiosClient.post(`/problem/bookmark/${problemId}`);
      setBookmarked(data.bookmarked);
      toast.success(data.bookmarked ? 'Added to bookmarks' : 'Removed from bookmarks');
    } catch {
      toast.error('Failed to toggle bookmark');
    }
  };

  useEffect(() => {
    const fetchProblem = async () => {
      setPageLoading(true);
      try {
        const { data } = await axiosClient.get(`/problem/problemById/${problemId}`);
        setProblem(data);
        codeMapRef.current = {};
        const initial = data.startCode?.find(sc => sc.language === langMap[selectedLanguage])?.initialCode || '';
        codeMapRef.current[selectedLanguage] = initial;
        setCode(initial);
      } catch (e) { console.error(e); }
      finally { setPageLoading(false); }
    };
    fetchProblem();

    // Check bookmark status
    axiosClient.get('/problem/bookmarks').then(({ data }) => {
      setBookmarked((data || []).some(p => p._id === problemId));
    }).catch(() => {});
  }, [problemId]);

  useEffect(() => {
    if (!problem) return;
    // Save current code before switching
    // (handled by onChange below)
    // Load saved code or initial for new language
    if (codeMapRef.current[selectedLanguage] !== undefined) {
      setCode(codeMapRef.current[selectedLanguage]);
    } else {
      const initial = getInitialCode(selectedLanguage);
      codeMapRef.current[selectedLanguage] = initial;
      setCode(initial);
    }
  }, [selectedLanguage, problem]);

  const handleRun = async () => {
    setRunLoading(true); setRunResult(null);
    try {
      const { data } = await axiosClient.post(`/submission/run/${problemId}`, { code, language: selectedLanguage });
      setRunResult(data); setRightTab('testcase');
    } catch { setRunResult({ success: false, error: 'Execution failed' }); setRightTab('testcase'); }
    finally { setRunLoading(false); }
  };

  const handleSubmit = async () => {
    setSubmitLoading(true); setSubmitResult(null);
    try {
      const { data } = await axiosClient.post(`/submission/submit/${problemId}`, { code, language: selectedLanguage });
      setSubmitResult(data); setRightTab('result');
    } catch { setSubmitResult(null); setRightTab('result'); }
    finally { setSubmitLoading(false); }
  };

  const dc = DIFF_COLORS[problem?.difficulty] || DIFF_COLORS.easy;

  if (pageLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center font-inter" style={{ background: '#0a0a0f' }}>
        <div className="text-center">
          <Loader2 className="w-10 h-10 animate-spin text-[#6366f1] mx-auto mb-3" />
          <p className="text-[#8888a0]">Loading problem...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen font-inter" style={{ background: '#0a0a0f' }}>
      <div className="flex flex-col lg:flex-row h-screen">

        {/* ── LEFT PANEL ── */}
        <div className="lg:w-1/2 flex flex-col h-screen" style={{ borderRight: '1px solid rgba(255,255,255,0.06)' }}>
          {/* Header */}
          <div className="px-5 py-4 flex items-center justify-between shrink-0" style={{ background: 'rgba(10,10,15,0.9)', backdropFilter: 'blur(16px)', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
            <div className="flex items-center gap-3 min-w-0">
              <button onClick={() => navigate('/home')} title="Back to problems"
                className="p-2 rounded-lg text-[#555566] hover:text-[#f0f0f5] hover:bg-white/[0.06] transition-colors shrink-0"
                style={{ border: '1px solid rgba(255,255,255,0.06)' }}>
                <Home size={16} />
              </button>
              <div className="min-w-0">
              <h1 className="text-lg font-bold text-[#f0f0f5] truncate">{problem?.title || 'Problem'}</h1>
              <div className="flex items-center gap-2 mt-1">
                <span className="inline-flex px-2 py-0.5 rounded text-[10px] font-bold capitalize" style={{ background: dc.bg, color: dc.text, border: `1px solid ${dc.border}` }}>
                  {problem?.difficulty}
                </span>
                <span className="text-[10px] text-[#555566] capitalize">{problem?.tags}</span>
              </div>
              </div>
            </div>

            <button onClick={toggleBookmark} title={bookmarked ? 'Remove bookmark' : 'Add bookmark'}
              className="p-2 rounded-lg transition-all hover:scale-[1.05] shrink-0"
              style={bookmarked ? {
                background: 'rgba(245,158,11,0.1)', color: '#f59e0b', border: '1px solid rgba(245,158,11,0.3)'
              } : {
                background: 'rgba(255,255,255,0.03)', color: '#555566', border: '1px solid rgba(255,255,255,0.06)'
              }}>
              <Bookmark size={16} fill={bookmarked ? '#f59e0b' : 'none'} />
            </button>
          </div>

          {/* Left Tabs */}
          <div className="flex gap-1 px-5 py-2 overflow-x-auto shrink-0" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
            <TabBtn active={leftTab === 'description'} onClick={() => setLeftTab('description')} icon={FileText} label="Description" />
            <TabBtn active={leftTab === 'editorial'} onClick={() => setLeftTab('editorial')} icon={BookOpen} label="Editorial" accent="#8b5cf6" />
            <TabBtn active={leftTab === 'solutions'} onClick={() => setLeftTab('solutions')} icon={Code2} label="Solutions" accent="#22c55e" />
            <TabBtn active={leftTab === 'submissions'} onClick={() => setLeftTab('submissions')} icon={BarChart3} label="Submissions" accent="#f59e0b" />
            <TabBtn active={leftTab === 'chatAI'} onClick={() => setLeftTab('chatAI')} icon={Brain} label="AI" accent="#ec4899" />
          </div>

          {/* Left Content */}
          <div className="flex-1 overflow-y-auto p-5 space-y-5">
            {problem && (
              <>
                {leftTab === 'description' && (
                  <>
                    {/* Description */}
                    <Section icon={FileText} title="Problem Statement" color="#3b82f6">
                      <div className="text-sm text-[#c8c8d0] leading-relaxed whitespace-pre-wrap">{problem.description}</div>
                    </Section>

                    {/* Tags */}
                    {problem.tags && (
                      <Section icon={Tag} title="Category" color="#f59e0b">
                        <div className="flex flex-wrap gap-2">
                          {problem.tags.split(',').map((t, i) => (
                            <span key={i} className="px-2.5 py-1 rounded-lg text-xs font-medium text-[#8888a0]" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
                              {t.trim()}
                            </span>
                          ))}
                        </div>
                      </Section>
                    )}

                    {/* Examples */}
                    <Section icon={Lightbulb} title="Examples" color="#22c55e">
                      <div className="space-y-4">
                        {problem.visibleTestCases?.map((ex, i) => (
                          <div key={i} className="rounded-xl p-4 space-y-3" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)' }}>
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-semibold text-[#8888a0]">Example {i + 1}</span>
                            </div>
                            <CodeBlock label="Input" value={ex.input} />
                            <CodeBlock label="Output" value={ex.output} />
                            {ex.explanation && (
                              <div>
                                <span className="text-[10px] uppercase tracking-wider text-[#555566] font-semibold">Explanation</span>
                                <p className="text-sm text-[#8888a0] mt-1 leading-relaxed">{ex.explanation}</p>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </Section>
                  </>
                )}

                {leftTab === 'editorial' && (
                  <Section icon={BookOpen} title="Editorial" color="#8b5cf6">
                    <Editorial secureUrl={problem.secureUrl} thumbnailUrl={problem.thumbnailUrl} duration={problem.duration} />
                  </Section>
                )}

                {leftTab === 'solutions' && (
                  <Section icon={Code2} title="Reference Solutions" color="#22c55e">
                    {problem.referenceSolution?.length > 0 ? (
                      <div className="space-y-4">
                        {problem.referenceSolution.map((sol, i) => (
                          <div key={i} className="rounded-xl overflow-hidden" style={{ border: '1px solid rgba(255,255,255,0.06)' }}>
                            <div className="px-4 py-2.5 flex items-center justify-between" style={{ background: 'rgba(255,255,255,0.03)', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                              <span className="text-xs font-semibold text-[#8888a0]">{sol.language}</span>
                              <span className="text-[10px] font-bold text-[#6366f1] uppercase tracking-wider">Reference</span>
                            </div>
                            <pre className="p-4 text-xs font-jetbrains text-[#c8c8d0] overflow-x-auto leading-5" style={{ background: 'rgba(255,255,255,0.01)' }}>
                              <code>{sol.completeCode}</code>
                            </pre>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <EmptyState icon={Code2} text="Solutions available after solving the problem." />
                    )}
                  </Section>
                )}

                {leftTab === 'submissions' && (
                  <SubmissionHistory problemId={problemId} />
                )}

                {leftTab === 'chatAI' && (
                  <ChatAi problem={problem} messages={chatMessages} setMessages={setChatMessages} />
                )}
              </>
            )}
          </div>
        </div>

        {/* ── RIGHT PANEL ── */}
        <div className="lg:w-1/2 flex flex-col h-screen">
          {/* Header */}
          <div className="px-5 py-4 flex items-center justify-between shrink-0" style={{ background: 'rgba(10,10,15,0.9)', backdropFilter: 'blur(16px)', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
            <div>
              <h2 className="text-lg font-bold text-[#f0f0f5]">Code Editor</h2>
              <span className="text-xs text-[#555566]">Write and test your solution</span>
            </div>
            <span className="text-xs font-bold text-[#6366f1] px-2.5 py-1 rounded-md" style={{ background: 'rgba(99,102,241,0.12)' }}>
              {langMap[selectedLanguage]}
            </span>
          </div>

          {/* Right Tabs */}
          <div className="flex gap-1 px-5 py-2 shrink-0" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
            <TabBtn active={rightTab === 'code'} onClick={() => setRightTab('code')} icon={Code2} label="Code" accent="#22c55e" />
            <TabBtn active={rightTab === 'testcase'} onClick={() => setRightTab('testcase')} icon={Terminal} label="Test Results" accent="#f59e0b" />
            <TabBtn active={rightTab === 'custom'} onClick={() => setRightTab('custom')} icon={Play} label="Custom Input" accent="#ec4899" />
            <TabBtn active={rightTab === 'result'} onClick={() => setRightTab('result')} icon={BarChart3} label="Result" />
          </div>

          {/* Right Content */}
          <div className="flex-1 flex flex-col min-h-0">
            {rightTab === 'code' && (
              <div className={`flex flex-col ${isFullscreen ? 'fixed inset-0 z-50' : 'flex-1 min-h-0'}`}
                style={isFullscreen ? { background: '#1e1e1e' } : {}}>

                {/* Language Selector + Actions */}
                <div className="flex items-center gap-2 p-3 shrink-0 overflow-x-auto" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)', background: isFullscreen ? '#0a0a0f' : 'transparent' }}>
                  <div className="flex items-center gap-1.5 flex-1 overflow-x-auto">
                    {Object.entries(langMap).map(([key, label]) => (
                      <button key={key} onClick={() => setSelectedLanguage(key)}
                        className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap"
                        style={selectedLanguage === key
                          ? { background: 'linear-gradient(135deg, #22c55e, #06b6d4)', color: '#fff' }
                          : { background: 'rgba(255,255,255,0.03)', color: '#8888a0', border: '1px solid rgba(255,255,255,0.06)' }
                        }>
                        {label}
                      </button>
                    ))}
                  </div>

                  {/* Reset & Fullscreen buttons */}
                  <div className="flex items-center gap-1.5 shrink-0 ml-2" style={{ borderLeft: '1px solid rgba(255,255,255,0.06)', paddingLeft: '8px' }}>
                    <button onClick={handleResetCode} title="Reset to initial code"
                      className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#8888a0] hover:text-[#f59e0b] transition-colors"
                      style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
                      <RotateCcw size={13} />
                      <span className="hidden sm:inline">Reset</span>
                    </button>
                    <button onClick={toggleFullscreen} title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
                      className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#8888a0] hover:text-[#6366f1] transition-colors"
                      style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
                      {isFullscreen ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
                    </button>
                  </div>
                </div>

                {/* Monaco */}
                <div className="flex-1 min-h-0">
                  <Editor
                    height="100%"
                    language={({cpp:'cpp',c:'c',java:'java',javascript:'javascript',python:'python',go:'go',rust:'rust',typescript:'typescript'})[selectedLanguage] || selectedLanguage}
                    value={code}
                    onChange={(v) => { const val = v || ''; setCode(val); codeMapRef.current[selectedLanguage] = val; }}
                    onMount={(editor) => { editorRef.current = editor; }}
                    theme="vs-dark"
                    options={{
                      fontSize: 14, minimap: { enabled: false }, scrollBeyondLastLine: false,
                      automaticLayout: true, tabSize: 2, wordWrap: 'on', padding: { top: 12 },
                      lineNumbersMinChars: 3, renderLineHighlight: 'all', mouseWheelZoom: true
                    }}
                  />
                </div>

                {/* Action Buttons */}
                <div className="flex items-center justify-end gap-3 p-4 shrink-0" style={{ borderTop: '1px solid rgba(255,255,255,0.06)', background: isFullscreen ? '#0a0a0f' : 'transparent' }}>
                  {isFullscreen && (
                    <button onClick={toggleFullscreen}
                      className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium text-[#8888a0] transition-all hover:text-[#f0f0f5] mr-auto"
                      style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
                      <Minimize2 size={14} /> Exit Fullscreen
                    </button>
                  )}
                  <button onClick={handleRun} disabled={runLoading || submitLoading}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium text-[#f0f0f5] transition-all hover:scale-[1.02] disabled:opacity-40"
                    style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)' }}>
                    {runLoading ? <Loader2 size={16} className="animate-spin" /> : <Play size={16} />} Run
                  </button>
                  <button onClick={handleSubmit} disabled={runLoading || submitLoading}
                    className="btn-shimmer flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white transition-all hover:scale-[1.02] shadow-lg shadow-green-500/20 disabled:opacity-40"
                    style={{ background: 'linear-gradient(135deg, #22c55e, #06b6d4)' }}>
                    {submitLoading ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />} Submit
                  </button>
                </div>
              </div>
            )}

            {rightTab === 'testcase' && (
              <div className="flex-1 overflow-y-auto p-5">
                {runResult ? (
                  <ResultDisplay result={runResult} type="run" />
                ) : (
                  <EmptyState icon={Terminal} text="Run your code to see test results." sub="Click 'Run' to test with example test cases." />
                )}
              </div>
            )}

            {rightTab === 'custom' && (
              <div className="flex-1 overflow-y-auto p-5 space-y-4">
                <div>
                  <label className="text-xs font-semibold text-[#8888a0] uppercase tracking-wider block mb-2">Your Custom Input</label>
                  <textarea value={customInput} onChange={(e) => setCustomInput(e.target.value)}
                    placeholder="Paste your own test input here...&#10;Match the format used in the problem examples."
                    rows={6}
                    className="w-full px-4 py-3 rounded-xl text-xs font-jetbrains text-[#f0f0f5] placeholder:text-[#555566] outline-none resize-none focus:ring-2 focus:ring-[#ec4899]/40"
                    style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }} />
                </div>

                <button onClick={handleRunCustom} disabled={customLoading || !customInput.trim()}
                  className="btn-shimmer flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white shadow-lg shadow-pink-500/20 disabled:opacity-40"
                  style={{ background: 'linear-gradient(135deg, #ec4899, #8b5cf6)' }}>
                  {customLoading ? <Loader2 size={16} className="animate-spin" /> : <Play size={16} />}
                  Run with Custom Input
                </button>

                {customResult && (
                  <div className="space-y-3 pt-2">
                    <div className="flex items-center gap-2 p-3 rounded-xl"
                      style={{ background: customResult.success ? 'rgba(34,197,94,0.08)' : 'rgba(239,68,68,0.08)', border: `1px solid ${customResult.success ? 'rgba(34,197,94,0.2)' : 'rgba(239,68,68,0.2)'}` }}>
                      {customResult.success ? <CheckCircle2 size={16} className="text-green-400" /> : <XCircle size={16} className="text-red-400" />}
                      <span className="text-sm font-medium" style={{ color: customResult.success ? '#22c55e' : '#ef4444' }}>
                        {customResult.status || (customResult.success ? 'Success' : 'Error')}
                      </span>
                      {customResult.runtime !== undefined && (
                        <span className="ml-auto text-xs text-[#8888a0]">
                          Runtime: {Number(customResult.runtime).toFixed(2)}s · Memory: {customResult.memory}KB
                        </span>
                      )}
                    </div>

                    {customResult.stdout && (
                      <div>
                        <span className="text-[10px] uppercase tracking-wider text-[#555566] font-semibold">Output</span>
                        <pre className="mt-1 px-4 py-3 rounded-xl text-xs font-jetbrains text-[#c8c8d0] overflow-x-auto whitespace-pre-wrap"
                          style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
                          {customResult.stdout}
                        </pre>
                      </div>
                    )}

                    {customResult.stderr && (
                      <div>
                        <span className="text-[10px] uppercase tracking-wider text-[#555566] font-semibold">Runtime Error</span>
                        <pre className="mt-1 px-4 py-3 rounded-xl text-xs font-jetbrains text-red-300 overflow-x-auto whitespace-pre-wrap"
                          style={{ background: 'rgba(239,68,68,0.06)', border: '1px solid rgba(239,68,68,0.15)' }}>
                          {customResult.stderr}
                        </pre>
                      </div>
                    )}

                    {customResult.compile_output && (
                      <div>
                        <span className="text-[10px] uppercase tracking-wider text-[#555566] font-semibold">Compilation Error</span>
                        <pre className="mt-1 px-4 py-3 rounded-xl text-xs font-jetbrains text-red-300 overflow-x-auto whitespace-pre-wrap"
                          style={{ background: 'rgba(239,68,68,0.06)', border: '1px solid rgba(239,68,68,0.15)' }}>
                          {customResult.compile_output}
                        </pre>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {rightTab === 'result' && (
              <div className="flex-1 overflow-y-auto p-5">
                {submitResult ? (
                  <ResultDisplay result={submitResult} type="submit" onViewSolutions={() => setLeftTab('solutions')} onViewEditorial={() => setLeftTab('editorial')} onEdit={() => setRightTab('code')} />
                ) : (
                  <EmptyState icon={Send} text="Submit your solution to see results." sub="Click 'Submit' to evaluate against all test cases." />
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

/* ── Helper Components ── */

function Section({ icon: Icon, title, color, children }) {
  return (
    <div className="glass rounded-xl overflow-hidden">
      <div className="flex items-center gap-2.5 px-4 py-3" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
        <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: `${color}15` }}>
          <Icon size={14} style={{ color }} />
        </div>
        <span className="text-sm font-semibold text-[#f0f0f5]">{title}</span>
      </div>
      <div className="p-4">{children}</div>
    </div>
  );
}

function CodeBlock({ label, value }) {
  return (
    <div>
      <span className="text-[10px] uppercase tracking-wider text-[#555566] font-semibold">{label}</span>
      <div className="mt-1 px-3 py-2 rounded-lg font-jetbrains text-xs text-[#c8c8d0]" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
        {value}
      </div>
    </div>
  );
}

function EmptyState({ icon: Icon, text, sub }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
        <Icon size={24} className="text-[#555566]" />
      </div>
      <p className="text-sm font-medium text-[#8888a0]">{text}</p>
      {sub && <p className="text-xs text-[#555566] mt-1">{sub}</p>}
    </div>
  );
}

function ResultDisplay({ result, type, onViewSolutions, onViewEditorial, onEdit }) {
  const isRun = type === 'run';
  const passed = isRun ? result.success : result.accepted;

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center gap-3 p-4 rounded-xl" style={{ background: passed ? 'rgba(34,197,94,0.08)' : 'rgba(239,68,68,0.08)', border: `1px solid ${passed ? 'rgba(34,197,94,0.2)' : 'rgba(239,68,68,0.2)'}` }}>
        <div className="w-12 h-12 rounded-full flex items-center justify-center" style={{ background: passed ? 'rgba(34,197,94,0.15)' : 'rgba(239,68,68,0.15)' }}>
          {passed ? <CheckCircle2 size={24} className="text-green-400" /> : <XCircle size={24} className="text-red-400" />}
        </div>
        <div>
          <h3 className="text-xl font-bold text-[#f0f0f5]">{passed ? (isRun ? 'All Tests Passed' : 'Accepted!') : (isRun ? 'Tests Failed' : 'Submission Failed')}</h3>
          <p className="text-sm text-[#8888a0]">{passed ? 'Your code works correctly.' : 'Some test cases did not pass.'}</p>
        </div>
      </div>

      {/* Metrics */}
      {!isRun && (
        <div className="grid grid-cols-3 gap-3">
          <MetricCard label="Test Cases" value={`${result.passedTestCases}/${result.totalTestCases}`} icon={CheckCircle2} color={passed ? '#22c55e' : '#ef4444'} />
          <MetricCard label="Runtime" value={`${Number(result.runtime).toFixed(2)} s`} icon={Clock} color="#22c55e" />
          <MetricCard label="Memory" value={`${result.memory} KB`} icon={MemoryStick} color="#8888a0" />
        </div>
      )}

      {isRun && result.runtime !== undefined && (
        <div className="flex gap-3 text-xs">
          <span className="px-3 py-1.5 rounded-lg font-medium text-[#8888a0]" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
            <Clock size={12} className="inline mr-1" /> Runtime: <strong className="text-[#22c55e]">{Number(result.runtime).toFixed(2)} s</strong>
          </span>
          <span className="px-3 py-1.5 rounded-lg font-medium text-[#8888a0]" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
            <MemoryStick size={12} className="inline mr-1" /> Memory: <strong className="text-[#c8c8d0]">{result.memory} KB</strong>
          </span>
        </div>
      )}

      {/* Test cases (run mode) */}
      {isRun && result.testCases?.map((tc, i) => (
        <div key={i} className="rounded-xl p-4 space-y-2" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)' }}>
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#8888a0]">Test Case {i + 1}</span>
            <span className="text-[10px] font-bold" style={{ color: tc.status_id == 3 ? '#22c55e' : '#ef4444' }}>
              {tc.status_id == 3 ? 'PASSED' : 'FAILED'}
            </span>
          </div>
          <CodeBlock label="Input" value={tc.stdin} />
          {tc.status_id == 3 ? (
            <CodeBlock label="Output" value={tc.stdout} />
          ) : (
            <>
              <CodeBlock label="Expected" value={tc.expected_output} />
              <CodeBlock label="Your Output" value={tc.stdout || 'No output'} />
            </>
          )}
        </div>
      ))}

      {/* Actions (submit mode) */}
      {!isRun && passed && (
        <div className="p-4 rounded-xl text-center" style={{ background: 'rgba(34,197,94,0.05)', border: '1px solid rgba(34,197,94,0.15)' }}>
          <p className="text-sm text-[#22c55e] mb-3 font-medium">Congratulations! You've solved this problem.</p>
          <div className="flex gap-3 justify-center">
            <button onClick={onViewSolutions} className="px-4 py-2 rounded-lg text-xs font-medium text-[#8888a0] transition-all" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
              View Solutions
            </button>
            <button onClick={onViewEditorial} className="px-4 py-2 rounded-lg text-xs font-medium text-[#8888a0] transition-all" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
              Read Editorial
            </button>
          </div>
        </div>
      )}

      {!isRun && !passed && (
        <div className="text-center py-4">
          <p className="text-sm text-[#8888a0] mb-3">Try fixing your solution and submit again.</p>
          <button onClick={onEdit} className="px-4 py-2 rounded-lg text-xs font-medium text-[#8888a0]" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
            Edit Code
          </button>
        </div>
      )}
    </div>
  );
}

function MetricCard({ label, value, icon: Icon, color }) {
  return (
    <div className="glass rounded-xl p-4 text-center">
      <p className="text-xs text-[#555566] mb-1.5 flex items-center justify-center gap-1"><Icon size={12} /> {label}</p>
      <p className="text-xl font-bold" style={{ color }}>{value}</p>
    </div>
  );
}

export default ProblemPage;
