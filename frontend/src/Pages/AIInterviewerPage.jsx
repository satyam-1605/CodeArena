import React, { useState, useEffect } from 'react';
import { useSpeechRecognition } from '../hooks/useSpeechRecognition';
import Navbar from '../components/Navbar';
import {
  Mic, MicOff, Square, Play, Loader2, Bot, ChevronRight,
  History, Award, X, Brain, Zap, MessageSquare, Send, Keyboard, Volume2
} from 'lucide-react';
import axiosClient from '../utils/axiosClient';
import { toast } from 'sonner';
import MarkdownText from '../components/MarkdownText';

const TOPICS = [
  { value: 'general', label: 'General DSA' },
  { value: 'arrays', label: 'Arrays' },
  { value: 'strings', label: 'Strings' },
  { value: 'linkedList', label: 'Linked List' },
  { value: 'trees', label: 'Trees' },
  { value: 'graphs', label: 'Graphs' },
  { value: 'dp', label: 'Dynamic Prog.' },
  { value: 'sorting', label: 'Sorting' },
  { value: 'searching', label: 'Searching' },
  { value: 'backtracking', label: 'Backtracking' },
  { value: 'system-design', label: 'System Design' }
];

const DIFFICULTIES = [
  { value: 'Easy', color: '#22c55e', bg: 'rgba(34,197,94,0.1)', border: 'rgba(34,197,94,0.2)' },
  { value: 'Medium', color: '#f59e0b', bg: 'rgba(245,158,11,0.1)', border: 'rgba(245,158,11,0.2)' },
  { value: 'Hard', color: '#ef4444', bg: 'rgba(239,68,68,0.1)', border: 'rgba(239,68,68,0.2)' }
];

function ScoreBadge({ score, size = 'md' }) {
  const color = score >= 70 ? '#22c55e' : score >= 40 ? '#f59e0b' : '#ef4444';
  const textSize = size === 'lg' ? 'text-5xl' : size === 'sm' ? 'text-lg' : 'text-3xl';
  return <span className={`${textSize} font-black`} style={{ color }}>{score}/100</span>;
}

