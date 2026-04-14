import { useState, useEffect, useRef } from 'react';
import Editor from '@monaco-editor/react';
import { useParams } from 'react-router';
import axiosClient from "../utils/axiosClient";
import SubmissionHistory from "../components/SubmissionHistory";
import ChatAi from '../components/ChatAi';
import Editorial from '../components/Editorial';
import {
  FileText, BookOpen, Code2, BarChart3, Brain, Terminal,
  Play, Send, CheckCircle2, XCircle, Clock, MemoryStick,
  Zap, Tag, Lightbulb, Loader2
} from 'lucide-react';

const langMap = { cpp: 'C++', c: 'C', java: 'Java', javascript: 'JavaScript', python: 'Python', go: 'Go', rust: 'Rust', typescript: 'TypeScript' };

const defaultStarters = {
  cpp: '// Write your C++ solution here\n#include <bits/stdc++.h>\nusing namespace std;\n\nint main() {\n    \n    return 0;\n}',
  c: '// Write your C solution here\n#include <stdio.h>\n\nint main() {\n    \n    return 0;\n}',
  java: '// Write your Java solution here\nimport java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        \n    }\n}',
  javascript: '// Write your JavaScript solution here\n',
  python: '# Write your Python solution here\n',
  go: '// Write your Go solution here\npackage main\n\nimport "fmt"\n\nfunc main() {\n    \n}',
  rust: '// Write your Rust solution here\nuse std::io;\n\nfn main() {\n    \n}',
  typescript: '// Write your TypeScript solution here\n'
};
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
  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);
  const [runResult, setRunResult] = useState(null);
  const [submitResult, setSubmitResult] = useState(null);
  const [leftTab, setLeftTab] = useState('description');
  const [rightTab, setRightTab] = useState('code');
  const editorRef = useRef(null);
  const { problemId } = useParams();

  useEffect(() => {
    const fetchProblem = async () => {
      setPageLoading(true);
      try {
        const { data } = await axiosClient.get(`/problem/problemById/${problemId}`);
        setProblem(data);
        setCode(data.startCode?.find(sc => sc.language === langMap[selectedLanguage])?.initialCode || defaultStarters[selectedLanguage] || '');
      } catch (e) { console.error(e); }
      finally { setPageLoading(false); }
    };
    fetchProblem();
  }, [problemId]);

  useEffect(() => {
    if (problem) setCode(problem.startCode?.find(sc => sc.language === langMap[selectedLanguage])?.initialCode || defaultStarters[selectedLanguage] || '');
  }, [selectedLanguage, problem]);

  const handleRun = async () => {
    setLoading(true); setRunResult(null);
    try {
      const { data } = await axiosClient.post(`/submission/run/${problemId}`, { code, language: selectedLanguage });
      setRunResult(data); setRightTab('testcase');
    } catch { setRunResult({ success: false, error: 'Execution failed' }); setRightTab('testcase'); }
    finally { setLoading(false); }
  };

  const handleSubmit = async () => {
    setLoading(true); setSubmitResult(null);
    try {
      const { data } = await axiosClient.post(`/submission/submit/${problemId}`, { code, language: selectedLanguage });
      setSubmitResult(data); setRightTab('result');
    } catch { setSubmitResult(null); setRightTab('result'); }
    finally { setLoading(false); }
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
                  <ChatAi problem={problem} />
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
            <TabBtn active={rightTab === 'result'} onClick={() => setRightTab('result')} icon={BarChart3} label="Result" />
          </div>

          {/* Right Content */}
          <div className="flex-1 flex flex-col min-h-0">
            {rightTab === 'code' && (
              <div className="flex-1 flex flex-col min-h-0">
                {/* Language Selector */}
                <div className="flex items-center gap-2 p-3 shrink-0" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                  {Object.entries(langMap).map(([key, label]) => (
                    <button key={key} onClick={() => setSelectedLanguage(key)}
                      className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all"
                      style={selectedLanguage === key
                        ? { background: 'linear-gradient(135deg, #22c55e, #06b6d4)', color: '#fff' }
                        : { background: 'rgba(255,255,255,0.03)', color: '#8888a0', border: '1px solid rgba(255,255,255,0.06)' }
                      }>
                      {label}
                    </button>
                  ))}
                </div>

                {/* Monaco */}
                <div className="flex-1 min-h-0">
                  <Editor
                    height="100%"
                    language={({cpp:'cpp',c:'c',java:'java',javascript:'javascript',python:'python',go:'go',rust:'rust',typescript:'typescript'})[selectedLanguage] || selectedLanguage}
                    value={code}
                    onChange={(v) => setCode(v || '')}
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
                <div className="flex items-center justify-end gap-3 p-4 shrink-0" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                  <button onClick={handleRun} disabled={loading}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium text-[#f0f0f5] transition-all hover:scale-[1.02] disabled:opacity-40"
                    style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)' }}>
                    {loading ? <Loader2 size={16} className="animate-spin" /> : <Play size={16} />} Run
                  </button>
                  <button onClick={handleSubmit} disabled={loading}
                    className="btn-shimmer flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white transition-all hover:scale-[1.02] shadow-lg shadow-green-500/20 disabled:opacity-40"
                    style={{ background: 'linear-gradient(135deg, #22c55e, #06b6d4)' }}>
                    {loading ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />} Submit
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
          <MetricCard label="Runtime" value={`${result.runtime} s`} icon={Clock} color="#22c55e" />
          <MetricCard label="Memory" value={`${result.memory} KB`} icon={MemoryStick} color="#8888a0" />
        </div>
      )}

      {isRun && result.runtime !== undefined && (
        <div className="flex gap-3 text-xs">
          <span className="px-3 py-1.5 rounded-lg font-medium text-[#8888a0]" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
            <Clock size={12} className="inline mr-1" /> Runtime: <strong className="text-[#22c55e]">{result.runtime} s</strong>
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