const AIInterviewerPage = () => {
  const { transcript, isListening, startListening, stopListening, supported, resetTranscript } = useSpeechRecognition();
  const [session, setSession] = useState(null);
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [questionNumber, setQuestionNumber] = useState(0);
  const [difficulty, setDifficulty] = useState('');
  const [topic, setTopic] = useState('general');
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [answerHistory, setAnswerHistory] = useState([]);
  const [textAnswer, setTextAnswer] = useState('');
  const [useTextInput, setUseTextInput] = useState(!supported);
  const [sessionSummary, setSessionSummary] = useState(null);
  const [showHistory, setShowHistory] = useState(false);
  const [pastSessions, setPastSessions] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  useEffect(() => { window.scrollTo(0, 0); }, []);

  // Fall back to text input if speech recognition isn't supported
  useEffect(() => {
    if (!supported && !useTextInput) setUseTextInput(true);
  }, [supported, useTextInput]);

  const handleStartSession = async (selectedDifficulty) => {
    setLoading(true);
    setDifficulty(selectedDifficulty);
    setFeedback(null);
    setAnswerHistory([]);
    setSessionSummary(null);
    try {
      const res = await axiosClient.post('/api/interviews/start', { difficulty: selectedDifficulty, topic });
      setSession(res.data.session);
      setCurrentQuestion(res.data.currentQuestion);
      setQuestionNumber(res.data.questionNumber);
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to start session');
    } finally { setLoading(false); }
  };

  const handleSubmitAnswer = async () => {
    const answer = useTextInput ? textAnswer : transcript;
    if (!answer?.trim()) return toast.error('Please provide an answer');
    setLoading(true);
    stopListening();
    try {
      const res = await axiosClient.post(`/api/interviews/${session._id}/answer`, { questionId: currentQuestion._id, userAnswer: answer });
      setFeedback(res.data.evaluation);
      setAnswerHistory(prev => [...prev, { questionNumber, question: currentQuestion.questionText, answer, score: res.data.evaluation.score, feedback: res.data.evaluation.feedback }]);
    } catch (err) { toast.error(err.response?.data?.error || 'Evaluation failed'); }
    finally { setLoading(false); }
  };

  const handleNextQuestion = async () => {
    setLoading(true);
    resetTranscript();
    setTextAnswer('');
    setFeedback(null);
    try {
      const res = await axiosClient.post(`/api/interviews/${session._id}/next-question`);
      setCurrentQuestion(res.data.currentQuestion);
      setQuestionNumber(res.data.questionNumber);
    } catch (err) { toast.error(err.response?.data?.error || 'Failed to get next question'); }
    finally { setLoading(false); }
  };

  const handleEndSession = async () => {
    if (answerHistory.length === 0) return toast.error('Answer at least one question first');
    setLoading(true);
    try {
      const res = await axiosClient.post(`/api/interviews/${session._id}/end`);
      setSessionSummary(res.data.session);
    } catch (err) { toast.error(err.response?.data?.error || 'Failed to end session'); }
    finally { setLoading(false); }
  };

  const handleNewSession = () => {
    setSession(null); setCurrentQuestion(null); setFeedback(null);
    setAnswerHistory([]); setSessionSummary(null); setDifficulty('');
    resetTranscript(); setTextAnswer('');
  };

  const fetchHistory = async () => {
    setHistoryLoading(true);
    try {
      const res = await axiosClient.get('/api/interviews');
      setPastSessions(res.data.sessions);
      setShowHistory(true);
    } catch { toast.error('Failed to load history'); }
    finally { setHistoryLoading(false); }
  };

  const avgScore = answerHistory.length > 0 ? Math.round(answerHistory.reduce((s, a) => s + a.score, 0) / answerHistory.length) : 0;

  // ═══════════════════ SUMMARY VIEW ═══════════════════
  if (sessionSummary) {
    return (
      <div className="min-h-screen font-inter" style={{ background: '#0a0a0f' }}>
        <Navbar />
        <div className="fixed inset-0 pointer-events-none" style={{ background: '#0a0a0f', zIndex: -1 }}>
          <div className="absolute w-[400px] h-[400px] rounded-full opacity-[0.05] blur-[120px] top-1/4 left-1/3"
            style={{ background: sessionSummary.overallScore >= 70 ? '#22c55e' : '#6366f1' }} />
        </div>
        <div className="relative z-10 max-w-2xl mx-auto px-4 pt-24 pb-16">
          <div className="glass rounded-2xl p-8 text-center">
            <div className="w-20 h-20 mx-auto mb-5 rounded-2xl flex items-center justify-center"
              style={{ background: sessionSummary.overallScore >= 70 ? 'rgba(34,197,94,0.15)' : 'rgba(99,102,241,0.15)' }}>
              <Award size={40} style={{ color: sessionSummary.overallScore >= 70 ? '#22c55e' : '#6366f1' }} />
            </div>
            <h1 className="text-3xl font-extrabold text-[#f0f0f5] mb-2">Interview Complete</h1>
            <div className="my-5"><ScoreBadge score={sessionSummary.overallScore} size="lg" /></div>

            <div className="flex justify-center gap-4 text-xs text-[#8888a0] mb-6">
              <span>Difficulty: <strong className="text-[#f0f0f5]">{sessionSummary.difficulty}</strong></span>
              <span>Topic: <strong className="text-[#f0f0f5] capitalize">{sessionSummary.topic}</strong></span>
              <span>Questions: <strong className="text-[#f0f0f5]">{sessionSummary.questionsAnswered}</strong></span>
            </div>

            <div className="rounded-xl p-5 text-sm text-[#c8c8d0] leading-relaxed text-left mb-6"
              style={{ background: 'rgba(99,102,241,0.06)', border: '1px solid rgba(99,102,241,0.12)' }}>
              <span className="text-xs font-bold text-[#6366f1] uppercase tracking-wider block mb-2">AI Summary</span>
              <MarkdownText text={sessionSummary.summary} />
            </div>

            {answerHistory.length > 0 && (
              <div className="text-left mb-6">
                <span className="text-xs font-bold text-[#555566] uppercase tracking-wider">Question Breakdown</span>
                <div className="mt-3 space-y-2">
                  {answerHistory.map((item, i) => (
                    <div key={i} className="flex items-center justify-between p-3 rounded-xl"
                      style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)' }}>
                      <div className="flex-1 min-w-0 mr-3">
                        <span className="text-[10px] font-bold text-[#555566]">Q{item.questionNumber}</span>
                        <p className="text-sm text-[#8888a0] truncate">{item.question}</p>
                      </div>
                      <ScoreBadge score={item.score} size="sm" />
                    </div>
                  ))}
                </div>
              </div>
            )}

            <button onClick={handleNewSession}
              className="btn-shimmer w-full py-3 rounded-xl text-sm font-semibold text-white shadow-lg shadow-indigo-500/20"
              style={{ background: 'linear-gradient(135deg, #3b82f6, #6366f1)' }}>
              Start New Interview
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ═══════════════════ MAIN VIEW ═══════════════════
  return (
    <div className="min-h-screen font-inter" style={{ background: '#0a0a0f' }}>
      <Navbar />
      <div className="fixed inset-0 pointer-events-none" style={{ background: '#0a0a0f', zIndex: -1 }}>
        <div className="absolute w-[500px] h-[500px] rounded-full opacity-[0.03] blur-[120px] -top-40 -right-40" style={{ background: '#6366f1' }} />
        <div className="absolute w-[400px] h-[400px] rounded-full opacity-[0.03] blur-[100px] bottom-0 -left-40" style={{ background: '#3b82f6' }} />
      </div>

      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 pt-24 pb-16">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold text-[#8888a0] tracking-wider uppercase mb-4"
              style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
              <Brain className="h-3.5 w-3.5 text-[#6366f1]" />
              AI Interviewer
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold leading-tight mb-2">
              <span className="text-[#f0f0f5]">Mock </span>
              <span className="gradient-text">Interview</span>
            </h1>
            <p className="text-[#8888a0] text-base max-w-lg">
              Practice explaining DSA concepts with AI-powered feedback and scoring.
            </p>
          </div>
          <button onClick={fetchHistory} disabled={historyLoading}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium text-[#8888a0] hover:text-[#f0f0f5] transition-colors shrink-0"
            style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
            {historyLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <History size={16} />}
            History
          </button>
        </div>

        {/* History Modal */}
        {showHistory && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)' }} onClick={() => setShowHistory(false)}>
            <div className="glass rounded-2xl p-6 max-w-lg w-full max-h-[80vh] overflow-y-auto" style={{ background: '#121218' }} onClick={e => e.stopPropagation()}>
              <div className="flex justify-between items-center mb-5">
                <h2 className="text-xl font-bold text-[#f0f0f5]">Interview History</h2>
                <button onClick={() => setShowHistory(false)} className="p-1.5 rounded-lg hover:bg-white/[0.06] text-[#555566] hover:text-[#f0f0f5] transition-colors"><X size={18} /></button>
              </div>
              {pastSessions.length === 0 ? (
                <div className="text-center py-12">
                  <History className="w-10 h-10 text-[#555566] mx-auto mb-3" />
                  <p className="text-sm text-[#555566]">No past interviews yet.</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {pastSessions.map(s => (
                    <div key={s._id} className="flex items-center justify-between p-4 rounded-xl"
                      style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.06)' }}>
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold" style={{
                            background: s.difficulty === 'Easy' ? 'rgba(34,197,94,0.1)' : s.difficulty === 'Medium' ? 'rgba(245,158,11,0.1)' : 'rgba(239,68,68,0.1)',
                            color: s.difficulty === 'Easy' ? '#22c55e' : s.difficulty === 'Medium' ? '#f59e0b' : '#ef4444'
                          }}>{s.difficulty}</span>
                          <span className="text-xs text-[#555566] capitalize">{s.topic}</span>
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded" style={{
                            background: s.status === 'completed' ? 'rgba(34,197,94,0.1)' : 'rgba(99,102,241,0.1)',
                            color: s.status === 'completed' ? '#22c55e' : '#818cf8'
                          }}>{s.status}</span>
                        </div>
                        <span className="text-xs text-[#555566]">{new Date(s.createdAt).toLocaleDateString()} — {s.questionsAnswered}/{s.questionsTotal} answered</span>
                      </div>
                      <ScoreBadge score={s.overallScore || 0} size="sm" />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ═══ SETUP SCREEN ═══ */}
        {!session && (
          <div className="max-w-2xl mx-auto">
            <div className="glass rounded-2xl overflow-hidden">
              <div className="flex items-center gap-3 p-5" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                <div className="p-2.5 rounded-xl" style={{ background: 'rgba(99,102,241,0.15)' }}>
                  <Zap size={18} className="text-[#6366f1]" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-[#f0f0f5]">Setup Your Interview</h2>
                  <p className="text-xs text-[#555566]">Choose a topic, answer mode, and difficulty to begin</p>
                </div>
              </div>

              <div className="p-6 space-y-6">
                {/* Topic */}
                <div>
                  <label className="text-xs font-semibold text-[#8888a0] uppercase tracking-wider mb-3 block">Topic</label>
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                    {TOPICS.map(t => (
                      <button key={t.value} onClick={() => setTopic(t.value)}
                        className="px-3 py-2 rounded-xl text-xs font-medium transition-all"
                        style={topic === t.value ? {
                          background: 'rgba(99,102,241,0.15)', color: '#818cf8', border: '1px solid rgba(99,102,241,0.3)'
                        } : {
                          background: 'rgba(255,255,255,0.03)', color: '#8888a0', border: '1px solid rgba(255,255,255,0.06)'
                        }}>
                        {t.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Answer mode */}
                {supported && (
                  <div>
                    <label className="text-xs font-semibold text-[#8888a0] uppercase tracking-wider mb-3 block">Answer Mode</label>
                    <div className="flex gap-3">
                      <button onClick={() => setUseTextInput(false)}
                        className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-medium transition-all"
                        style={!useTextInput ? {
                          background: 'rgba(99,102,241,0.15)', color: '#818cf8', border: '1px solid rgba(99,102,241,0.3)'
                        } : {
                          background: 'rgba(255,255,255,0.03)', color: '#8888a0', border: '1px solid rgba(255,255,255,0.06)'
                        }}>
                        <Volume2 size={16} /> Voice
                      </button>
                      <button onClick={() => setUseTextInput(true)}
                        className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-medium transition-all"
                        style={useTextInput ? {
                          background: 'rgba(99,102,241,0.15)', color: '#818cf8', border: '1px solid rgba(99,102,241,0.3)'
                        } : {
                          background: 'rgba(255,255,255,0.03)', color: '#8888a0', border: '1px solid rgba(255,255,255,0.06)'
                        }}>
                        <Keyboard size={16} /> Text
                      </button>
                    </div>
                  </div>
                )}

                {/* Difficulty — starts session */}
                <div>
                  <label className="text-xs font-semibold text-[#8888a0] uppercase tracking-wider mb-3 block">Select Difficulty to Start</label>
                  <div className="grid grid-cols-3 gap-3">
                    {DIFFICULTIES.map(d => (
                      <button key={d.value} onClick={() => handleStartSession(d.value)} disabled={loading}
                        className="btn-shimmer py-3.5 rounded-xl text-sm font-semibold text-white transition-all hover:scale-[1.02] shadow-lg disabled:opacity-40 disabled:hover:scale-100 flex items-center justify-center gap-2"
                        style={{ background: `linear-gradient(135deg, ${d.color}, ${d.color}cc)`, boxShadow: `0 4px 20px ${d.color}30` }}>
                        {loading && difficulty === d.value ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                        {d.value}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ═══ INTERVIEW IN PROGRESS ═══ */}
        {session && currentQuestion && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

            {/* ── Main area (question + answer) ── */}
            <div className="lg:col-span-2 space-y-5">

              {/* Question card */}
              <div className="glass rounded-2xl overflow-hidden">
                <div className="flex items-center justify-between p-5" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-1 rounded-lg text-xs font-bold"
                      style={{ background: 'rgba(99,102,241,0.12)', color: '#818cf8' }}>
                      Q{questionNumber}
                    </span>
                    <span className="text-xs font-medium" style={{
                      color: difficulty === 'Easy' ? '#22c55e' : difficulty === 'Medium' ? '#f59e0b' : '#ef4444'
                    }}>{difficulty}</span>
                    <span className="text-xs text-[#555566] capitalize">/ {topic}</span>
                  </div>
                  <button onClick={handleEndSession} disabled={loading || answerHistory.length === 0}
                    className="text-xs font-medium text-red-400 hover:text-red-300 disabled:opacity-30 transition-colors">
                    End Interview
                  </button>
                </div>
                <div className="p-6">
                  <MarkdownText text={currentQuestion.questionText} className="text-[#f0f0f5]" />
                </div>
              </div>

              {/* Answer area */}
              <div className="glass rounded-2xl overflow-hidden">
                <div className="flex items-center gap-2 p-4" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                  <MessageSquare size={14} className="text-[#6366f1]" />
                  <span className="text-xs font-semibold text-[#8888a0]">Your Answer</span>
                  {!useTextInput && isListening && (
                    <span className="ml-auto flex items-center gap-1.5 text-xs text-red-400">
                      <span className="w-2 h-2 rounded-full bg-red-400 animate-pulse" /> Recording...
                    </span>
                  )}
                </div>

                <div className="p-6">
                  {useTextInput ? (
                    <div className="space-y-4">
                      <textarea
                        value={textAnswer}
                        onChange={(e) => setTextAnswer(e.target.value)}
                        placeholder="Type your answer here..."
                        disabled={!!feedback}
                        className="w-full px-4 py-3 rounded-xl text-sm text-[#f0f0f5] placeholder:text-[#555566] outline-none resize-none disabled:opacity-40 transition-all focus:ring-2 focus:ring-[#6366f1]/40"
                        style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', minHeight: '160px' }}
                      />
                      {textAnswer && !feedback && (
                        <button onClick={handleSubmitAnswer} disabled={loading}
                          className="btn-shimmer flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white shadow-lg shadow-green-500/20 disabled:opacity-40"
                          style={{ background: 'linear-gradient(135deg, #22c55e, #06b6d4)' }}>
                          {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                          <Send size={16} /> Submit Answer
                        </button>
                      )}
                    </div>
                  ) : (
                    <div className="flex flex-col items-center py-6 space-y-5">
                      {/* Mic indicator */}
                      <div className="relative">
                        {isListening && <div className="absolute inset-0 rounded-full animate-ping opacity-20" style={{ background: '#ef4444' }} />}
                        <div className="w-20 h-20 rounded-full flex items-center justify-center"
                          style={{ background: isListening ? 'rgba(239,68,68,0.15)' : 'rgba(255,255,255,0.04)', border: `2px solid ${isListening ? 'rgba(239,68,68,0.3)' : 'rgba(255,255,255,0.08)'}` }}>
                          {isListening ? <Mic size={32} className="text-red-400" /> : <MicOff size={32} className="text-[#555566]" />}
                        </div>
                      </div>

                      {/* Controls */}
                      <div className="flex gap-3">
                        {!isListening ? (
                          <button onClick={startListening} disabled={loading || !!feedback}
                            className="btn-shimmer flex items-center gap-2 px-6 py-3 rounded-full text-sm font-semibold text-white shadow-lg shadow-blue-500/20 disabled:opacity-40"
                            style={{ background: 'linear-gradient(135deg, #3b82f6, #6366f1)' }}>
                            <Play size={18} /> Start Recording
                          </button>
                        ) : (
                          <button onClick={stopListening}
                            className="flex items-center gap-2 px-6 py-3 rounded-full text-sm font-semibold text-white shadow-lg shadow-red-500/20"
                            style={{ background: 'linear-gradient(135deg, #ef4444, #f97316)' }}>
                            <Square size={18} /> Stop
                          </button>
                        )}
                      </div>

                      {/* Transcript */}
                      {transcript && (
                        <div className="w-full rounded-xl p-4 text-sm text-[#c8c8d0] leading-relaxed"
                          style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
                          <span className="text-[10px] font-bold text-[#555566] uppercase tracking-wider block mb-2">Transcript</span>
                          {transcript}
                        </div>
                      )}

                      {transcript && !isListening && !feedback && (
                        <button onClick={handleSubmitAnswer} disabled={loading}
                          className="btn-shimmer flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white shadow-lg shadow-green-500/20 disabled:opacity-40"
                          style={{ background: 'linear-gradient(135deg, #22c55e, #06b6d4)' }}>
                          {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                          <Send size={16} /> Submit for Evaluation
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* ── Sidebar (feedback + progress) ── */}
            <div className="lg:col-span-1 space-y-5">

              {/* Feedback card */}
              <div className="glass rounded-2xl overflow-hidden">
                <div className="flex items-center gap-2 p-4" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                  <Bot size={14} className="text-[#6366f1]" />
                  <span className="text-xs font-semibold text-[#8888a0]">AI Evaluation</span>
                </div>

                <div className="p-5">
                  {loading && !feedback ? (
                    <div className="text-center py-10">
                      <Loader2 className="w-8 h-8 animate-spin text-[#6366f1] mx-auto mb-3" />
                      <p className="text-sm text-[#555566]">AI is analyzing...</p>
                    </div>
                  ) : feedback ? (
                    <div className="space-y-4">
                      <div className="text-center">
                        <ScoreBadge score={feedback.score} />
                      </div>
                      <div className="rounded-xl p-4 text-sm text-[#c8c8d0] leading-relaxed"
                        style={{ background: 'rgba(99,102,241,0.06)', border: '1px solid rgba(99,102,241,0.12)' }}>
                        <span className="text-[10px] font-bold text-[#6366f1] uppercase tracking-wider block mb-2">Feedback</span>
                        <MarkdownText text={feedback.feedback} />
                      </div>
                      <button onClick={handleNextQuestion} disabled={loading}
                        className="btn-shimmer w-full py-3 rounded-xl text-sm font-semibold text-white shadow-lg shadow-indigo-500/20 flex items-center justify-center gap-2 disabled:opacity-40"
                        style={{ background: 'linear-gradient(135deg, #3b82f6, #6366f1)' }}>
                        {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ChevronRight size={16} />}
                        Next Question
                      </button>
                    </div>
                  ) : (
                    <div className="text-center py-10">
                      <Bot className="w-10 h-10 text-[#555566] mx-auto mb-3 opacity-50" />
                      <p className="text-sm text-[#555566]">Submit your answer to get feedback.</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Progress card */}
              {answerHistory.length > 0 && (
                <div className="glass rounded-2xl overflow-hidden">
                  <div className="flex items-center gap-2 p-4" style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                    <Zap size={14} className="text-[#6366f1]" />
                    <span className="text-xs font-semibold text-[#8888a0]">Progress</span>
                    <span className="ml-auto text-[10px] text-[#555566]">{answerHistory.length} answered</span>
                  </div>
                  <div className="p-4 space-y-2">
                    {answerHistory.map((item, i) => (
                      <div key={i} className="flex items-center justify-between p-2.5 rounded-lg"
                        style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.04)' }}>
                        <span className="text-xs text-[#8888a0]">Q{item.questionNumber}</span>
                        <ScoreBadge score={item.score} size="sm" />
                      </div>
                    ))}
                    <div className="flex justify-between items-center pt-3 mt-2" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                      <span className="text-xs font-medium text-[#555566]">Average</span>
                      <span className="text-sm font-bold text-[#818cf8]">{avgScore}/100</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AIInterviewerPage;
